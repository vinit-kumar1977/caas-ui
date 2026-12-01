import { useCallback } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/services/api";
import { notify } from "@/components/Notify";
import { useCreate, useFetch, usePatch } from "@/hooks/api";

export const getApiErrorMessage = (error, fallback = "Something went wrong") => {
  const res = error?.response?.data;
  const details = res?.error?.details || res?.errors?.details || res?.details;
  if (Array.isArray(details) && details[0]?.message) return String(details[0].message);
  return String(res?.error?.message || res?.errors?.message || res?.message || fallback);
};

// ---- public: verify token (used by the accept page) -> resolves to the invitation ----
export const useVerifyInvitation = (token) =>
  useFetch("invitations/verify", token, {}, {
    enabled: !!token,
    retry: false, // 404/409/410 are final answers, retrying will not help
    staleTime: Infinity,
    select: (res) => res?.data?.invitation,
  });

// ---- public: accept ----
export const useAcceptInvitation = (token) => {
  const mutation = useCreate(
    `/invitations/accept/${encodeURIComponent(token)}`,
    "invitations",
    "Account",
    "Account created. Please sign in.",
    { disableInvalidate: true }
  );

  const mutate = useCallback((body, opts) => mutation.mutate({ body }, opts), [mutation.mutate]);
  const mutateAsync = useCallback((body, opts) => mutation.mutateAsync({ body }, opts), [mutation.mutateAsync]);

  return { ...mutation, mutate, mutateAsync };
};

// ---- admin: resend ----
export const useResendInvitation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id) => (await api.post(`/invitations/${id}/resend`)).data,
    onSuccess: (res) => {
      notify({ type: "success", message: res?.message || "Invitation resent" });
      qc.invalidateQueries({ queryKey: ["invitations"] });
    },
    onError: (error) => notify({ type: "error", message: getApiErrorMessage(error, "Failed to resend invitation") }),
  });
};

// ---- admin: revoke ----
export const useRevokeInvitation = () => {
  const mutation = usePatch({ queryKey: "invitations", moduleName: "Invitation" });

  const mutate = useCallback(
    (id, opts) => mutation.mutate({ endpoint: `/invitations/${id}/revoke` }, opts),
    [mutation.mutate]
  );
  const mutateAsync = useCallback(
    (id, opts) => mutation.mutateAsync({ endpoint: `/invitations/${id}/revoke` }, opts),
    [mutation.mutateAsync]
  );

  return { ...mutation, mutate, mutateAsync };
};
