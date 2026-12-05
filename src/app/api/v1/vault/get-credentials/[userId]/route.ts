import { connectMongo } from "@/db/dbConfig";
import { UserVault } from "@/models/userVaultModel";
import { logError } from "@/utils/logError";
import { NextRequest, NextResponse } from "next/server";

function buildSearchPattern(search: string) {
  const characters = Array.from(search, (character) =>
    character.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
  );
  const exactMatch = characters.join("");

  // Short queries are too broad with a typo, and long ones grow the pattern quadratically.
  if (characters.length < 4 || characters.length > 64) return exactMatch;

  const matches = [exactMatch];
  for (let index = 0; index < characters.length; index++) {
    const prefix = characters.slice(0, index).join("");
    const suffix = characters.slice(index + 1).join("");
    matches.push(`${prefix}.?${suffix}`); // Missing or substituted character.

    if (index + 1 < characters.length) {
      const character = characters[index];
      const nextCharacter = characters[index + 1];
      const rest = characters.slice(index + 2).join("");
      matches.push(`${prefix}${character}.${suffix}`); // Inserted character.
      matches.push(`${prefix}${nextCharacter}${character}${rest}`); // Swapped neighbors.
    }
  }

  return matches.join("|");
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ userId: string }> },
) {
  try {
    await connectMongo();
    const userId = (await params).userId;

    const searchParams = request.nextUrl.searchParams;

    const page = searchParams.get("page");
    const limit = searchParams.get("limit");
    const search = searchParams.get("search")?.trim();
    const sortDirection = searchParams.get("sort") === "latest" ? -1 : 1;

    if (!userId || userId === "") {
      return NextResponse.json(
        {
          success: false,
          message: "user id missing in request",
          errors: null,
        },
        { status: 404 },
      );
    }

    // const userCredentials = await UserVault.find({ userId: userId });

    const searchMatch = search && {
      $regex: buildSearchPattern(search),
      $options: "i",
    };
    const userCredentials = await UserVault?.paginate(
      {
        userId: userId,
        ...(searchMatch && {
          $or: [{ websiteName: searchMatch }, { email: searchMatch }],
        }),
      },
      {
        page: page ? parseInt(page) : 0,
        limit: limit ? parseInt(limit) : 10,
        sort: { createdAt: sortDirection, _id: sortDirection },
      },
    );

    if (!userCredentials) {
      return NextResponse.json(
        {
          success: false,
          message: "error fetching user information",
          errors: null,
        },
        { status: 404 },
      );
    }

    return NextResponse.json(
      {
        message: "Credentials fetched successfully",
        errors: null,
        success: true,
        data: userCredentials,
      },
      { status: 200 },
    );
  } catch (error) {
    logError("Error fetching credentials->", error);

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
