"use client";

import * as React from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  deviceSchema,
  deviceTypeValues,
  type DeviceInput,
} from "@/lib/validations";
import type { Company } from "@/lib/types";
import { Loader2Icon } from "lucide-react";

const deviceTypeLabels: Record<string, string> = {
  sensor: "Sensor",
  gateway: "Gateway",
  controller: "Controller",
  camera: "Camera",
  actuator: "Actuator",
  meter: "Meter",
};

interface DeviceFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: DeviceInput) => Promise<void>;
  companies: Company[];
  defaultValues?: Partial<DeviceInput>;
  mode: "create" | "edit";
}

export function DeviceForm({
  open,
  onOpenChange,
  onSubmit,
  companies,
  defaultValues,
  mode,
}: DeviceFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isSubmitting },
  } = useForm<DeviceInput>({
    resolver: zodResolver(deviceSchema),
    defaultValues: defaultValues || {
      name: "",
      serialNumber: "",
      type: undefined,
      isAuthorized: false,
      companyId: "",
    },
  });

  React.useEffect(() => {
    if (open) {
      reset(
        defaultValues || {
          name: "",
          serialNumber: "",
          type: undefined,
          isAuthorized: false,
          companyId: "",
        },
      );
    }
  }, [open, defaultValues, reset]);

  const handleFormSubmit = async (data: DeviceInput) => {
    await onSubmit(data);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? "Add Device" : "Edit Device"}
          </DialogTitle>
          <DialogDescription>
            {mode === "create"
              ? "Register a new device in the system."
              : "Update device details."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="device-name">Device Name</Label>
              <Input
                id="device-name"
                placeholder="e.g. Temperature Sensor A1"
                {...register("name")}
              />
              {errors.name && (
                <p className="text-sm text-destructive">
                  {errors.name.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="device-serial">Serial Number</Label>
              <Input
                id="device-serial"
                placeholder="e.g. SN-TEMP-001"
                {...register("serialNumber")}
              />
              {errors.serialNumber && (
                <p className="text-sm text-destructive">
                  {errors.serialNumber.message}
                </p>
              )}
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Type</Label>
              <Controller
                name="type"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="device-type">
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      {deviceTypeValues.map((t) => (
                        <SelectItem key={t} value={t}>
                          {deviceTypeLabels[t]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.type && (
                <p className="text-sm text-destructive">
                  {errors.type.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label>Company</Label>
              <Controller
                name="companyId"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="device-company">
                      <SelectValue placeholder="Select company" />
                    </SelectTrigger>
                    <SelectContent>
                      {companies.map((c) => (
                        <SelectItem key={c.id} value={c.id}>
                          {c.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.companyId && (
                <p className="text-sm text-destructive">
                  {errors.companyId.message}
                </p>
              )}
            </div>
          </div>
          <div className="flex items-center space-x-3 rounded-lg border p-4">
            <Controller
              name="isAuthorized"
              control={control}
              render={({ field }) => (
                <Switch
                  id="device-authorized"
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              )}
            />
            <Label htmlFor="device-authorized" className="cursor-pointer">
              Mark as Authorized
            </Label>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && (
                <Loader2Icon className="mr-2 h-4 w-4 animate-spin" />
              )}
              {mode === "create" ? "Register Device" : "Save Changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
