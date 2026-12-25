import { createFileRoute } from "@tanstack/react-router";
import { connectMongo } from "@/db/dbConfig";
import { deleteUser } from "@/lib/actions/auth-actions";
import { auth } from "@/lib/auth";
import { UserSecurity } from "@/models/userSecurityModel";
import { UserVault } from "@/models/userVaultModel";
import { logError } from "@/utils/logError";
import mongoose from "mongoose";

type DeleteUserResult = { success: boolean; message: string };

export const Route = createFileRoute("/api/manual/delete-user")({
  server: {
    handlers: {
      DELETE: async ({ request }) => {
        await connectMongo();

        const { password } = await request.json();

        if (!password || password === null || password === undefined) {
          return Response.json({
            message: "Password incorrect or was not provided",
            success: false,
          });
        }

        const session = await auth.api.getSession({ headers: request.headers });

        if (!session) {
          return Response.json({ message: "Unauthorized" }, { status: 401 });
        }

        const userId = session.user.id;

        const dbSession = await mongoose.startSession();
        dbSession.startTransaction();

        try {
          await UserSecurity.deleteOne({ userId: userId });

          await UserVault.deleteMany({ userId: userId });

          const response = (await deleteUser(password, request.headers)) as DeleteUserResult;

          if (!response.success) {
            throw new Error(response.message || "Better Auth deletion failed");
          }

          await dbSession.commitTransaction();

          return Response.json(response);
        } catch (error) {
          await dbSession.abortTransaction();
          logError("Error occurred", error);
          if (error instanceof Error) {
            return Response.json({ message: error.message }, { status: 500 });
          }
          throw error;
        } finally {
          await dbSession.endSession();
        }
      },
    },
  },
});
