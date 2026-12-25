import { createRootRoute, HeadContent, Outlet, Scripts } from "@tanstack/react-router";
import { ColorSchemeScript, mantineHtmlProps } from "@mantine/core";
import type { ReactNode } from "react";
import ClientProviders from "@/components/ClientProviders";
import NotFound from "@/components/NotFound";
import { BRAND_NAME } from "@/utils/constants";
import "@mantine/core/styles.css";
import "@fontsource-variable/inter";
import "@/styles/app.css";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1.0" },
      { title: BRAND_NAME },
      { name: "description", content: `${BRAND_NAME} - A Password Manager` },
    ],
    links: [{ rel: "icon", href: "/favicon.ico" }],
  }),
  shellComponent: RootDocument,
  component: Outlet,
  notFoundComponent: NotFound,
});

function RootDocument({ children }: { children: ReactNode }) {
  return (
    <html lang="en" {...mantineHtmlProps}>
      <head>
        <HeadContent />
        <ColorSchemeScript />
      </head>
      <body className="antialiased flex flex-col h-screen">
        <ClientProviders>{children}</ClientProviders>
        <Scripts />
      </body>
    </html>
  );
}
