import { z } from "zod";

export const certificateInfoSchema = z.object({
	name: z.string().trim().min(1, "Name is required"),
	email: z.email("Enter a valid email"),
	issueDate: z.iso.date("Enter a valid date"),
	expirationDate: z.union([z.iso.date("Enter a valid date"), z.literal("")]),
});

export type CertificateInfoValues = z.infer<typeof certificateInfoSchema>;
