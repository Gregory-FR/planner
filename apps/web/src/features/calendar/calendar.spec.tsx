import type { Ingredient, Meal, PlannedMeal, PlannedMealInput } from "@planner/shared";
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { fakeApi, renderWithQueries } from "@/test/fake-api";
import { Calendar } from "./calendar";

const egg: Ingredient = {
  name: "egg", quantity: 2, unit: "piece", calories: 140, calorieSource: "usda",
};
const chili: Meal = {
  id: "m1", name: "Chili", portions: 4, ingredients: [egg],
  caloriesPerPortion: 450, hasUnknownCalories: false,
};

function setUp() {
  const planned: PlannedMeal[] = [];
  const requests = fakeApi({
    "GET /api/planned-meals": () => planned,
    "GET /api/meals": () => [chili],
    "POST /api/nutrition/interpret": () => [egg],
    "POST /api/planned-meals": (input: PlannedMealInput) => {
      const perPortion = input.kind === "saved" ? 450 : 140 / input.portions;
      planned.push({
        id: `p${planned.length}`,
        date: input.date,
        mealId: null,
        name: input.kind === "saved" ? "Chili" : input.name,
        portions: input.portions,
        ingredients: [egg],
        calories: perPortion * input.portions,
        caloriesPerPortion: perPortion,
        hasUnknownCalories: false,
      });
    },
    "DELETE /api/planned-meals/p0": () => void planned.splice(0, 1),
  });
  renderWithQueries(<Calendar today="2026-12-22" />);
  return { requests, user: userEvent.setup() };
}
afterEach(() => void vi.unstubAllGlobals());

const openDay = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.click(screen.getByRole("button", { name: /^December 22/ }));
  return within(screen.getByRole("dialog"));
};

it("moves between months", async () => {
  const { user } = setUp();
  expect(screen.getByRole("heading", { name: "December 2026" })).toBeVisible();
  await user.click(screen.getByRole("button", { name: "Next month" }));
  expect(screen.getByRole("heading", { name: "January 2027" })).toBeVisible();
});

it("adds a saved meal for the chosen number of portions", async () => {
  const { user, requests } = setUp();
  const dialog = await openDay(user);
  await user.click(dialog.getByRole("button", { name: "Add a meal" }));
  await user.click(dialog.getByRole("button", { name: /Saved meal/ }));
  await user.click(await dialog.findByRole("radio", { name: /Chili/ }));
  const portions = dialog.getByLabelText("Portions to make");
  await user.clear(portions);
  await user.type(portions, "2");
  await user.click(dialog.getByRole("button", { name: "Add to calendar" }));

  expect(await dialog.findByText("Chili")).toBeVisible();
  expect(requests.find((r) => r.route === "POST /api/planned-meals")?.body).toEqual({
    kind: "saved", date: "2026-12-22", mealId: "m1", portions: 2,
  });
  // Back on the day, ready to add another, such as a second snack.
  expect(dialog.getByRole("button", { name: "Add a meal" })).toBeVisible();
});

it("adds a typed meal after looking up its calories", async () => {
  const { user, requests } = setUp();
  const dialog = await openDay(user);
  await user.click(dialog.getByRole("button", { name: "Add a meal" }));
  await user.click(dialog.getByRole("button", { name: /Something else/ }));
  await user.type(dialog.getByLabelText("What is in it?"), "2 egs");
  // Nothing typed is dropped silently.
  expect(dialog.getByRole("button", { name: "Add to calendar" })).toBeDisabled();
  await user.click(dialog.getByRole("button", { name: "Look up calories" }));
  expect(await dialog.findByDisplayValue("140")).toBeVisible();
  await user.click(dialog.getByRole("button", { name: "Add to calendar" }));

  await dialog.findByRole("button", { name: "Add a meal" });
  expect(requests.find((r) => r.route === "POST /api/planned-meals")?.body).toEqual({
    kind: "manual", date: "2026-12-22", name: "egg", portions: 1, ingredients: [egg],
  });
});

it("removes a planned meal", async () => {
  const { user } = setUp();
  const dialog = await openDay(user);
  await user.click(dialog.getByRole("button", { name: "Add a meal" }));
  await user.click(dialog.getByRole("button", { name: /Saved meal/ }));
  await user.click(await dialog.findByRole("radio", { name: /Chili/ }));
  await user.click(dialog.getByRole("button", { name: "Add to calendar" }));
  await user.click(await dialog.findByRole("button", { name: "Remove Chili" }));
  expect(await dialog.findByText("Nothing planned yet.")).toBeVisible();
});
