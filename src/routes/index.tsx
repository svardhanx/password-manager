import { createFileRoute, redirect } from "@tanstack/react-router";
import { requireSession } from "@/lib/requireSession";

export const Route = createFileRoute("/")({
  beforeLoad: async () => {
    await requireSession();
    throw redirect({ to: "/credentials", replace: true });
  },
});
