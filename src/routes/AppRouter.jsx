import { Suspense, useEffect, useState } from "react";
import { createBrowserRouter, RouterProvider, Navigate, useLocation } from "react-router-dom";
import MainLayout from "@/layouts/MainLayout";
import Home from "@/pages/Home";
import LoginPage from "@/pages/auth/LoginPage";
import Tenants from "@/pages/tenants/Tenants";
import Roles from "@/pages/Roles/Roles";
import { restoreSessionOnLoad, setAuthData } from "@/lib/tokenManager";
import { useDispatch } from "react-redux";
import { sessionRestored, sessionExpired } from "@/redux/slices/authSlice";
import { DASHBOARD, HOME, LOGIN, PRODUCTS, ROLE, TENANTS, ACTIVITY_LOGS, EMAIL_TEMPLATES, FORGOT_PASSWORD, RESET_PASSWORD, EMAIL_CONFIGURATIONS, LIVE_TRAKING, HISTORY_PLAYBACK, HISTORY } from "./webRoutes";
import Products from "@/pages/products/Products";
import Dashboard from "@/pages/Dashboard";
import EmailTemplates from "@/pages/emailTemplate/EmailTemplates";
import ActivityLogs from "@/pages/activityLogs/ActivityLogs";
import App from "@/App";
import { useAccess } from "@/hooks/useAccess";
import { PERMISSION_KEYS as K } from "@/config/permissionKeys";
import ForgotPasswordPage from "@/pages/auth/ForgotPasswordPage";
import ResetPasswordPage from "@/pages/auth/ResetPasswordPage";

import EmailConfigurations from "@/pages/emailConfigurations/EmailConfigurations";
import Loader from "@/components/common/Loader";
import LiveTracking from "@/pages/mapFeatures/LiveTracking";
import HistoryPlayBack from "@/pages/mapFeatures/HistoryPlayBack";
import History from "@/pages/mapFeatures/History";


const Loading = () => <Loader />;

const ProtectedRoute = ({ children }) => {
  const location = useLocation();
  const dispatch = useDispatch();
  const [token, setToken] = useState(null);
  const [isRestoring, setIsRestoring] = useState(true);

  useEffect(() => {
    let isMounted = true;

    restoreSessionOnLoad().then((refreshedToken) => {
      if (!isMounted) return;
      if (refreshedToken) {
        setToken(refreshedToken);
        const savedUser = localStorage.getItem("user");
        if (savedUser) {
          try {
            dispatch(sessionRestored(JSON.parse(savedUser)));
          } catch (error) {
            console.error("Could not restore the saved user:", error);
          }
        }
      } else {
        dispatch(sessionExpired());
      }
      setIsRestoring(false);
    });

    return () => { isMounted = false; };
  }, [dispatch]);

  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key !== "accessToken") return;
      if (event.newValue) {
        setAuthData(event.newValue);
        return;
      }
      dispatch(sessionExpired());
      setToken(null);
      setIsRestoring(false);
    };

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [dispatch]);

  if (!token && isRestoring) return <Loading />;
  return token ? children : <Navigate to={LOGIN} state={{ from: location }} replace />;
};

// action: "read" (default) | "create" | "update" | "delete" ...
const ModuleAccessRoute = ({ moduleKey, action = "read", children }) => {
  const { isReady, canModule } = useAccess();

  if (!isReady) return <Loading />;
  return canModule(moduleKey, action) ? children : <Navigate to={HOME} replace />;
};


const Router = () => {
  const appRouter = createBrowserRouter([
    {
      path: "/",
      element: (
        <ProtectedRoute>
          <Suspense fallback={<Loading />}>
            <App />
          </Suspense>
        </ProtectedRoute>
      ),
      children: [
        {
          index: true,
          element: <Home />,
        },
        {
          element: <MainLayout />,
          children: [
            {
              path: TENANTS,
              element: <ModuleAccessRoute moduleKey={K.TENANT}><Tenants /></ModuleAccessRoute>,
              children: [
                { index: true, element: <Tenants /> },
              ],
            },
            {
              path: DASHBOARD,
              element: <ModuleAccessRoute moduleKey={K.DASHBOARD}><LiveTracking /></ModuleAccessRoute>,
            },
            {
              path: ROLE,
              element: <ModuleAccessRoute moduleKey={K.ROLE}><Roles /></ModuleAccessRoute>,
              children: [
                { index: true, element: <Roles /> },
              ],
            },
            {
              path: PRODUCTS,
              element: <ModuleAccessRoute moduleKey={K.PRODUCT}><Products /></ModuleAccessRoute>,
              children: [
                { index: true, element: <Products /> },
              ],
            },
            {
              path: EMAIL_TEMPLATES,
              element: <ModuleAccessRoute moduleKey={K.EMAIL_TEMPLATE}><EmailTemplates /></ModuleAccessRoute>,
            },
            {
              path: EMAIL_CONFIGURATIONS,
              element: <ModuleAccessRoute moduleKey={K.EMAIL_CONFIGURATION}><EmailConfigurations /></ModuleAccessRoute>,
            },
            {
              path: ACTIVITY_LOGS,
              element: <ModuleAccessRoute moduleKey={K.ACTIVITY_LOG}><ActivityLogs /></ModuleAccessRoute>,
            },
            {
              path: LIVE_TRAKING,
              element: <LiveTracking />
            },
            {
              path: HISTORY_PLAYBACK,
              element: <HistoryPlayBack />
            },
            {
              path: HISTORY,
              element: <History />
            },
          ]
        }
      ]
    },
    {
      path: LOGIN,
      element: <LoginPage />
    },
    {
      path: FORGOT_PASSWORD,
      element: <ForgotPasswordPage />
    },
    {
      path: RESET_PASSWORD,
      element: <ResetPasswordPage />
    }
  ]);

  return <RouterProvider router={appRouter} />;
};

export default Router;