import { useState, useRef, useCallback } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useCommon } from './context/CommonContext';
import { useDispatch } from 'react-redux';
import useSocketConnection from './hooks/socket/useSocketConnection';
import useSocketConnectionAuth from './hooks/socket/useAuthSocketConnection';
import { logout } from './redux/slices/authSlice';
import useAuthSocketListner from './lib/useAuthSocketListner';
import { useAccess } from './hooks/useAccess';
import { getCurrentUser } from './lib/getCurrentUser';
import { useFetch } from './hooks/api';

const App = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [showPopup, setShowPopup] = useState(false);
  const { closeModal } = useCommon();
  const { pathname } = useLocation();

  useEffect(() => {
    closeModal();
  }, [pathname]);

  useAccess();

  useSocketConnection();
  useSocketConnectionAuth();

  const popupTimer = useRef(null);

  const handleSessionTerminated = useCallback(() => {
    if (popupTimer.current) return;
    setShowPopup(true);
    popupTimer.current = setTimeout(() => forceLogout(), 5000);
  }, []);

  const forceLogout = () => {
    if (popupTimer.current) clearTimeout(popupTimer.current);
    popupTimer.current = null;
    dispatch(logout());
    setShowPopup(false);
    navigate("/login", { replace: true });
  };

  const selectedTenantId = localStorage.getItem("activeTenantId");
  const {
    data: fetchResponse,
  } = useFetch(
    "tenants",
    selectedTenantId
      ? `${selectedTenantId}/settings`
      : "",
    {},
    {
      enabled: Boolean(selectedTenantId),
    }
  );
  
  useEffect(() => {
    if (!fetchResponse) return;
    const tenantSettings = fetchResponse?.data?.settings || [];
    const settingsObject = tenantSettings.reduce((acc, item) => {
      acc[item.key] = item.value;
    return acc;
  }, {});

    localStorage.setItem("tenantSettings",JSON.stringify(settingsObject));
  }, [fetchResponse]);


  useAuthSocketListner("session-revoked", (payload) => {
    const data = typeof payload === "string" ? JSON.parse(payload) : payload;
    const me = getCurrentUser();
    const mySessionId = me?.sessionid ?? me?.sessionId;
    if (data?.newSessionId && data.newSessionId === mySessionId) return;
    handleSessionTerminated();
  });

  useEffect(() => {
    window.addEventListener("session-invalidated", handleSessionTerminated);
    return () => window.removeEventListener("session-invalidated", handleSessionTerminated);
  }, [handleSessionTerminated]);

  return (
    <div style={{ position: 'relative', minHeight: '100vh' }}>
      {showPopup && (
        <div style={styles.overlay}>
          <div style={styles.modal}>
            
            <div style={styles.iconContainer}>
              <svg 
                xmlns="http://www.w3.org/2000/svg" 
                width="32" height="32" 
                viewBox="0 0 24 24" 
                fill="none" 
                stroke="#d9534f" 
                strokeWidth="2" 
                strokeLinecap="round" 
                strokeLinejoin="round"
              >
                <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/>
                <path d="M12 9v4"/>
                <path d="M12 17h.01"/>
              </svg>
            </div>

            <h2 style={styles.title}>Security Alert</h2>
            
            <p style={styles.message}>
              Your account has been accessed from another location or device. 
            </p>
            <p style={styles.subMessage}>
              To ensure your account's security, this active session will be terminated in a few seconds.
            </p>

            <button
              onClick={forceLogout}
              style={styles.button}
              onMouseOver={(e) => e.target.style.backgroundColor = '#c9302c'}
              onMouseOut={(e) => e.target.style.backgroundColor = '#d9534f'}
            >
              Acknowledge & Logout
            </button>
          </div>
        </div>
      )}

      <Outlet />
    </div>
  );
}

const styles = {
  overlay: {
    position: 'fixed',
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    backdropFilter: 'blur(4px)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 99999,
  },
  modal: {
    backgroundColor: '#ffffff',
    padding: '32px 24px',
    borderRadius: '16px',
    textAlign: 'center',
    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
    maxWidth: '420px',
    width: '90%',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    animation: 'fadeIn 0.3s ease-out',
  },
  iconContainer: {
    backgroundColor: '#fee2e2',
    padding: '12px',
    borderRadius: '50%',
    marginBottom: '16px',
  },
  title: {
    color: '#111827',
    marginTop: 0,
    marginBottom: '12px',
    fontSize: '20px',
    fontWeight: '600',
    fontFamily: 'system-ui, -apple-system, sans-serif',
  },
  message: {
    color: '#4b5563',
    fontSize: '15px',
    margin: '0 0 8px 0',
    lineHeight: '1.5',
    fontFamily: 'system-ui, -apple-system, sans-serif',
  },
  subMessage: {
    color: '#6b7280',
    fontSize: '13px',
    margin: '0 0 24px 0',
    lineHeight: '1.5',
    fontFamily: 'system-ui, -apple-system, sans-serif',
  },
  button: {
    width: '100%',
    padding: '12px 24px',
    backgroundColor: '#d9534f',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '15px',
    fontWeight: '500',
    transition: 'background-color 0.2s ease',
    fontFamily: 'system-ui, -apple-system, sans-serif',
  }
};

export default App;