import { createFileRoute } from "@tanstack/react-router";
import { signUp } from "@/lib/actions/auth-actions";
import { logError } from "@/utils/logError";

export const Route = createFileRoute("/api/manual/sign-up")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const { name, email, password } = await request.json();

          if (!name) {
            return Response.json(
              {
                message: "Name is required",
              },
              { status: 400 },
            );
          }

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

          const response = await signUp(name, email, password);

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
