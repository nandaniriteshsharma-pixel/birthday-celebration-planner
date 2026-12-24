import type { ReactNode } from "react";
import { CollectionPage } from "./collection-page";
import { collections, type Collection } from "./collections";
import { Inbox } from "./inbox";
import { Library } from "./library";
import { Names } from "./names";
import { Overview } from "./overview";
import { PagesEditor } from "./pages-editor";
import { Settings } from "./settings";
import { Surprises } from "./surprises";

export type Screen = {
  /** Used in the address: /admin?tab=… */
  tab: string;
  label: string;
  render: (editor: { id: string }) => ReactNode;
};

const collectionScreens = Object.values<Collection>(collections).map((c): Screen => ({
  tab: c.table,
  label: c.title,
  render: () => <CollectionPage key={c.table} collection={c} />,
}));

/** The dashboard's menu and screens. Adding a screen means adding one entry here. */
export const screenGroups: { heading: string; screens: Screen[] }[] = [
  {
    heading: "Today",
    screens: [
      { tab: "overview", label: "Overview", render: () => <Overview /> },
      { tab: "inbox", label: "Inbox", render: () => <Inbox /> },
    ],
  },
  { heading: "Add and edit", screens: collectionScreens },
  {
    heading: "The website",
    screens: [
      { tab: "names", label: "Names", render: () => <Names /> },
      { tab: "pages", label: "Page text", render: () => <PagesEditor /> },
      { tab: "surprises", label: "Surprises", render: () => <Surprises /> },
      { tab: "library", label: "Library", render: () => <Library /> },
      { tab: "settings", label: "Settings", render: (editor) => <Settings me={editor.id} /> },
    ],
  },
];

const screens = screenGroups.flatMap((g) => g.screens);

/** Unknown addresses open the overview. */
export function findScreen(tab: string | undefined): Screen {
  const found = screens.find((s) => s.tab === tab) ?? screens[0];
  if (!found) throw new Error("The dashboard has no screens");
  return found;
}
