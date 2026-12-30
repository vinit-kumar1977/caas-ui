import { useMutation } from "@tanstack/react-query";
import { useDispatch } from "react-redux";
import { useNavigate, useLocation } from "react-router-dom";
import { setAuthData } from "@/lib/tokenManager";
import { getCurrentUser } from "@/lib/getCurrentUser";
import api from "@/services/api";
import { loginSuccess } from "@/redux/slices/authSlice";
import { notify } from "@/components/Notify";


export const useSignIn = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  return useMutation({
    mutationFn: async (credentials) => {
      const response = await api.post('/auth/login', credentials);
      return response.data;
    },
    onSuccess: (responseData) => {
      const responseBody = responseData?.data ?? responseData;
      const item = responseBody?.item ?? responseBody;
      const accessToken = item?.accessToken ?? item?.token;
      const refreshToken = item?.refreshToken;
      const responseUser = responseBody?.user ?? responseBody?.data?.user;

      if (accessToken) {
        setAuthData(accessToken);
        localStorage.setItem('session_update', Date.now().toString());
      }

      const user = responseUser ?? getCurrentUser();

      if (refreshToken) {
        localStorage.setItem('refreshToken', refreshToken);
        const isSecure = typeof window !== 'undefined' && window.location.protocol === 'https:';
        document.cookie = `refreshToken=${refreshToken}; path=/; SameSite=Strict${isSecure ? '; Secure' : ''}`;
      }

      dispatch(loginSuccess({
        user: user
          ? {
              ...user,
              isSA: Boolean(user.isSA || user.isSuperUser),
            }
          : null,
        meta: responseData?.meta ?? responseBody?.meta,
      }));

      notify({
        type: "success",
        message: responseData.message || "Login successfully!",
      });

      const redirectPath = location.state?.from?.pathname || "/";
      navigate(redirectPath, { replace: true });
    },
    onError: (error) => {
      const backendErrorMessage =
        error?.response?.data?.message ||
        error?.response?.data?.error?.message ||
        error?.message ||
        "Something went wrong";

      notify({
        type: "error",
        message: backendErrorMessage,
      });

      console.error("Login failed:", backendErrorMessage);
    },
  });
};
