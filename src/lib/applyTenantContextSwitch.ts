import { setAuthData } from "@/lib/tokenManager";
import { setActiveContext } from "@/redux/slices/authSlice";

export const applyTenantContextSwitch = (response, dispatch) => {
  const responseBody = response?.data ?? response;
  const result =
    responseBody?.item ??
    responseBody?.data?.item ??
    responseBody?.data ??
    responseBody;

  if (
    !result ||
    typeof result.accessToken !== "string" ||
    !result.accessToken ||
    !Object.prototype.hasOwnProperty.call(result, "tenantId") ||
    (result.tenantId !== null && typeof result.tenantId !== "string") ||
    typeof result.productId !== "string" ||
    !result.productId
  ) {
    throw new Error("The context switch response is invalid.");
  }

  const context = {
    tenantId: result.tenantId,
    tenantName: typeof result.tenantName === "string" ? result.tenantName : null,
    productId: result.productId,
    accessToken: result.accessToken,
  };

  dispatch(setActiveContext(context));
  setAuthData(context.accessToken);
  localStorage.setItem("session_update", Date.now().toString());

  return context;
};
