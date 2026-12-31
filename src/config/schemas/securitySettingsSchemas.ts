import { z } from "zod";

export const mfaCodeSchema = z.string()
  .min(6, "Enter a valid authenticator or recovery code")
  .max(32, "Code must be at most 32 characters")
  .regex(/^[A-Za-z0-9]+$/, "Code must contain only letters and numbers");
