import { createFileRoute, notFound, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/auth")({
  beforeLoad: ({ location }) => {
    if (location.pathname.replace(/\/$/, "") === "/auth") throw notFound();
  },
  component: () => (
    <div className="h-full flex items-center justify-center">
      <Outlet />
    </div>
  ),
});
