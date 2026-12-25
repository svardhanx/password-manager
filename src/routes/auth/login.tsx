import { createFileRoute } from "@tanstack/react-router";
import LoginComponent from "@/components/Auth/LoginComponent";

export const Route = createFileRoute("/auth/login")({
  component: LoginComponent,
});
