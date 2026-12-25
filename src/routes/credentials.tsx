import { createFileRoute } from "@tanstack/react-router";
import CredentialsComponent from "@/components/Credentials/CredentialsComponent";
import { requireSession } from "@/lib/requireSession";

export const Route = createFileRoute("/credentials")({
  beforeLoad: requireSession,
  component: CredentialsComponent,
});
