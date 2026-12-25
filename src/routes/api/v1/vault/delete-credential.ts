import { createFileRoute } from "@tanstack/react-router";
import { connectMongo } from "@/db/dbConfig";
import { UserVault } from "@/models/userVaultModel";
import { logError } from "@/utils/logError";

export const Route = createFileRoute("/api/v1/vault/delete-credential")({
  server: {
    handlers: {
      DELETE: async ({ request }) => {
        try {
          await connectMongo();
          const body = await request.json();

          if (!body.id) {
            return Response.json({
              success: false,
              errors: null,
              message: "Invalid request. Identifier Missing.",
            });
          }

          await UserVault.findByIdAndDelete(body.id);

          return Response.json(
            {
              success: true,
              errors: null,
              message: "Entry deleted.",
            },
            { status: 200 },
          );
        } catch (error) {
          logError("Error while deleting a vault item ->", error);
          return Response.json(
            {
              success: false,
              message: "Internal server error",
              errors: error instanceof Error ? error.message : error,
            },
            { status: 500 },
          );
        }
      },
    },
  },
});
