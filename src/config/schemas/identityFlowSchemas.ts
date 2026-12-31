import { z } from "zod";

export const verificationTokenSchema = z.string()
  .length(64, "The verification link is invalid or expired")
  .regex(/^[a-f0-9]{64}$/, "The verification link is invalid or expired");
