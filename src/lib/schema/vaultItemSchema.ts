import z from "zod";

export const optionalPhoneNumberSchema = z
  .string()
  .regex(/^\d*$/, "Phone number must contain only digits")
  .optional();

const vaultItemSchema = z.object({
  _id: z.string().optional(),
  userId: z.string(),
  websiteName: z.string(),
  websiteLink: z.string().optional(),
  email: z.email().or(z.literal("")).default(""),
  password: z.string().default(""),
  phone_number: optionalPhoneNumberSchema,
  username: z.string().optional(),
  notes: z.string().optional(),
});

export default vaultItemSchema;
