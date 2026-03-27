import type {
  Company,
  User,
  Device,
  DashboardStats,
  PaginatedResponse,
} from "./types";

const BASE = "";

async function request<T>(
  url: string,
  options?: RequestInit,
): Promise<T> {
  const res = await fetch(`${BASE}${url}`, {
    headers: { "Content-Type": "application/json", ...options?.headers },
    ...options,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (${res.status})`);
  }

  return res.json();
}

// ── Auth ───────────────────────────────────────────────────────────────────
export const auth = {
  login: (data: { email: string; password: string }) =>
    request<{ success: boolean }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  logout: () =>
    request<{ success: boolean }>("/api/auth/logout", { method: "POST" }),
  me: () =>
    request<{ adminId: string; email: string; name: string }>("/api/auth/me"),
};

// ── Companies ──────────────────────────────────────────────────────────────
export const companiesApi = {
  list: (params?: { page?: number; limit?: number; search?: string }) => {
    const sp = new URLSearchParams();
    if (params?.page) sp.set("page", String(params.page));
    if (params?.limit) sp.set("limit", String(params.limit));
    if (params?.search) sp.set("search", params.search);
    return request<PaginatedResponse<Company>>(`/api/companies?${sp}`);
  },
  get: (id: string) => request<Company>(`/api/companies/${id}`),
  create: (data: { name: string; industry?: string }) =>
    request<Company>("/api/companies", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  update: (id: string, data: { name: string; industry?: string }) =>
    request<Company>(`/api/companies/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  delete: (id: string) =>
    request<{ success: boolean }>(`/api/companies/${id}`, {
      method: "DELETE",
    }),
};

// ── Users ──────────────────────────────────────────────────────────────────
export const usersApi = {
  list: (params?: {
    page?: number;
    limit?: number;
    search?: string;
    companyId?: string;
  }) => {
    const sp = new URLSearchParams();
    if (params?.page) sp.set("page", String(params.page));
    if (params?.limit) sp.set("limit", String(params.limit));
    if (params?.search) sp.set("search", params.search);
    if (params?.companyId) sp.set("companyId", params.companyId);
    return request<PaginatedResponse<User>>(`/api/users?${sp}`);
  },
  get: (id: string) => request<User>(`/api/users/${id}`),
  create: (data: { name: string; email: string; companyId: string }) =>
    request<User>("/api/users", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  update: (
    id: string,
    data: { name: string; email: string; companyId: string },
  ) =>
    request<User>(`/api/users/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  delete: (id: string) =>
    request<{ success: boolean }>(`/api/users/${id}`, { method: "DELETE" }),
};

// ── Devices ────────────────────────────────────────────────────────────────
export const devicesApi = {
  list: (params?: {
    page?: number;
    limit?: number;
    search?: string;
    companyId?: string;
    isAuthorized?: string;
    type?: string;
  }) => {
    const sp = new URLSearchParams();
    if (params?.page) sp.set("page", String(params.page));
    if (params?.limit) sp.set("limit", String(params.limit));
    if (params?.search) sp.set("search", params.search);
    if (params?.companyId) sp.set("companyId", params.companyId);
    if (params?.isAuthorized) sp.set("isAuthorized", params.isAuthorized);
    if (params?.type) sp.set("type", params.type);
    return request<PaginatedResponse<Device>>(`/api/devices?${sp}`);
  },
  get: (id: string) => request<Device>(`/api/devices/${id}`),
  create: (data: {
    name: string;
    serialNumber: string;
    type: string;
    isAuthorized: boolean;
    companyId: string;
  }) =>
    request<Device>("/api/devices", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  update: (
    id: string,
    data: {
      name: string;
      serialNumber: string;
      type: string;
      isAuthorized: boolean;
      companyId: string;
    },
  ) =>
    request<Device>(`/api/devices/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  delete: (id: string) =>
    request<{ success: boolean }>(`/api/devices/${id}`, { method: "DELETE" }),
};

// ── Dashboard ──────────────────────────────────────────────────────────────
export const dashboardApi = {
  stats: () => request<DashboardStats>("/api/dashboard"),
};
