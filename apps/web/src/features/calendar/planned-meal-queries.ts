import type { DateRange, PlannedMeal, PlannedMealInput } from "@planner/shared";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { api } from "@/lib/api-client";

const plannedMealsKey = "planned-meals";
export const shoppingListKey = "shopping-list";

export function usePlannedMeals({ from, to }: DateRange) {
  return useQuery({
    queryKey: [plannedMealsKey, from, to],
    queryFn: () =>
      api<PlannedMeal[]>("GET", `/planned-meals?from=${from}&to=${to}`),
    placeholderData: keepPreviousData,
  });
}

function useRefreshCalendar() {
  const client = useQueryClient();
  return () =>
    Promise.all([
      client.invalidateQueries({ queryKey: [plannedMealsKey] }),
      client.invalidateQueries({ queryKey: [shoppingListKey] }),
    ]);
}

export function usePlanMeal() {
  return useMutation({
    mutationFn: (input: PlannedMealInput) =>
      api("POST", "/planned-meals", input),
    onSuccess: useRefreshCalendar(),
  });
}

export function useRemovePlannedMeal() {
  return useMutation({
    mutationFn: (id: string) => api("DELETE", `/planned-meals/${id}`),
    onSuccess: useRefreshCalendar(),
  });
}
