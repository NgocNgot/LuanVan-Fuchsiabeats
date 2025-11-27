import { Role } from "../types/User";
import { apiFetch, apiMutate } from "../../utils/api";

export const getAllRoles = async (token: string): Promise<Role[]> => {
  const res = await apiFetch<{ data: Role[] }>("/api/roles", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });
  return res.data;
};

export const updateRolePermissions = async (
  roleId: string,
  permissions: string[],
  token: string
): Promise<Role> => {
  const res = await apiMutate<{ data: Role }>(
    `/api/roles/${roleId}/permissions`,
    "PUT",
    token,
    { permissions }
  );
  return res.data;
};
