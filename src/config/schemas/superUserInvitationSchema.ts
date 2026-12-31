import { z } from "zod";

export const superUserInvitationSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email().min(5).max(254),
}).strict();
