import { createFileRoute } from "@tanstack/react-router";
import UnlockVaultComponent from "@/components/Auth/UnlockVaultComponent";
import { requireSession } from "@/lib/requireSession";

export const Route = createFileRoute("/auth/unlock")({
  beforeLoad: requireSession,
  component: UnlockVaultComponent,
});
