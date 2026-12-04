import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { GlobalWhatsAppLayer } from "../components/site/WhatsAppButton";
import { initLang, LangContext, syncHtmlLang, urlLang } from "../i18n";
import { langOfPath } from "../lib/seo";
import { AnalyticsLoader } from "../components/site/AnalyticsLoader";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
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

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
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

const FONT_CSS = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap";
// A stylesheet added by script does not block rendering; text shows in the system font until Inter arrives (display=swap).
const FONT_LOADER = `(function(){var l=document.createElement("link");l.rel="stylesheet";l.href=${JSON.stringify(FONT_CSS)};document.head.appendChild(l);})();`;

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Visionary AI Automations — AI Chatbot & WhatsApp Automation Agency in Hyderabad" },
      {
        name: "description",
        content:
          "Hyderabad-based AI automation agency for Telangana & Andhra Pradesh businesses: WhatsApp & website AI chatbots, AI voice agents, booking automation, CRM and websites.",
      },
      { name: "author", content: "Visionary AI Automations" },
      {
        property: "og:title",
        content: "Visionary AI Automations — AI Chatbot & WhatsApp Automation Agency in Hyderabad",
      },
      {
        property: "og:description",
        content:
          "Hyderabad-based AI automation agency for Telangana & Andhra Pradesh businesses: WhatsApp & website AI chatbots, AI voice agents, booking automation, CRM and websites.",
      },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "Visionary AI Automations" },
      { name: "twitter:card", content: "summary_large_image" },
      {
        name: "twitter:title",
        content: "Visionary AI Automations — AI Chatbot & WhatsApp Automation Agency in Hyderabad",
      },
      {
        name: "twitter:description",
        content:
          "Hyderabad-based AI automation agency for Telangana & Andhra Pradesh businesses: WhatsApp & website AI chatbots, AI voice agents, booking automation, CRM and websites.",
      },
      {
        property: "og:image",
        content:
          "https://storage.googleapis.com/gpt-engineer-file-uploads/Et2MrIYkmcZvSAZzXAbwIsNACJr2/social-images/social-1784552588569-176691.webp",
      },
      {
        name: "twitter:image",
        content:
          "https://storage.googleapis.com/gpt-engineer-file-uploads/Et2MrIYkmcZvSAZzXAbwIsNACJr2/social-images/social-1784552588569-176691.webp",
      },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
      { rel: "icon", href: "/icon-48.png", type: "image/png", sizes: "48x48" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      // Inter is loaded without blocking the first paint (see FONT_LOADER in RootShell); preload starts the fetch early.
      { rel: "preload", as: "style", href: FONT_CSS },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return (
    <html lang={langOfPath(pathname)}>
      <head>
        <HeadContent />
        <script dangerouslySetInnerHTML={{ __html: FONT_LOADER }} />
        <noscript>
          <link rel="stylesheet" href={FONT_CSS} />
        </noscript>
      </head>
      <body>
        {children}
        <Scripts />
        {/* Vision AI chat widget (served by api.visionaryaiautomations.com) */}
        <script
          src="https://api.visionaryaiautomations.com/widget.js"
          data-bottom="160"
          data-right="20"
          defer
        />
        {/* First-party, consent-based analytics (Visionary event hub) */}
        <script
          src="https://api.visionaryaiautomations.com/track.js"
          data-tenant="visionary"
          data-privacy="/privacy"
          defer
        />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  useEffect(() => {
    initLang(); // saved choice or supported browser language (client only, after hydration)
  }, []);
  useEffect(() => {
    syncHtmlLang(pathname); // /te and /hi pages keep their own <html lang> after client navigation
  }, [pathname]);

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <Outlet />
      <AnalyticsLoader />
      {/* /te and /hi pages: floating buttons and their WhatsApp message in the page language */}
      <LangContext.Provider value={urlLang(pathname)}>
        <GlobalWhatsAppLayer />
      </LangContext.Provider>
    </QueryClientProvider>
  );
}
