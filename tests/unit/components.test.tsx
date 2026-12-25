import { renderToStaticMarkup } from "react-dom/server";
import { createMemoryHistory, createRootRoute, createRoute, createRouter, Outlet, RouterProvider } from "@tanstack/react-router";
import { expect, it } from "vitest";
import ClientProviders from "@/components/ClientProviders";
import Login from "@/components/Auth/LoginComponent";
import Signup from "@/components/Auth/SignUpComponent";
import DataTable from "@/ui/datatable";

async function renderPage(path: string) {
  const root = createRootRoute({
    component: () => <ClientProviders><Outlet /></ClientProviders>,
  });
  const credentials = () => <DataTable columns={[{ accessorKey: "name", header: "Website" }]}
    data={[{ name: "Mailbox" }]} isLoading={false} />;
  const routes = [
    createRoute({ getParentRoute: () => root, path: "/auth/login", component: Login }),
    createRoute({ getParentRoute: () => root, path: "/auth/signup", component: Signup }),
    createRoute({ getParentRoute: () => root, path: "/credentials", component: credentials }),
  ];
  const router = createRouter({
    routeTree: root.addChildren(routes),
    history: createMemoryHistory({ initialEntries: [path] }),
  });
  await router.load();
  return renderToStaticMarkup(<RouterProvider router={router} />);
}

it("renders login and signup inside the auth layout", async () => {
  const login = await renderPage("/auth/login");
  expect(login).toContain("Securely access your password vault.");
  expect(login).toContain('href="/auth/signup"');
  expect(login).not.toContain("<header");
  const signup = await renderPage("/auth/signup");
  expect(signup).toContain("Create Your Vault");
  expect(signup).toContain('href="/auth/login"');
});

it("renders the app header and table on a vault page", async () => {
  const html = await renderPage("/credentials");
  expect(html).toContain("<header");
  expect(html).toContain("Toggle color scheme");
  expect(html).toContain("Mailbox");
});
