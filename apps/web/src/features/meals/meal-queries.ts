import type { Meal, MealInput } from "@planner/shared";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api-client";

const mealsKey = ["meals"];

export function useMeals() {
  return useQuery({
    queryKey: mealsKey,
    queryFn: () => api<Meal[]>("GET", "/meals"),
  });
}

/** Meals show up on the calendar and the shopping list, so refresh it all. */
function useRefreshAll() {
  const client = useQueryClient();
  return () => client.invalidateQueries();
}

export function useSaveMeal(id: string | undefined) {
  return useMutation({
    mutationFn: (input: MealInput) =>
      id
        ? api<Meal>("PUT", `/meals/${id}`, input)
        : api<Meal>("POST", "/meals", input),
    onSuccess: useRefreshAll(),
  });
}

export function useDeleteMeal() {
  return useMutation({
    mutationFn: (id: string) => api("DELETE", `/meals/${id}`),
    onSuccess: useRefreshAll(),
  });
}
