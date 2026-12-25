import mongoose from "mongoose";
import { Kysely } from "kysely";
import { LibsqlDialect } from "@libsql/kysely-libsql";
import { logError } from "@/utils/logError";

const mongoURI: string = process.env.MONGO_URI!;

export async function connectMongo() {
  try {
    await mongoose.connect(mongoURI);
    const connection = mongoose.connection;
    connection.on("connected", () => {
      console.log("Successfully connected to MongoDB");
    });
    connection.on("error", (error) => {
      console.log("Error connecting to Database");
      logError("Error: ", error.message);
      process.exit();
    });
  } catch (error) {
    if (error instanceof Error) {
      logError("Something went wrong", error);
      logError("Error Name:", error.name);
      logError("Error Message: ", error.message);
    }
  }
}

export function createAuthDb() {
  return new Kysely({
    dialect: new LibsqlDialect({
      url: process.env.TURSO_DATABASE_URL!,
      authToken: process.env.TURSO_AUTH_TOKEN!,
    }),
  });
}
