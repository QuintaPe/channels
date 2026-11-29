import { Search } from "lucide-react";

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  /** Smaller variant for the desktop header. */
  compact?: boolean;
  className?: string;
}

const BASE =
  "flex rounded-md border py-1 pr-3 shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring";

export function SearchInput({
  value,
  onChange,
  compact = false,
  className = "",
}: SearchInputProps) {
  return (
    <div className={`relative ${className}`}>
      <Search
        className={`pointer-events-none absolute top-1/2 -translate-y-1/2 text-muted-foreground ${
          compact ? "left-2.5 h-3.5 w-3.5" : "left-3 h-4 w-4"
        }`}
      />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Buscar canal, tvg-id o hash"
        className={`${BASE} ${
          compact
            ? "h-9 w-80 border-border bg-secondary/60 pl-8 text-sm placeholder:text-muted-foreground/60"
            : "h-10 w-full border-input bg-transparent pl-9 text-base placeholder:text-muted-foreground"
        }`}
      />
    </div>
  );
}
