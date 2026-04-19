import { Outlet, Link, createRootRoute, HeadContent, Scripts } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { PasswordLock } from "@/components/PasswordLock";

import appCss from "../styles.css?url";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="font-display text-8xl text-gradient">404</h1>
        <h2 className="mt-2 font-display text-2xl text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The shelf you're looking for doesn't exist.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="glass inline-flex items-center justify-center rounded-full px-5 py-2.5 text-sm font-medium text-foreground transition-transform hover:scale-105"
          >
            Back to Library
          </Link>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Aether Vault — Personal Reading Library" },
      {
        name: "description",
        content:
          "A premium offline-first reading vault for PDF, EPUB and DOCX. Highlight, annotate, and track your reading.",
      },
      { property: "og:title", content: "Aether Vault — Personal Reading Library" },
      { property: "og:description", content: "Knowledge Vault is a Windows desktop app for organizing and reading digital books." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "twitter:title", content: "Aether Vault — Personal Reading Library" },
      { name: "description", content: "Knowledge Vault is a Windows desktop app for organizing and reading digital books." },
      { name: "twitter:description", content: "Knowledge Vault is a Windows desktop app for organizing and reading digital books." },
      { property: "og:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/14a0b164-f3d3-4e6a-ab2f-f532d5973460/id-preview-9580a08f--b029d80a-aea4-4784-ac08-c5e482a94ff3.lovable.app-1776583286134.png" },
      { name: "twitter:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/14a0b164-f3d3-4e6a-ab2f-f532d5973460/id-preview-9580a08f--b029d80a-aea4-4784-ac08-c5e482a94ff3.lovable.app-1776583286134.png" },
    ],
    links: [{ rel: "stylesheet", href: appCss }],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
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
  return (
    <PasswordLock>
      <AppShell>
        <Outlet />
      </AppShell>
    </PasswordLock>
  );
}
