import { createContext, useContext } from "react";
import { pad } from "../lib/engine";
export const Open = createContext<(n: number) => void>(() => {});
export function Balls({ numbers }: { numbers: number[] }) {
  const open = useContext(Open);
  return (
    <div className="balls">
      {numbers.map((n, i) => (
        <button key={i} onClick={() => open(n)}>
          {pad(n)}
        </button>
      ))}
    </div>
  );
}
export function Select({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: number;
  options: (number | string)[];
  onChange: (n: number) => void;
}) {
  return (
    <label>
      {label}
      <select value={value} onChange={(e) => onChange(+e.target.value)}>
        {options.map((o, i) => (
          <option key={i} value={i}>
            {o}
          </option>
        ))}
      </select>
    </label>
  );
}
export function Meter({
  value,
  max,
  label,
}: {
  value: number;
  max: number;
  label: string;
}) {
  return (
    <div className="meter">
      <span>{label}</span>
      <progress value={value} max={max || 1} />
      <strong>{value}</strong>
    </div>
  );
}
