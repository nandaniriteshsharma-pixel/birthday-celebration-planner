import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { sealLetter } from "@/lib/site";
import { useSite } from "./site-context";

type SealState = { found: string[]; find: (id: string) => void };
const SealContext = createContext<SealState>({ found: [], find: () => {} });

export function SealProvider({ children }: { children: ReactNode }) {
  const [found, setFound] = useState<string[]>([]);
  const find = useCallback((id: string) => {
    setFound((prev) => (prev.includes(id) ? prev : [...prev, id]));
  }, []);
  const value = useMemo(() => ({ found, find }), [found, find]);
  return <SealContext.Provider value={value}>{children}</SealContext.Provider>;
}

export function useSeals() {
  return useContext(SealContext);
}

/** A tiny wax seal tucked into a corner of each page. Purely optional to find. */
export function HiddenSeal({ id, className }: { id: string; className?: string }) {
  const { found, find } = useSeals();
  const { settings, challenges } = useSite();
  const seals = challenges["seals"];
  if (!seals) return null;
  const isFound = found.includes(id);
  return (
    <button
      type="button"
      onClick={() => find(id)}
      aria-label={isFound ? "Wax seal, found" : "A hidden wax seal"}
      aria-pressed={isFound}
      className={cn(
        "grid size-8 place-items-center rounded-full border font-display text-sm italic transition-all duration-500",
        isFound
          ? "seal-found border-primary bg-primary text-primary-foreground shadow-[0_0_24px_var(--primary)]"
          : "border-border bg-secondary/60 text-primary/50 opacity-50 hover:opacity-100",
        className,
      )}
    >
      {sealLetter(seals, settings)}
    </button>
  );
}
