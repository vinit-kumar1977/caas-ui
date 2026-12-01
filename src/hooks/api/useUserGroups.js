import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/services/api";
import { notify } from "@/components/Notify";
import { useFetch, usePatch } from "@/hooks/api";
import useAuthSocketListner from "@/lib/useAuthSocketListner";


export const USER_GROUPS_KEY = "user-groups";
export const membersKey = (groupId) => `user-groups/${groupId}/members`;
export const BY_USER_KEY = "user-groups/by-user";

export const getApiErrorMessage = (error, fallback = "Something went wrong") => {
  const res = error?.response?.data;
  const details = res?.error?.details || res?.errors?.details || res?.details;
  if (Array.isArray(details) && details[0]?.message) return String(details[0].message);
  return String(res?.error?.message || res?.errors?.message || res?.message || fallback);
};

const invalidateMembership = (qc, groupId) =>
  Promise.all([
    qc.invalidateQueries({ queryKey: [USER_GROUPS_KEY] }),
    groupId ? qc.invalidateQueries({ queryKey: [membersKey(groupId)] }) : Promise.resolve(),
    qc.invalidateQueries({ queryKey: [BY_USER_KEY] }),
  ]);

// ---- GET /user-groups/:id/members?page&limit&filters=[...] ----
// `filters` is the same JSON-array contract used by invitations: [{ field, operator, value }].
// Active members are returned by default; { field: "isActive", operator: "eq", value: false }
// lists the members that were removed (soft-deleted).
export const useGroupMembers = (groupId, { page, limit, filters, ...rest } = {}, options = {}) =>
  useFetch(
    membersKey(groupId),
    null,
    { page, limit, ...(filters ? { filters } : {}), ...rest },
    { enabled: !!groupId, ...options }
  );

// ---- GET /user-groups/by-user/:userId ----
export const useUserGroupsByUser = (userId, options = {}) =>
  useFetch(BY_USER_KEY, userId, {}, { enabled: !!userId, ...options });

// ---- POST /user-groups/:id/members  { userIds } ----
export const useAddGroupMembers = (groupId) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (userIds) =>
      (await api.post(`/user-groups/${groupId}/members`, { userIds })).data,
    onSuccess: (res) => {
      const { added = 0, alreadyMember = 0 } = res?.data?.result || {};
      if (added > 0) {
        notify({
          type: "success",
          message: `${added} member${added > 1 ? "s" : ""} added to the group`,
          description: alreadyMember > 0 ? `${alreadyMember} already in the group.` : null,
        });
      } else {
        // Nothing new was added: every selected user was already a member.
        notify({ type: "info", message: "Selected users are already members of this group" });
      }
      invalidateMembership(qc, groupId);
    },
    onError: (error) =>
      notify({ type: "error", message: getApiErrorMessage(error, "Failed to add members") }),
  });
};

// ---- DELETE /user-groups/:id/members/:userId ----
export const useRemoveGroupMember = (groupId) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (userId) =>
      (await api.delete(`/user-groups/${groupId}/members/${userId}`)).data,
    onSuccess: (res) => {
      notify({ type: "success", message: res?.message || "Member removed from group" });
      invalidateMembership(qc, groupId);
    },
    onError: (error) =>
      notify({ type: "error", message: getApiErrorMessage(error, "Failed to remove member") }),
  });
};

// ---- PATCH /user-groups/:id  { fieldName, fieldValue } ----
// Single-field update, used for the Active / Inactive toggle.
export const useToggleUserGroupStatus = () => {
  const qc = useQueryClient();
  const mutation = usePatch({ queryKey: USER_GROUPS_KEY, moduleName: "User group" });

  const toPayload = (group, isActive) => ({
    endpoint: "/user-groups",
    id: group.id,
    data: { fieldName: "isActive", fieldValue: isActive },
  });

  return {
    ...mutation,
    mutate: (group, isActive, opts) => mutation.mutate(toPayload(group, isActive), opts),
    mutateAsync: async (group, isActive, opts) => {
      const result = await mutation.mutateAsync(toPayload(group, isActive), opts);
      await qc.invalidateQueries({ queryKey: [USER_GROUPS_KEY] });
      return result;
    },
  };
};

// ---- realtime: keep every user-group query fresh when the socket reports a change ----
// Covers list, detail, members and by-user queries (they all start with "user-groups").
// Entity names are matched loosely (user_group, user-group, UserGroupMember, ...).
export const useUserGroupRealtime = () => {
  const qc = useQueryClient();
  useAuthSocketListner("data-change", (payload) => {
    try {
      const data = typeof payload === "string" ? JSON.parse(payload) : payload;
      const entity = String(data?.entity || "").toLowerCase().replace(/[-_\s]/g, "");
      if (!entity.startsWith("usergroup")) return;
      qc.invalidateQueries({
        predicate: (query) =>
          typeof query.queryKey?.[0] === "string" && query.queryKey[0].startsWith(USER_GROUPS_KEY),
      });
    } catch (error) {
      console.error("user-group realtime payload error:", error);
    }
  });
};