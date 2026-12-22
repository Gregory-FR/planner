import { useId, type ComponentProps } from "react";

export const inputClass =
  "min-h-11 w-full rounded-lg border border-line bg-surface px-3 disabled:opacity-50";

export function Field({
  label,
  className = "",
  ...props
}: ComponentProps<"input"> & { label: string }) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1 block text-sm font-medium">
        {label}
      </label>
      <input id={id} className={inputClass} {...props} />
    </div>
  );
}
