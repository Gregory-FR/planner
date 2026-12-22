import type { Ingredient } from "@planner/shared";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { fakeApi, renderWithQueries } from "@/test/fake-api";
import { IngredientEditor } from "./ingredient-editor";

const rice: Ingredient = {
  name: "rice", quantity: 200, unit: "g", calories: 700, calorieSource: "usda",
};
const onChange = vi.fn<(ingredients: Ingredient[]) => void>();
const latest = () => onChange.mock.lastCall![0][0];

function Harness({ initial = [] }: { initial?: Ingredient[] }) {
  const [ingredients, setIngredients] = useState(initial);
  const [text, setText] = useState("");
  return (
    <IngredientEditor
      ingredients={ingredients}
      onIngredientsChange={(next) => {
        onChange(next);
        setIngredients(next);
      }}
      text={text}
      onTextChange={setText}
    />
  );
}
afterEach(() => void vi.unstubAllGlobals());

it("moves calories along with the amount", async () => {
  renderWithQueries(<Harness initial={[rice]} />);
  const user = userEvent.setup();
  const amount = screen.getByLabelText("Amount of rice in g");
  await user.clear(amount);
  await user.type(amount, "100");
  expect(latest()).toMatchObject({ quantity: 100, calories: 350 });
});

it("lets people correct calories", async () => {
  renderWithQueries(<Harness initial={[{ ...rice, calories: null, calorieSource: "unknown" }]} />);
  await userEvent.type(screen.getByLabelText("Calories in rice"), "650");
  expect(latest()).toMatchObject({ calories: 650, calorieSource: "manual" });
});

it("keeps the text when nothing was understood", async () => {
  fakeApi({ "POST /api/nutrition/interpret": () => [] });
  renderWithQueries(<Harness />);
  const box = screen.getByLabelText("What is in it?");
  await userEvent.type(box, "asdf");
  await userEvent.click(screen.getByRole("button", { name: "Look up calories" }));
  expect(await screen.findByRole("alert")).toHaveTextContent(/no food/i);
  expect(box).toHaveValue("asdf");
});
