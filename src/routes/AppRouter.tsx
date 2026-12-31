import { Suspense, useEffect, useState } from "react";
import {
  createBrowserRouter,
  RouterProvider,
  Navigate,
  useLocation,
} from "react-router-dom";
import MainLayout from "@/layouts/MainLayout";
import LoginPage from "@/pages/auth/LoginPage";
import Roles from "@/pages/Roles/Roles";
import { restoreSessionOnLoad, setAuthData } from "@/lib/tokenManager";
import { useDispatch } from "react-redux";
import { sessionRestored, sessionExpired } from "@/redux/slices/authSlice";
import {
  DASHBOARD,
  HOME,
  LOGIN,
  PRODUCTS,
  ROLE,
  TENANTS,
  ACTIVITY_LOGS,
  EMAIL_TEMPLATES,
  FORGOT_PASSWORD,
  RESET_PASSWORD,
  AUTH_VERIFY_EMAIL,
  SECURITY_SETTINGS,
  NOTIFICATION_DISPATCH,
  EMAIL_CONFIGURATIONS,
  LIVE_TRAKING,
  HISTORY_PLAYBACK,
  HISTORY,
  GYM_MANAGEMENT,
  RESTAURANT_BOOKING,
  HR_MANAGEMENT,
  PROJECT_MANAGEMENT,
  BOOKING_SYSTEM,
  ATTENDANCE_MANAGEMENT,
  BILLING,
  PLATFORM_USERS,
  PLATFORM_ROLES,
  PLATEFORM_PERMISSIONS,
  USER,
  MODULES,
  FEATURES,
} from "./webRoutes";
import Products from "@/pages/plateformManagement/products/Products";
import EmailTemplates from "@/pages/emailTemplate/EmailTemplates";
import ActivityLogs from "@/pages/activityLogs/ActivityLogs";
import App from "@/App";
import { useAccess } from "@/hooks/useAccess";
import { PERMISSION_KEYS as K } from "@/config/permissionKeys";
import ForgotPasswordPage from "@/pages/auth/ForgotPasswordPage";
import ResetPasswordPage from "@/pages/auth/ResetPasswordPage";
import PlateformUsers from "@/pages/plateformManagement/users/PlateformUsers";
import Tenants from "@/pages/plateformManagement/tenants/Tenants";
import EmailConfigurations from "@/pages/emailConfigurations/EmailConfigurations";
import Loader from "@/components/common/Loader";
import LiveTracking from "@/pages/mapFeatures/LiveTracking";
import HistoryPlayBack from "@/pages/mapFeatures/HistoryPlayBack";
import History from "@/pages/mapFeatures/History";
import NotFound from "@/pages/NotFound";
import Dashboard from "@/pages/Dashboard";
import PlatformRoles from "@/pages/plateformManagement/roles/PlatformRoles";
import SuperUserInvitationPage from "@/pages/auth/SuperUserInvitationPage";
import { SUPER_USER_INVITATION } from "./webRoutes";
import PlateformPermissions from "@/pages/plateformManagement/permissions/PlateformPermissions";
import Modules from "@/pages/plateformManagement/modules/Modules";
import Features from "@/pages/plateformManagement/features/Features";
import Users from "@/pages/users/Users";
import SecuritySettings from "@/pages/auth/SecuritySettings";
import VerifyEmailPage from "@/pages/auth/VerifyEmailPage";
import NotificationDispatch from "@/pages/notifications/NotificationDispatch";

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

    return () => {
      isMounted = false;
    };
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
  return token ? (
    children
  ) : (
    <Navigate to={LOGIN} state={{ from: location }} replace />
  );
};

