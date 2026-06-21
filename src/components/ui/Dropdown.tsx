import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ChevronDown, Search } from "lucide-react";

export interface DropdownOption {
  value: string;
  label: string;
  description?: string;
  icon?: ReactNode;
}

interface DropdownProps {
  value: string | null;
  onChange: (value: string | null) => void;
  options: DropdownOption[];
  placeholder?: string;
  emptyLabel?: string;
  searchable?: boolean;
  disabled?: boolean;
  className?: string;
  triggerClassName?: string;
  size?: "sm" | "md";
  align?: "left" | "right";
}

export default function Dropdown({
  value,
  onChange,
  options,
  placeholder = "Seleccionar",
  emptyLabel = "Sin resultados",
  searchable,
  disabled,
  className = "",
  triggerClassName = "",
  size = "md",
  align = "left",
}: DropdownProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const selected = useMemo(() => options.find((o) => o.value === value) ?? null, [options, value]);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => !disabled && setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`flex w-full items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3.5 text-left text-slate-900 transition hover:border-slate-300 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-400/30 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 ${
          size === "sm" ? "h-9 text-sm" : "h-11 text-sm"
        } ${triggerClassName}`}
      >
        <span className="flex min-w-0 items-center gap-2">
          {selected?.icon}
          <span className="truncate">{selected ? selected.label : placeholder}</span>
        </span>
        <ChevronDown size={16} className={`shrink-0 text-slate-400 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <DropdownPopup
          options={options}
          value={value}
          onChange={(v) => {
            onChange(v);
            setOpen(false);
          }}
          emptyLabel={emptyLabel}
          searchable={searchable}
          align={align}
        />
      )}
    </div>
  );
}

interface DropdownPopupProps {
  options: DropdownOption[];
  value: string | null;
  onChange: (value: string) => void;
  emptyLabel: string;
  searchable?: boolean;
  align: "left" | "right";
}

function DropdownPopup({ options, value, onChange, emptyLabel, searchable, align }: DropdownPopupProps) {
  const [query, setQuery] = useState("");
  const [highlight, setHighlight] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listRef = useRef<HTMLUListElement | null>(null);

  const filtered = useMemo(() => {
    if (!query.trim()) return options;
    const q = query.toLowerCase();
    return options.filter(
      (o) => o.label.toLowerCase().includes(q) || (o.description ?? "").toLowerCase().includes(q),
    );
  }, [options, query]);

  const safeHighlight = Math.min(highlight, Math.max(0, filtered.length - 1));

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    const item = listRef.current?.querySelector<HTMLElement>(`[data-index="${safeHighlight}"]`);
    item?.scrollIntoView({ block: "nearest" });
  }, [safeHighlight]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (filtered[safeHighlight]) onChange(filtered[safeHighlight].value);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlight((h) => Math.min(filtered.length - 1, h + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlight((h) => Math.max(0, h - 1));
    }
  };

  return (
    <div
      role="listbox"
      onKeyDown={onKeyDown}
      className={`absolute z-30 mt-2 w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl shadow-slate-900/5 animate-slide-up dark:border-slate-700 dark:bg-slate-900 dark:shadow-black/30 ${
        align === "right" ? "right-0" : "left-0"
      }`}
    >
      {searchable && (
        <div className="border-b border-slate-100 p-2 dark:border-slate-800">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar"
              className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-400/30 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>
        </div>
      )}
      <ul ref={listRef} role="presentation" className="max-h-64 overflow-y-auto py-1">
        {filtered.length === 0 && (
          <li className="px-3 py-2 text-sm text-slate-400">{emptyLabel}</li>
        )}
        {filtered.map((option, idx) => {
          const isActive = option.value === value;
          return (
            <li
              key={option.value}
              role="option"
              aria-selected={isActive}
              data-index={idx}
              onMouseEnter={() => setHighlight(idx)}
              onClick={() => onChange(option.value)}
              className={`mx-1 flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-sm transition ${
                idx === safeHighlight ? "bg-brand-50 dark:bg-slate-800" : ""
              } ${isActive ? "text-brand-600 dark:text-brand-300" : "text-slate-700 dark:text-slate-200"}`}
            >
              {option.icon}
              <span className="flex min-w-0 flex-col">
                <span className="truncate">{option.label}</span>
                {option.description && (
                  <span className="truncate text-xs text-slate-400">{option.description}</span>
                )}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
