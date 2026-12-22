import { NumberInput } from "@/components/number-input";

export function PortionsField({
  value,
  onChange,
}: {
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium">Portions to make</span>
      <NumberInput
        value={value}
        isValid={(portions) => portions > 0 && portions <= 100}
        onValueChange={(portions) => portions && onChange(portions)}
        className="max-w-28"
      />
    </label>
  );
}
