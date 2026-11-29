import { connectMongo } from "@/db/dbConfig";
import vaultItemSchema from "@/lib/schema/vaultItemSchema";
import { UserVault } from "@/models/userVaultModel";
import { logError } from "@/utils/logError";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    await connectMongo();
    const body = await request.json();

    const result = vaultItemSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        {
          message: "Validation error",
          errors: result.error.issues,
          success: false,
        },
        { status: 404 },
      );
    }

    const data = result.data;

    const vaultItem = await UserVault.create({
      userId: data.userId,
      websiteName: data.websiteName,
      websiteLink: data.websiteLink || "",
      email: data.email,
      password: data.password,
      phone_number: data.phone_number,
      username: data.username || "",
      notes: data.notes || "",
    });

    if (!vaultItem) {
      return NextResponse.json(
        {
          message: "error adding credentials",
          errors: null,
          success: false,
        },
        { status: 400 },
      );
    }

    return NextResponse.json(
      {
        success: true,
        errors: null,
        message: "Credential added.",
      },
      { status: 201 },
    );
  } catch (error) {
    logError("Error while adding a vault item ->", error);
    return NextResponse.json(
      {
        success: false,
        message: "Internal server error",
        errors: error instanceof Error ? error.message : error,
      },
      { status: 500 },
    );
  }
}
