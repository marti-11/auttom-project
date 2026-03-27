export interface Company {
  id: string;
  name: string;
  industry: string | null;
  createdAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  companyId: string;
  createdAt: string;
  company?: Company;
}

export interface Device {
  id: string;
  name: string;
  serialNumber: string;
  type: "sensor" | "gateway" | "controller" | "camera" | "actuator" | "meter";
  isAuthorized: boolean;
  companyId: string;
  createdAt: string;
  company?: Company;
}

export interface DashboardStats {
  totalDevices: number;
  unauthorizedDevices: number;
  totalCompanies: number;
  totalUsers: number;
  devicesPerCompany: { company: string; total: number; authorized: number; unauthorized: number }[];
  recentDevices: Device[];
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiError {
  error: string;
}
