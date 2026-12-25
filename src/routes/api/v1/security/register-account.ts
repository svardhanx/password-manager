import { createFileRoute } from "@tanstack/react-router";
import { connectMongo } from "@/db/dbConfig";
import { UserSecurity } from "@/models/userSecurityModel";
import { userSecuritySchema } from "@/types/user-security-schema";
import { logError } from "@/utils/logError";
import z from "zod";

export const Route = createFileRoute("/api/v1/security/register-account")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        await connectMongo();
        try {
          const body = await request.json();

          const data = userSecuritySchema.parse(body);

          const userSecurity = await UserSecurity.create({
            userId: data.userId,
            salt: data.salt,
            encryptedVerifier: data.encryptedVerifier,
            kdf: data.kdf,
          });

          if (!userSecurity)
            return Response.json({
              message: "error registering user.",
              success: false,
              errors: null,
            });

          return Response.json(
            {
              message: "user registered",
              success: true,
              errors: null,
            },
            { status: 201 },
          );
        } catch (error) {
          logError("Error in registering account:", error);
          if (error instanceof z.ZodError) {
            return Response.json({
              message: "validation error",
              errors: error.issues,
              success: false,
            });
          }

          if (error instanceof Error) {
            return Response.json({
              message: error.message,
              success: false,
              errors: error,
            });
          }
          throw error;
        }
      },
    },
  },
});
