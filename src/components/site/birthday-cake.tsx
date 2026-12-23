import { useState, type CSSProperties } from "react";
import { text } from "@/lib/site";
import { cn } from "@/lib/utils";
import { useSite } from "./site-context";

/** Gold dust thrown when the last candle goes out. */
function GoldDust() {
  return (
    <div className="pointer-events-none absolute left-1/2 top-16 z-20" aria-hidden="true">
      {Array.from({ length: 36 }, (_, i) => {
        const angle = (i / 36) * Math.PI * 2 + (i % 3) * 0.12;
        const reach = 110 + ((i * 47) % 130);
        return (
          <span
            key={i}
            className="gold-dust absolute block rounded-full"
            style={
              {
                width: 3 + (i % 4) * 2,
                height: 3 + (i % 4) * 2,
                background: ["var(--primary)", "var(--flame)", "var(--paper)"][i % 3],
                "--x": `${Math.round(Math.cos(angle) * reach)}px`,
                "--y": `${Math.round(Math.sin(angle) * reach * 0.8 - 40)}px`,
                animationDelay: `${(i % 6) * 45}ms`,
              } as CSSProperties
            }
          />
        );
      })}
    </div>
  );
}

/** Challenge 1: tap each candle to blow it out. Entirely optional. */
export function BirthdayCake({ name }: { name: string }) {
  const cake = useSite().challenges["cake"];
  const wanted = Number(cake?.["candles"] ?? 5);
  const count = Number.isFinite(wanted) ? Math.min(9, Math.max(1, Math.round(wanted))) : 5;
  const [blown, setBlown] = useState<number[]>([]);
  const out = Array.from({ length: count }, (_, i) => blown.includes(i));
  const remaining = out.filter((o) => !o).length;
  const allOut = remaining === 0;

  return (
    <div className="flex flex-col items-center">
      <div className="relative flex flex-col items-center pt-16">
        <div
          className={cn(
            "pointer-events-none absolute -top-4 size-72 rounded-full bg-flame/20 blur-3xl transition-opacity duration-1000",
            allOut ? "opacity-0" : "opacity-100",
          )}
          style={{ opacity: allOut ? 0 : 0.25 + (remaining / count) * 0.75 }}
        />
        {allOut ? <GoldDust /> : null}
        <div
          className={cn(
            "relative z-10 flex items-end",
            count > 7 ? "gap-0.5" : count > 5 ? "gap-1.5 sm:gap-2" : "gap-5 sm:gap-7",
          )}
        >
          {out.map((isOut, i) => (
            <button
              key={i}
              type="button"
              aria-label={isOut ? `Candle ${i + 1}, blown out` : `Blow out candle ${i + 1}`}
              aria-pressed={isOut}
              disabled={!cake}
              onClick={() => setBlown((prev) => (prev.includes(i) ? prev : [...prev, i]))}
              className="group relative flex w-6 cursor-pointer disabled:cursor-default flex-col items-center pt-9 outline-hidden focus-visible:ring-1 focus-visible:ring-ring"
              style={{ marginBottom: i % 2 === 0 ? 0 : 6 }}
            >
              {isOut ? (
                <span className="smoke absolute left-1/2 top-3 size-4 rounded-full bg-paper/40 blur-sm" />
              ) : (
                <span className="flame absolute left-1/2 top-0 h-8 w-4 rounded-[50%_50%_50%_50%/65%_65%_35%_35%] bg-linear-to-t from-primary via-flame to-paper shadow-[0_0_22px_6px_var(--flame)]" />
              )}
              <span className="h-px w-px" />
              <span className="block h-1.5 w-px bg-background" />
              <span
                className="block h-14 w-2 rounded-t-sm"
                style={
                  {
                    backgroundImage:
                      "repeating-linear-gradient(-35deg, var(--paper) 0 5px, var(--primary) 5px 9px)",
                  } as CSSProperties
                }
              />
            </button>
          ))}
        </div>

        {/* top tier */}
        <div className="relative z-0 h-20 w-52 rounded-t-md bg-secondary sm:w-60">
          <div className="absolute inset-x-0 top-0 flex h-9 items-start overflow-hidden rounded-t-md">
            {Array.from({ length: 9 }).map((_, i) => (
              <span
                key={i}
                className="flex-1 rounded-b-full bg-paper"
                style={{ height: `${55 + ((i * 37) % 45)}%` }}
              />
            ))}
          </div>
          <p className="absolute inset-x-2 bottom-2 truncate text-center font-hand text-2xl text-primary">
            {name}
          </p>
        </div>
        {/* bottom tier */}
        <div className="relative h-28 w-72 rounded-t-md bg-accent sm:w-80">
          <div className="absolute inset-x-0 top-0 flex h-8 items-start overflow-hidden rounded-t-md">
            {Array.from({ length: 12 }).map((_, i) => (
              <span
                key={i}
                className="flex-1 rounded-b-full bg-bronze-deep"
                style={{ height: `${50 + ((i * 53) % 50)}%` }}
              />
            ))}
          </div>
          <div className="absolute inset-x-0 bottom-5 flex justify-around px-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <span key={i} className="size-2 rounded-full bg-primary" />
            ))}
          </div>
        </div>
        <div className="h-2.5 w-[21rem] max-w-[92vw] rounded-full bg-primary sm:w-96" />
        <div className="h-6 w-24 bg-bronze-deep [clip-path:polygon(15%_0,85%_0,100%_100%,0_100%)]" />
      </div>

      {cake ? (
        <div className="mt-8 min-h-28 text-center" aria-live="polite">
          {allOut ? (
            <>
              <p className="font-hand text-4xl text-primary" style={{ transform: "rotate(-2deg)" }}>
                {text(cake, "done_message")}
              </p>
              <button
                type="button"
                onClick={() => setBlown([])}
                className="mt-4 border-b border-primary pb-0.5 text-[0.68rem] uppercase tracking-[0.35em] text-muted-foreground transition-colors hover:text-foreground"
              >
                {text(cake, "relight_label")}
              </button>
            </>
          ) : (
            <>
              <p className="font-hand text-3xl text-primary">{text(cake, "hint")}</p>
              <p className="mt-2 text-[0.68rem] uppercase tracking-[0.35em] text-muted-foreground">
                {remaining} {text(cake, "remaining_suffix")}
              </p>
            </>
          )}
        </div>
      ) : null}
    </div>
  );
}
