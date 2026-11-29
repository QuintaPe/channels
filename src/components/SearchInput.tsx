import { Search, X } from "lucide-react";

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  /** Smaller variant for the desktop header. */
  compact?: boolean;
  className?: string;
}

const BASE =
  "flex rounded-md border py-1 pr-8 shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring [&::-webkit-search-cancel-button]:hidden";

/** Search box with a clear button; Escape clears it too. */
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
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Escape" && value) {
            e.preventDefault();
            onChange("");
          }
        }}
        placeholder={compact ? "Buscar canal, grupo o hash  ( / )" : "Buscar canal, grupo o hash"}
        aria-label="Buscar canales"
        className={`${BASE} ${
          compact
            ? "h-9 w-80 border-border bg-secondary/60 pl-8 text-sm placeholder:text-muted-foreground/60"
            : "h-10 w-full border-input bg-transparent pl-9 text-base placeholder:text-muted-foreground"
        }`}
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Borrar búsqueda"
          className="absolute right-1.5 top-1/2 -translate-y-1/2 cursor-pointer rounded p-1 text-muted-foreground transition-colors hover:text-foreground"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
