import { createFileRoute } from "@tanstack/react-router";
import SignUpComponent from "@/components/Auth/SignUpComponent";

export const Route = createFileRoute("/auth/signup")({
  component: SignUpComponent,
});
