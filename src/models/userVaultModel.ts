import { CredentialType } from "@/types/password-credentials";
import mongoose from "mongoose";
import mongoosePaginate from "mongoose-paginate-v2";

type UserVault = Omit<CredentialType, "_id" | "createdAt" | "updatedAt">;

interface VaultDocument extends UserVault, mongoose.Document {
  createdAt?: Date;
  updatedAt?: Date;
}

const userVaultSchema = new mongoose.Schema<VaultDocument>(
  {
    userId: {
      type: String,
      required: [true, "User ID is required"],
      trim: true,
      index: true,
    },
    websiteName: {
      type: String,
      required: [true, "Website name is required"],
      trim: true,
    },
    websiteLink: {
      type: String,
    },
    email: {
      type: String,
      default: "",
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      default: "",
    },
    phone_number: { type: String },
    username: { type: String },
    notes: { type: String },
  },
  { timestamps: true },
);

userVaultSchema.index({ websiteName: "text" });

userVaultSchema.plugin(mongoosePaginate);

export const UserVault =
  (mongoose.models.User_Vault as mongoose.PaginateModel<VaultDocument>) ||
  mongoose.model<VaultDocument, mongoose.PaginateModel<VaultDocument>>(
    "User_Vault",
    userVaultSchema,
    "user_vault",
  );
