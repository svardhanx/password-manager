import z from "zod";
import { optionalPhoneNumberSchema } from "./vaultItemSchema";

export const credentialSchema = z
  .object({
    websiteLink: z
      .string()
      .trim()
      .optional()
      .refine((value) => !value || /^https:\/\/.+/.test(value), {
        message: "Website link must be a valid HTTPS URL",
      }),
    websiteName: z
      .string()
      .trim()
      .nonempty("Website name is required")
      .min(3, "Website name must be at least 3 characters"),
    email: z.email().or(z.literal("")),
    emailOptional: z.boolean(),
    password: z
      .string()
      .trim()
      .refine((value) => !value || value.length >= 8, {
        message: "Password must be at least 8 characters",
      })
      .max(30, "Password cannot be greater than 30 characters"),
    passwordOptional: z.boolean(),
    phone_number: optionalPhoneNumberSchema,
    username: z.string().trim().optional(),
    notes: z.string().trim().optional(),
  })
  .refine(({ email, emailOptional }) => email || emailOptional, {
    path: ["email"],
    message: "Email address is required",
  })
  .refine(({ password, passwordOptional }) => password || passwordOptional, {
    path: ["password"],
    message: "Password is required",
  });
