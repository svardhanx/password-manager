import { createFileRoute } from "@tanstack/react-router";
import { signIn } from "@/lib/actions/auth-actions";
import { logError } from "@/utils/logError";

export const Route = createFileRoute("/api/manual/login")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const { email, password } = await request.json();

          if (!email) {
            return Response.json(
              { message: "Email missing in your request" },
              { status: 400 },
            );
          }

          if (!password) {
            return Response.json(
              { message: "Password missing in your request" },
              { status: 400 },
            );
          }

          const response = await signIn(email, password);

          return Response.json({ success: true, response });
        } catch (error) {
          logError("Error: ", error);
          if (error instanceof Error) {
            return Response.json({ success: false, message: error?.message });
          } else {
            return Response.json({
              success: false,
              message: "Something went wrong",
            });
          }
        }
      },
    },
  },
});