// action: "read" (default) | "create" | "update" | "delete" ...
const ModuleAccessRoute = ({ moduleKey, action = "read", children }) => {
  const { isReady, canModule } = useAccess();

  if (!isReady) return <Loading />;
  return canModule(moduleKey, action) ? (
    children
  ) : (
    <Navigate to={HOME} replace />
  );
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
          element: <MainLayout />,
          children: [
            {
              index: true,
              element: (
                <ModuleAccessRoute moduleKey={K.DASHBOARD}>
                  <Dashboard />
                </ModuleAccessRoute>
              ),
            },
            {
              path: TENANTS,
              element: <Tenants />,
              children: [{ index: true, element: <Tenants /> }],
            },
            {
              path: PLATFORM_USERS,
              element: <PlateformUsers />,
              children: [{ index: true, element: <PlateformUsers /> }],
            },
            {
              path: USER,
              element: (
                <ModuleAccessRoute moduleKey={K.USER}>
                  <Users />
                </ModuleAccessRoute>
              ),
            },
            {
              path: SECURITY_SETTINGS,
              element: <SecuritySettings />,
            },
            {
              path: NOTIFICATION_DISPATCH,
              element: <NotificationDispatch />,
            },
            {
              path: PLATFORM_ROLES,
              element: <PlatformRoles />,
              children: [{ index: true, element: <PlatformRoles /> }],
            },
            {
              path: PLATEFORM_PERMISSIONS,
              element: <PlateformPermissions />,
              children: [{ index: true, element: <PlateformPermissions /> }],
            },
            {
              path: FEATURES,
              element: (
                <ModuleAccessRoute moduleKey={K.FEATURE_CATALOG}>
                  <Features />
                </ModuleAccessRoute>
              ),
              children: [{ index: true, element: <Features /> }],
            },
            {
              path: MODULES,
              element: (
                <ModuleAccessRoute moduleKey={K.MODULE_MANAGEMENT}>
                  <Modules />
                </ModuleAccessRoute>
              ),
              children: [{ index: true, element: <Modules /> }],
            },
            {
              path: PRODUCTS,
              element: (
                <ModuleAccessRoute moduleKey={K.PRODUCT}>
                  <Products />
                </ModuleAccessRoute>
              ),
              children: [{ index: true, element: <Products /> }],
            },
            {
              path: DASHBOARD,
              element: (
                <ModuleAccessRoute moduleKey={K.DASHBOARD}>
                  <Dashboard />
                </ModuleAccessRoute>
              ),
            },
            {
              path: ROLE,
              element: (
                <ModuleAccessRoute moduleKey={K.ROLE}>
                  <Roles />
                </ModuleAccessRoute>
              ),
              children: [{ index: true, element: <Roles /> }],
            },
            {
              path: PRODUCTS,
              element: (
                <ModuleAccessRoute moduleKey={K.PRODUCT}>
                  <Products />
                </ModuleAccessRoute>
              ),
              children: [{ index: true, element: <Products /> }],
            },
            {
              path: EMAIL_TEMPLATES,
              element: (
                <ModuleAccessRoute moduleKey={K.EMAIL_TEMPLATE}>
                  <EmailTemplates />
                </ModuleAccessRoute>
              ),
            },
            {
              path: EMAIL_CONFIGURATIONS,
              element: (
                <ModuleAccessRoute moduleKey={K.EMAIL_CONFIGURATION}>
                  <EmailConfigurations />
                </ModuleAccessRoute>
              ),
            },
            {
              path: ACTIVITY_LOGS,
              element: (
                <ModuleAccessRoute moduleKey={K.ACTIVITY_LOG}>
                  <ActivityLogs />
                </ModuleAccessRoute>
              ),
            },
            {
              path: LIVE_TRAKING,
              element: <LiveTracking />,
            },
            {
              path: HISTORY_PLAYBACK,
              element: <HistoryPlayBack />,
            },
            {
              path: HISTORY,
              element: <History />,
            },
            {
              path: `${GYM_MANAGEMENT}/*`,
              element: (
                <ModuleAccessRoute moduleKey={K.DASHBOARD}>
                  <Dashboard />
                </ModuleAccessRoute>
              ),
            },
            {
              path: `${RESTAURANT_BOOKING}/*`,
              element: (
                <ModuleAccessRoute moduleKey={K.DASHBOARD}>
                  <Dashboard />
                </ModuleAccessRoute>
              ),
            },
            {
              path: `${HR_MANAGEMENT}/*`,
              element: (
                <ModuleAccessRoute moduleKey={K.DASHBOARD}>
                  <Dashboard />
                </ModuleAccessRoute>
              ),
            },
            {
              path: `${PROJECT_MANAGEMENT}/*`,
              element: (
                <ModuleAccessRoute moduleKey={K.DASHBOARD}>
                  <Dashboard />
                </ModuleAccessRoute>
              ),
            },
            {
              path: `${BOOKING_SYSTEM}/*`,
              element: (
                <ModuleAccessRoute moduleKey={K.DASHBOARD}>
                  <Dashboard />
                </ModuleAccessRoute>
              ),
            },
            {
              path: `${ATTENDANCE_MANAGEMENT}/*`,
              element: (
                <ModuleAccessRoute moduleKey={K.DASHBOARD}>
                  <Dashboard />
                </ModuleAccessRoute>
              ),
            },
            {
              path: `${BILLING}/*`,
              element: (
                <ModuleAccessRoute moduleKey={K.DASHBOARD}>
                  <Dashboard />
                </ModuleAccessRoute>
              ),
            },
          ],
        },
      ],
    },
    {
      path: LOGIN,
      element: <LoginPage />,
    },
    {
      path: FORGOT_PASSWORD,
      element: <ForgotPasswordPage />,
    },
    {
      path: RESET_PASSWORD,
      element: <ResetPasswordPage />,
    },
    {
      path: "/auth/reset-password",
      element: <ResetPasswordPage />,
    },
    {
      path: AUTH_VERIFY_EMAIL,
      element: <VerifyEmailPage />,
    },
    {
      path: SUPER_USER_INVITATION,
      element: <SuperUserInvitationPage />,
    },
    {
      path: "*",
      element: <NotFound />,
    },
  ]);

  return <RouterProvider router={appRouter} />;
};

export default Router;
