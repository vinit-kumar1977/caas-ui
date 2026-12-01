import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSelector } from "react-redux";
import api from "@/services/api";

/**
 * Help guides – saved in backend (auth service: /api/v1/help-guides).
 * Only tenant owner adds / edits; users of that tenant view it.
 * Strictly per tenant – a tenant never sees another tenant's guide.
 */

export const HELP_GUIDE_QUERY_KEY = "help-guide";
export const GLOBAL_HELP_KEY = "global";

const ID_SEGMENT = /^(\d+|[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}|new|edit)$/i;

/** "/purchasing/suppliers/9f1c.../edit" -> "purchasing.suppliers" */
export const helpKeyFromPath = (pathname = "") =>
  pathname
    .split("/")
    .filter((seg) => seg && !ID_SEGMENT.test(seg))
    .join(".")
    .toLowerCase() || "home";

export const emptyGuide = (key, title = "") => ({ key, title, summary: "", steps: [] });

/** Only tenant owner can add / edit guides and images. Tenant users can view. */
export const useCanEditHelp = () => {
  const user = useSelector((state) => state.auth?.user);
  return Boolean(user?.isOwner);
};

/** Where a save goes: tenant owner -> own tenant, SA -> selected tenant, SA w/o tenant -> default. */
export const useHelpSaveScope = () => {
  const user = useSelector((state) => state.auth?.user);
  const tenantId = localStorage.getItem("activeTenantId");
  return user?.isSA && (!tenantId || tenantId === "null") ? "default" : "tenant";
};

export const useHelpGuide = (helpKey, enabled = true) => {
  const userId = useSelector((state) => state.auth?.user?.id);
  return useQuery({
    queryKey: [HELP_GUIDE_QUERY_KEY, helpKey, userId || "anon", localStorage.getItem("activeTenantId") || "default"],
    queryFn: async () => {
      try {
        const { data } = await api.get(`/help-guides/${encodeURIComponent(helpKey)}`);
        return data?.data || null;
      } catch (error) {
        if (error?.response?.status === 404) return null;
        throw error;
      }
    },
    enabled: Boolean(helpKey) && enabled,
    staleTime: 60 * 1000,
    retry: false,
  });
};

export const useSaveHelpGuide = (helpKey) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload) => {
      try {
        const { data } = await api.put(`/help-guides/${encodeURIComponent(helpKey)}`, payload, {
          timeout: 60000,
        });
        return data?.data;
      } catch (error) {
        throw new Error(error?.response?.data?.message || "Could not save guide");
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [HELP_GUIDE_QUERY_KEY, helpKey] }),
  });
};

/** Uploads one image -> { url: "/uploads/xxx.png", name, mimeType } */
export const uploadHelpImage = async (file) => {
  const body = new FormData();
  body.append("file", file);
  const { data } = await api.post("/help-guides/upload", body, {
    headers: { "Content-Type": undefined },
    timeout: 60000,
  });
  return data?.data;
};
/* ---------- PDF guide (all pages): super admin uploads / removes, everyone views ---------- */
export const HELP_PDF_QUERY_KEY = "help-pdf";

export const useHelpPdf = (helpKey, enabled = true) =>
  useQuery({
    queryKey: [HELP_PDF_QUERY_KEY, helpKey],
    queryFn: async () => {
      try {
        const { data } = await api.get(`/help-guides/${encodeURIComponent(helpKey)}/pdf`);
        return data?.data || null;
      } catch (error) {
        if (error?.response?.status === 404) return null;
        throw error;
      }
    },
    enabled: Boolean(helpKey) && enabled,
    staleTime: 60 * 1000,
    retry: false,
  });

export const useUploadHelpPdf = (helpKey) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (file) => {
      const body = new FormData();
      body.append("file", file);
      try {
        const { data } = await api.post(`/help-guides/${encodeURIComponent(helpKey)}/pdf`, body, {
          headers: { "Content-Type": undefined },
          timeout: 120000,
        });
        return data?.data;
      } catch (error) {
        throw new Error(error?.response?.data?.message || "PDF upload failed");
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [HELP_PDF_QUERY_KEY, helpKey] }),
  });
};

export const useDeleteHelpPdf = (helpKey) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      try {
        await api.delete(`/help-guides/${encodeURIComponent(helpKey)}/pdf`);
      } catch (error) {
        throw new Error(error?.response?.data?.message || "Could not remove PDF");
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [HELP_PDF_QUERY_KEY, helpKey] }),
  });
};