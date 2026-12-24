import { ArrowDown, ArrowUp, ExternalLink } from "lucide-react";
import { useState } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { pagePaths, type Content, type PageSlug } from "@/lib/site";
import { cn } from "@/lib/utils";
import { ContentForm } from "./content-form";
import { db, useChange, useRows, type PageRow, type SectionRow } from "./data";
import { pageFields, sectionFields } from "./section-fields";
import { LoadError, Loading, PageTitle } from "./ui";

const pinned = new Set(["hero", "page_intro"]);

export function PagesEditor() {
  const pages = useRows<PageRow>("pages");
  const sections = useRows<SectionRow>("page_sections");
  const [slug, setSlug] = useState<PageSlug>("home");

  const move = useChange(async (ids: string[]) => db.reorder("page_sections", ids));
  const toggle = useChange(async (s: SectionRow) =>
    db.update("page_sections", s.id, { is_visible: !s.is_visible }),
  );

  if (pages.isPending || sections.isPending) return <Loading />;
  if (pages.error || sections.error)
    return (
      <LoadError
        error={pages.error ?? sections.error}
        retry={() => {
          void pages.refetch();
          void sections.refetch();
        }}
      />
    );

  const page = pages.data.find((p) => p.slug === slug);
  const list = sections.data.filter((s) => s.page_id === page?.id);
  const shift = (index: number, by: number) => {
    const ids = list.map((s) => s.id);
    const [id] = ids.splice(index, 1);
    if (id) ids.splice(index + by, 0, id);
    move.mutate(ids);
  };

  return (
    <>
      <PageTitle
        title="Page text"
        actions={
          <Button variant="outline" asChild>
            <a href={pagePaths[slug]} target="_blank" rel="noreferrer">
              <ExternalLink /> View page
            </a>
          </Button>
        }
      >
        Headings and paragraphs on each page. You can also hide a section or change the order.
      </PageTitle>
      <div className="mb-6 flex flex-wrap gap-x-6 gap-y-2 border-b border-border">
        {pages.data.map((p) => (
          <button
            key={p.id}
            type="button"
            aria-pressed={p.slug === slug}
            onClick={() => setSlug(p.slug)}
            className={cn(
              "-mb-px border-b-2 pb-2 font-display text-xl italic transition-colors",
              p.slug === slug
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            {p.nav_label}
          </button>
        ))}
      </div>
      <Accordion key={slug} type="single" collapsible className="border border-border bg-card">
        {list.map((s, i) => {
          const fields = sectionFields[s.section_type];
          const canMoveUp = i > 0 && !pinned.has(list[i - 1]?.section_type ?? "");
          return (
            <AccordionItem key={s.id} value={s.id} className="px-4 last:border-b-0 sm:px-5">
              <div className="flex items-center gap-1 sm:gap-2 [&>h3]:min-w-0 [&>h3]:flex-1">
                <AccordionTrigger
                  disabled={!fields}
                  className="gap-3 py-4 text-left text-base hover:no-underline [&>svg]:order-first"
                >
                  <span className={cn("flex-1", !s.is_visible && "text-muted-foreground")}>
                    {s.admin_label}
                    {s.section_type === "quiz" ? (
                      <span className="block text-sm text-muted-foreground">
                        Edit the question under Surprises
                      </span>
                    ) : null}
                  </span>
                </AccordionTrigger>
                {pinned.has(s.section_type) ? null : (
                  <>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Move ${s.admin_label} up`}
                      disabled={!canMoveUp || move.isPending}
                      onClick={() => shift(i, -1)}
                    >
                      <ArrowUp />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Move ${s.admin_label} down`}
                      disabled={i === list.length - 1 || move.isPending}
                      onClick={() => shift(i, 1)}
                    >
                      <ArrowDown />
                    </Button>
                    <Switch
                      checked={s.is_visible}
                      aria-label={`Show ${s.admin_label}`}
                      onCheckedChange={() => toggle.mutate(s)}
                      className="ml-1"
                    />
                  </>
                )}
              </div>
              {fields ? (
                <AccordionContent className="pb-6 pt-2 text-base">
                  <ContentForm
                    value={s.content}
                    fields={fields}
                    history={{ table: "page_sections", id: s.id }}
                    onSave={(content) => db.update("page_sections", s.id, { content })}
                  />
                </AccordionContent>
              ) : null}
            </AccordionItem>
          );
        })}
        {page ? (
          <AccordionItem value="page" className="px-4 last:border-b-0 sm:px-5">
            <AccordionTrigger className="gap-3 py-4 text-left text-base hover:no-underline [&>svg]:order-first">
              <span className="flex-1">Menu name and link preview</span>
            </AccordionTrigger>
            <AccordionContent className="pb-6 pt-2 text-base">
              <ContentForm
                value={page as unknown as Content}
                fields={pageFields}
                onSave={(next) =>
                  db.update(
                    "pages",
                    page.id,
                    Object.fromEntries(
                      pageFields.map((f) => [
                        f.name,
                        next[f.name] ?? (f.type === "media" ? null : ""),
                      ]),
                    ),
                  )
                }
              />
            </AccordionContent>
          </AccordionItem>
        ) : null}
      </Accordion>
    </>
  );
}
