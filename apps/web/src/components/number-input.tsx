"use client";

import { useState, type ComponentProps } from "react";
import { inputClass } from "./field";

type Props = Omit<
  ComponentProps<"input">,
  "value" | "onChange" | "type" | "min" | "max"
> & {
  value: number | null;
  onValueChange: (value: number | null) => void;
  /** Whether an empty box is a valid answer. */
  allowEmpty?: boolean;
  isValid: (value: number) => boolean;
};

/** Lets people clear and retype a number, and only reports valid ones. */
export function NumberInput({
  value,
  onValueChange,
  allowEmpty = false,
  isValid,
  className = "",
  ...props
}: Props) {
  const [draft, setDraft] = useState<string | null>(null);
  const shown = draft ?? (value === null ? "" : String(round(value)));

  function change(text: string) {
    setDraft(text);
    if (text === "") {
      if (allowEmpty) onValueChange(null);
      return;
    }
    const parsed = Number(text);
    if (isValid(parsed)) onValueChange(parsed);
  }

  return (
    <input
      type="number"
      inputMode="decimal"
      step="any"
      value={shown}
      onChange={(event) => change(event.target.value)}
      // Shows the last valid number again if the box was left in a bad state.
      onBlur={() => setDraft(null)}
      className={`${inputClass} ${className}`}
      {...props}
    />
  );
}

function round(value: number): number {
  return Number(value.toFixed(2));
}
