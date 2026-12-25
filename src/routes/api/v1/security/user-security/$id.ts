import { createFileRoute } from "@tanstack/react-router";
import { connectMongo } from "@/db/dbConfig";
import { UserSecurity } from "@/models/userSecurityModel";
import { logError } from "@/utils/logError";

export const Route = createFileRoute("/api/v1/security/user-security/$id")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        try {
          await connectMongo();
          const id = params.id;

          if (!id || id === "") {
            return Response.json(
              {
                success: false,
                message: "id missing in request",
                errors: null,
              },
              { status: 404 },
            );
          }

          const user = await UserSecurity.findOne({ userId: id });

          if (!user) {
            return Response.json(
              {
                success: false,
                message: "error fetching user information",
                errors: null,
              },
              { status: 404 },
            );
          }

          const salt = user.salt;

          const encryptedVerifier = user.encryptedVerifier;

          return Response.json({
            success: true,
            errors: null,
            message: "success",
            salt,
            encryptedVerifier,
          });
        } catch (error) {
          logError("Error in retrieving salt logic:", error);
          if (error instanceof Error) {
            return Response.json(
              {
                success: false,
                message: error.message,
                errors: error,
              },
              { status: 500 },
            );
          }
          throw error;
        }
      },
    },
  },
});
