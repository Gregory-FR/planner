import type {
  CreatedInvitation,
  Household,
  HouseholdSettings,
} from "@planner/shared";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { api } from "@/lib/api-client";

const householdKey = ["household"];

export function useHousehold() {
  return useQuery({
    queryKey: householdKey,
    queryFn: () => api<Household>("GET", "/household"),
  });
}

export function useUpdateHousehold() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (settings: HouseholdSettings) =>
      api<Household>("PATCH", "/household", settings),
    onSuccess: (household) => client.setQueryData(householdKey, household),
  });
}

export function useInvite() {
  return useMutation({
    mutationFn: (email: string) =>
      api<CreatedInvitation>("POST", "/invitations", { email }),
  });
}

/** Reports the browser's time zone once, so emails arrive at local time. */
export function useDetectTimeZone() {
  const { data: household } = useHousehold();
  const { mutate } = useUpdateHousehold();
  const isMissing = household?.timeZone === null;

  useEffect(() => {
    if (!isMissing) return;
    mutate({ timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone });
  }, [isMissing, mutate]);
}
