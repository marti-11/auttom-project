"use client";

import * as React from "react";
import {
  PlusIcon,
  SearchIcon,
  PencilIcon,
  Trash2Icon,
  CpuIcon,
  ShieldCheckIcon,
  ShieldAlertIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { devicesApi, companiesApi } from "@/lib/api-client";
import { DeviceForm } from "@/components/device-form";
import type { Device, Company, PaginatedResponse } from "@/lib/types";
import type { DeviceInput } from "@/lib/validations";
import { toast } from "sonner";

const deviceTypeLabels: Record<string, string> = {
  sensor: "Sensor",
  gateway: "Gateway",
  controller: "Controller",
  camera: "Camera",
  actuator: "Actuator",
  meter: "Meter",
};

export default function DevicesPage() {
  const [data, setData] = React.useState<PaginatedResponse<Device> | null>(
    null,
  );
  const [companies, setCompanies] = React.useState<Company[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [search, setSearch] = React.useState("");
  const [companyFilter, setCompanyFilter] = React.useState("");
  const [authFilter, setAuthFilter] = React.useState("");
  const [typeFilter, setTypeFilter] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [formOpen, setFormOpen] = React.useState(false);
  const [editItem, setEditItem] = React.useState<Device | null>(null);
  const [deleteItem, setDeleteItem] = React.useState<Device | null>(null);
  const searchTimeout = React.useRef<ReturnType<typeof setTimeout>>(null);

  const fetchData = React.useCallback(
    async (p: number, s: string, cId: string, auth: string, t: string) => {
      setLoading(true);
      try {
        const res = await devicesApi.list({
          page: p,
          limit: 10,
          search: s,
          companyId: cId || undefined,
          isAuthorized: auth || undefined,
          type: t || undefined,
        });
        setData(res);
      } catch (err: any) {
        toast.error(err.message);
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  React.useEffect(() => {
    companiesApi
      .list({ limit: 50 })
      .then((res) => setCompanies(res.data))
      .catch(() => {});
  }, []);

  React.useEffect(() => {
    fetchData(page, search, companyFilter, authFilter, typeFilter);
  }, [page, companyFilter, authFilter, typeFilter, fetchData]);

  const handleSearch = (value: string) => {
    setSearch(value);
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    searchTimeout.current = setTimeout(() => {
      setPage(1);
      fetchData(1, value, companyFilter, authFilter, typeFilter);
    }, 300);
  };

  const handleCreate = async (input: DeviceInput) => {
    try {
      await devicesApi.create(input);
      toast.success("Device registered successfully");
      fetchData(page, search, companyFilter, authFilter, typeFilter);
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const handleEdit = async (input: DeviceInput) => {
    if (!editItem) return;
    try {
      await devicesApi.update(editItem.id, input);
      toast.success("Device updated successfully");
      setEditItem(null);
      fetchData(page, search, companyFilter, authFilter, typeFilter);
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const handleToggleAuth = async (device: Device) => {
    try {
      await devicesApi.update(device.id, {
        name: device.name,
        serialNumber: device.serialNumber,
        type: device.type,
        isAuthorized: !device.isAuthorized,
        companyId: device.companyId,
      });
      toast.success(
        `Device ${!device.isAuthorized ? "authorized" : "unauthorized"}`,
      );
      fetchData(page, search, companyFilter, authFilter, typeFilter);
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const handleDelete = async () => {
    if (!deleteItem) return;
    try {
      await devicesApi.delete(deleteItem.id);
      toast.success("Device deleted successfully");
      setDeleteItem(null);
      fetchData(page, search, companyFilter, authFilter, typeFilter);
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Devices</h1>
          <p className="text-muted-foreground">
            Manage and authorize devices across companies
          </p>
        </div>
        <Button onClick={() => setFormOpen(true)}>
          <PlusIcon className="mr-2 h-4 w-4" />
          Add Device
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col gap-3">
            <CardTitle className="text-base font-semibold">
              All Devices
            </CardTitle>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center flex-wrap">
              <Select
                value={companyFilter}
                onValueChange={(v) => {
                  setCompanyFilter(v === "all" ? "" : v);
                  setPage(1);
                }}
              >
                <SelectTrigger className="w-full sm:w-44">
                  <SelectValue placeholder="All Companies" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Companies</SelectItem>
                  {companies.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select
                value={authFilter}
                onValueChange={(v) => {
                  setAuthFilter(v === "all" ? "" : v);
                  setPage(1);
                }}
              >
                <SelectTrigger className="w-full sm:w-44">
                  <SelectValue placeholder="All Statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="true">Authorized</SelectItem>
                  <SelectItem value="false">Unauthorized</SelectItem>
                </SelectContent>
              </Select>
              <Select
                value={typeFilter}
                onValueChange={(v) => {
                  setTypeFilter(v === "all" ? "" : v);
                  setPage(1);
                }}
              >
                <SelectTrigger className="w-full sm:w-40">
                  <SelectValue placeholder="All Types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  {Object.entries(deviceTypeLabels).map(([k, v]) => (
                    <SelectItem key={k} value={k}>
                      {v}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <div className="relative w-full sm:w-72">
                <SearchIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search by serial number..."
                  value={search}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Serial Number</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Company</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Authorized</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data?.data.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={7}
                        className="text-center py-8 text-muted-foreground"
                      >
                        <CpuIcon className="mx-auto mb-2 h-8 w-8 opacity-50" />
                        No devices found
                      </TableCell>
                    </TableRow>
                  ) : (
                    data?.data.map((device) => (
                      <TableRow key={device.id}>
                        <TableCell className="font-medium">
                          {device.name}
                        </TableCell>
                        <TableCell className="font-mono text-sm">
                          {device.serialNumber}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {deviceTypeLabels[device.type] || device.type}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary">
                            {device.company?.name || "—"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {device.isAuthorized ? (
                            <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/15">
                              <ShieldCheckIcon className="mr-1 h-3 w-3" />
                              Authorized
                            </Badge>
                          ) : (
                            <Badge
                              variant="destructive"
                              className="opacity-80"
                            >
                              <ShieldAlertIcon className="mr-1 h-3 w-3" />
                              Unauthorized
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          <Switch
                            checked={device.isAuthorized}
                            onCheckedChange={() => handleToggleAuth(device)}
                          />
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setEditItem(device)}
                          >
                            <PencilIcon className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setDeleteItem(device)}
                          >
                            <Trash2Icon className="h-4 w-4 text-destructive" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>

              {data && data.totalPages > 1 && (
                <div className="flex items-center justify-between pt-4">
                  <p className="text-sm text-muted-foreground">
                    Showing {(page - 1) * 10 + 1}–
                    {Math.min(page * 10, data.total)} of {data.total}
                  </p>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page === 1}
                      onClick={() => setPage(page - 1)}
                    >
                      <ChevronLeftIcon className="h-4 w-4" />
                    </Button>
                    <span className="text-sm font-medium">
                      {page} / {data.totalPages}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page === data.totalPages}
                      onClick={() => setPage(page + 1)}
                    >
                      <ChevronRightIcon className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      <DeviceForm
        open={formOpen}
        onOpenChange={setFormOpen}
        onSubmit={handleCreate}
        companies={companies}
        mode="create"
      />

      <DeviceForm
        open={!!editItem}
        onOpenChange={(open) => !open && setEditItem(null)}
        onSubmit={handleEdit}
        companies={companies}
        defaultValues={
          editItem
            ? {
                name: editItem.name,
                serialNumber: editItem.serialNumber,
                type: editItem.type,
                isAuthorized: editItem.isAuthorized,
                companyId: editItem.companyId,
              }
            : undefined
        }
        mode="edit"
      />

      <AlertDialog
        open={!!deleteItem}
        onOpenChange={(open) => !open && setDeleteItem(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Device</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete &quot;{deleteItem?.name}&quot;
              (S/N: {deleteItem?.serialNumber})? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
