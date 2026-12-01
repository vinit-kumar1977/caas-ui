import { useMutation } from "@tanstack/react-query";
import { useDispatch } from "react-redux";
import { useNavigate, useLocation } from "react-router-dom";
import { setAuthData } from "@/lib/tokenManager";
import api from "@/services/api";
import { loginSuccess } from "@/redux/slices/authSlice";
import { notify } from "@/components/Notify";


export const useSignIn = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  return useMutation({
    mutationFn: async (credentials) => {
      const response = await api.post('/users/login', credentials);
      return response.data;
    },
    onSuccess: (responseData) => {
      const { user, accessToken,token, refreshToken } = responseData.data;

      if (token) {
        setAuthData(token);
        localStorage.setItem('session_update', Date.now().toString());
      }

      if (refreshToken) {
        localStorage.setItem('refreshToken', refreshToken);
        const isSecure = typeof window !== 'undefined' && window.location.protocol === 'https:';
        document.cookie = `refreshToken=${refreshToken}; path=/; SameSite=Strict${isSecure ? '; Secure' : ''}`;
      }

      dispatch(loginSuccess({ user, meta: responseData.meta }));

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
