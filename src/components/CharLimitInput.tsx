import { FIELD_MAX_LEN } from "../db/types";

type Props = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  autoFocus?: boolean;
  maxLen?: number;
};

export function CharLimitInput({ id, label, value, onChange, placeholder, autoFocus, maxLen = FIELD_MAX_LEN }: Props) {
  const remaining = maxLen - value.length;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2 mb-1.5">
        <label htmlFor={id} className="text-sm text-ink/80">
          {label}
        </label>
        <span
          className={`text-xs tabular-nums ${remaining <= 10 ? "text-accent" : "text-ink/40"}`}
          aria-live="polite"
        >
          {remaining}
        </span>
      </div>
      <input
        id={id}
        type="text"
        value={value}
        maxLength={maxLen}
        placeholder={placeholder}
        autoFocus={autoFocus}
        onChange={(e) => onChange(e.target.value.slice(0, maxLen))}
        className="w-full rounded-md border border-ink/15 bg-paper px-3 py-3 text-base text-ink placeholder:text-ink/30 focus-visible:border-accent"
      />
    </div>
  );
}
