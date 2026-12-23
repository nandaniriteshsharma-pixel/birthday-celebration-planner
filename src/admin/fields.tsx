import { useId } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { items, photoShapes, type Content } from "@/lib/site";
import { cn } from "@/lib/utils";
import { useRows, type MediaAsset, type Row } from "./data";
import { MediaField } from "./media-picker";
import type { MediaKind } from "./uploads";

export type Field = {
  name: string;
  label: string;
  help?: string;
  placeholder?: string;
  required?: boolean;
  half?: boolean;
} & (
  | { type?: "text" }
  | { type: "textarea"; rows?: number }
  | { type: "number"; min: number; max: number }
  | { type: "media"; kind: MediaKind }
  | { type: "shape" }
  | { type: "lines" }
  | { type: "choice"; from: string }
  | { type: "video" }
  | { type: "group"; titles: string[]; fields: Field[] }
);

const selectClass =
  "h-10 w-full cursor-pointer rounded-md border border-input bg-background px-3 text-base focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring md:text-sm";

function VideoSelect({
  id,
  value,
  onChange,
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
}) {
  const { data } = useRows<Row & { title: string; status: string }>("videos");
  return (
    <select
      id={id}
      className={selectClass}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      <option value="">No film</option>
      {data?.map((v) => (
        <option key={v.id} value={v.id}>
          {v.title || "Untitled film"}
          {v.status === "published" ? "" : " (hidden)"}
        </option>
      ))}
    </select>
  );
}

function FieldInput({
  field,
  value,
  all,
  onChange,
  onMedia,
}: {
  field: Field;
  value: unknown;
  all: Content;
  /** Takes the next value, or a function of the latest one. */
  onChange: (value: unknown) => void;
  onMedia?: ((asset: MediaAsset | null) => void) | undefined;
}) {
  const id = useId();
  const str = typeof value === "string" ? value : "";

  if (field.type === "group") {
    const list = items(all, field.name);
    return (
      <fieldset className="sm:col-span-2">
        <legend className="mb-3 text-sm font-medium">{field.label}</legend>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {field.titles.map((title, i) => (
            <div key={title} className="border border-border bg-background/50 p-4">
              <p className="mb-3 text-xs uppercase tracking-[0.2em] text-primary">{title}</p>
              <Fields
                fields={field.fields}
                value={list[i] ?? {}}
                single
                onChange={(update) =>
                  onChange((latest: unknown) => {
                    const rows = Array.isArray(latest) ? (latest as Content[]) : [];
                    return field.titles.map((_, j) =>
                      j === i ? update(rows[j] ?? {}) : (rows[j] ?? {}),
                    );
                  })
                }
              />
            </div>
          ))}
        </div>
      </fieldset>
    );
  }

  let control;
  if (field.type === "media") {
    control = (
      <MediaField
        kind={field.kind}
        value={str || null}
        onChange={(next, asset) => {
          onChange(next);
          onMedia?.(asset);
        }}
      />
    );
  } else if (field.type === "shape") {
    control = (
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={field.label}>
        {photoShapes.map((s) => (
          <button
            key={s.value}
            type="button"
            role="radio"
            aria-checked={value === s.value}
            onClick={() => onChange(s.value)}
            className={cn(
              "flex items-center gap-2 border px-3 py-2 text-sm transition-colors",
              value === s.value
                ? "border-primary text-primary"
                : "border-input text-muted-foreground hover:text-foreground",
            )}
          >
            <span
              className="block border border-current"
              style={{ height: 16, width: 16 * s.ratio }}
              aria-hidden="true"
            />
            {s.label}
          </button>
        ))}
      </div>
    );
  } else if (field.type === "textarea" || field.type === "lines") {
    const lines = field.type === "lines";
    control = (
      <Textarea
        id={id}
        rows={field.type === "textarea" ? (field.rows ?? 3) : 4}
        value={lines ? (Array.isArray(value) ? value.join("\n") : "") : str}
        placeholder={field.placeholder}
        onChange={(e) => onChange(lines ? e.target.value.split("\n") : e.target.value)}
        className="text-base"
      />
    );
  } else if (field.type === "choice") {
    const options = Array.isArray(all[field.from]) ? (all[field.from] as string[]) : [];
    const clean = [...new Set(options.map((o) => o.trim()).filter(Boolean))];
    control = (
      <select
        id={id}
        className={selectClass}
        value={str}
        onChange={(e) => onChange(e.target.value)}
      >
        {clean.includes(str) ? null : <option value={str}>Choose…</option>}
        {clean.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    );
  } else if (field.type === "video") {
    control = <VideoSelect id={id} value={str} onChange={onChange} />;
  } else if (field.type === "number") {
    control = (
      <Input
        id={id}
        type="number"
        min={field.min}
        max={field.max}
        value={typeof value === "number" ? value : ""}
        onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value))}
        className="h-10 w-28"
      />
    );
  } else {
    control = (
      <Input
        id={id}
        value={str}
        placeholder={field.placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="h-10"
      />
    );
  }

  return (
    <div className={cn("min-w-0 space-y-2", !field.half && "sm:col-span-2")}>
      <Label htmlFor={id}>
        {field.label}
        {field.required ? <span className="text-primary"> *</span> : null}
      </Label>
      {control}
      {field.help ? <p className="text-sm text-muted-foreground">{field.help}</p> : null}
    </div>
  );
}

/**
 * Changes are passed up as updates to the latest value, so an upload that finishes late
 * never overwrites what was typed in the meantime.
 */
export function Fields({
  fields,
  value,
  onChange,
  onMedia,
  single = false,
}: {
  fields: Field[];
  value: Content;
  onChange: (update: (latest: Content) => Content) => void;
  onMedia?: (asset: MediaAsset | null) => void;
  single?: boolean;
}) {
  return (
    <div className={cn("grid gap-5", !single && "sm:grid-cols-2")}>
      {fields.map((f) => (
        <FieldInput
          key={f.name}
          field={f}
          value={value[f.name]}
          all={value}
          onChange={(v) =>
            onChange((latest) => ({
              ...latest,
              [f.name]:
                typeof v === "function" ? (v as (x: unknown) => unknown)(latest[f.name]) : v,
            }))
          }
          onMedia={onMedia}
        />
      ))}
    </div>
  );
}

/** Returns a message when something required is missing or out of range. */
export function problemWith(fields: Field[], value: Content): string | null {
  for (const f of fields) {
    const v = value[f.name];
    if (f.required && (v == null || (typeof v === "string" && !v.trim())))
      return `${f.label} can't be empty.`;
    if (f.type === "number" && !(typeof v === "number" && v >= f.min && v <= f.max))
      return `${f.label} must be between ${f.min} and ${f.max}.`;
  }
  return null;
}

/** Drops blank lines from lists before saving. */
export function tidy(fields: Field[], value: Content): Content {
  const next = { ...value };
  for (const f of fields) {
    const v = next[f.name];
    if (f.type === "lines" && Array.isArray(v))
      next[f.name] = [...new Set(v.map((x) => String(x).trim()).filter(Boolean))];
  }
  return next;
}
