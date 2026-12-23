import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { SiteFooter, SiteHeader } from "@/components/site/chrome";
import { SealProvider } from "@/components/site/seals";
import { SiteProvider } from "@/components/site/site-context";
import { loadSiteContent, text } from "@/lib/site";

function NotFoundComponent() {
  const settings = Route.useLoaderData()?.settings;
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4">
      <div className="max-w-md text-center">
        <h1 className="font-display text-8xl italic text-primary">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">
          {text(settings, "not_found_title", "Page not found")}
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {text(
            settings,
            "not_found_text",
            "The page you're looking for doesn't exist or has been moved.",
          )}
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

/** Shown when the database can't be reached, instead of a half-empty page. */
function ContentUnavailable() {
  const router = useRouter();
  return (
    <div className="grid min-h-screen place-items-center px-5 text-center">
      <div className="max-w-md">
        <p className="font-hand text-4xl text-primary">someone blew out the lights.</p>
        <h1 className="mt-4 font-display text-5xl font-medium">Back in a moment</h1>
        <p className="mt-4 text-muted-foreground">
          The pages couldn&apos;t be fetched just now. Give it a few seconds and try again.
        </p>
        <button
          type="button"
          onClick={() => void router.invalidate()}
          className="mt-8 bg-primary px-7 py-3.5 text-[0.7rem] uppercase tracking-[0.32em] text-primary-foreground transition-colors hover:bg-paper"
        >
          Try again
        </button>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  loader: () => loadSiteContent(),
  staleTime: 30_000,
  head: () => ({
    // Replace these placeholders with the app's name and description when first building the app.
    // Each content route, / included, must still set its own head(). Never add og:image or
    // twitter:image here: every page without its own would inherit the root's preview image.
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "A Little World for Harsh" },
      {
        name: "description",
        content:
          "A birthday scrapbook of messages, wishes and memories, made for Harsh by the people who love him.",
      },
      { property: "og:title", content: "A Little World for Harsh" },
      {
        property: "og:description",
        content:
          "A birthday scrapbook of messages, wishes and memories, made for Harsh by the people who love him.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Caveat:wght@400;600&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Newsreader:ital,opsz,wght@0,6..72,300..500;1,6..72,300..500&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const site = Route.useLoaderData();
  const isAdmin = useRouterState({ select: (s) => /^\/admin(\/|$)/.test(s.location.pathname) });

  return (
    <QueryClientProvider client={queryClient}>
      {isAdmin ? (
        <Outlet />
      ) : !site ? (
        <ContentUnavailable />
      ) : (
        <SiteProvider site={site}>
          <SealProvider>
            <div className="relative min-h-screen overflow-x-clip">
              <SiteHeader />
              <main>
                {/* Required: nested routes render here. */}
                <Outlet />
              </main>
              <SiteFooter />
            </div>
          </SealProvider>
        </SiteProvider>
      )}
      {isAdmin ? null : (
        <>
          <div className="vignette" aria-hidden="true" />
          <div className="film-grain" aria-hidden="true" />
        </>
      )}
    </QueryClientProvider>
  );
}
