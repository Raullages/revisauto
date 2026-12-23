"use client";

import { useQuery } from "@tanstack/react-query";
import { dashboardService } from "../services/dashboard.service";

export function useDashboard(vehicleId?: string) {
  return useQuery({
    queryKey: ["dashboard", { vehicleId }],
    queryFn: () => dashboardService.getData(vehicleId),
    refetchInterval: 60000,
  });
}
