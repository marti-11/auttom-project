import { z } from "zod";

export const loginSchema = z.object({
  email: z.email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export const companySchema = z.object({
  name: z.string().min(1, "Company name is required").max(255),
  industry: z.string().max(255).optional(),
});

export const userSchema = z.object({
  name: z.string().min(1, "Name is required").max(255),
  email: z.email("Invalid email address"),
  companyId: z.uuid("Invalid company"),
});

export const deviceTypeValues = [
  "sensor",
  "gateway",
  "controller",
  "camera",
  "actuator",
  "meter",
] as const;

export const deviceSchema = z.object({
  name: z.string().min(1, "Device name is required").max(255),
  serialNumber: z.string().min(1, "Serial number is required").max(255),
  type: z.enum(deviceTypeValues, {
    message: "Please select a device type",
  }),
  isAuthorized: z.boolean(),
  companyId: z.uuid("Invalid company"),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type CompanyInput = z.infer<typeof companySchema>;
export type UserInput = z.infer<typeof userSchema>;
export type DeviceInput = z.infer<typeof deviceSchema>;
