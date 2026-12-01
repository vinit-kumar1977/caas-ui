import React, { useMemo, useState } from "react";
import { useFormContext } from "react-hook-form";
import { useQueries } from "@tanstack/react-query";
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import api from "@/services/api";
import Selection from "./Selection";

const USERS_LIMIT = 100;

const getUserRoleIds = (user) => {
  const ids = [];
  if (user?.roleId) ids.push(user.roleId);
  if (user?.role?.id) ids.push(user.role.id);
  if (Array.isArray(user?.roles)) {
    user.roles.forEach((r) => ids.push(typeof r === "object" ? r?.id : r));
  }
  return ids.filter(Boolean);
};

export default function RoleUserField({
  name, label, config, multiple = false, required, placeholder,
  disabled = false, readOnly = false,
}) {
  const { control } = useFormContext();
  const [search, setSearch] = useState("");

  const roleIds = useMemo(
    () => (Array.isArray(config?.roleIds) ? config.roleIds.filter(Boolean) : []),
    [config?.roleIds]
  );

  const scopes = roleIds.length ? roleIds : [null];
  const term = search.trim().length >= 2 ? search.trim() : "";

  const results = useQueries({
    queries: scopes.map((roleId) => ({
      queryKey: ["role-users", roleId, term],
      queryFn: async () => {
        const params = { limit: USERS_LIMIT };
        if (roleId) params.roleId = roleId;
        if (term) params.search = term;
        const { data } = await api.get("/users/list", { params });
        return data?.data?.users || [];
      },
      staleTime: 60 * 1000,
      placeholderData: (previous) => previous,
      refetchOnWindowFocus: false,
    })),
  });

  const isLoading = results.some((r) => r.isLoading);

  const options = useMemo(() => {
    const seen = new Map();
    results.forEach((r) => {
      (r.data || []).forEach((user) => {
        if (!user?.id || seen.has(user.id)) return;
        if (roleIds.length) {
          const userRoleIds = getUserRoleIds(user);
          if (userRoleIds.length && !userRoleIds.some((id) => roleIds.includes(id))) return;
        }
        seen.set(user.id, { label: user.name || user.email || "Unknown", value: user.id });
      });
    });
    return Array.from(seen.values());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [results.map((r) => r.dataUpdatedAt).join(","), roleIds]);

  const defaultPlaceholder = multiple ? "Select users..." : "Select a user...";

  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className="flex flex-col gap-0 space-y-0">
          <label className="text-[11px] font-medium text-foreground/90 text-start block">{label} {required && <span className="text-destructive">*</span>}</label>
          <FormControl>
            <div className="relative flex items-center w-full">
              <Selection
                options={options}
                selected={multiple ? (Array.isArray(field.value) ? field.value : []) : field.value}
                setSelected={field.onChange}
                isMulti={multiple}
                placeholder={placeholder || defaultPlaceholder}
                disabled={disabled}
                readOnly={readOnly}
                isLoading={isLoading}
                onSearch={setSearch}
              />
            </div>
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}