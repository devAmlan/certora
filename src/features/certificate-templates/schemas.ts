import { z } from "zod";

export const TYPES = ["Achievement", "Event", "Certification", "Conference", "Course", "Membership", "License", "Program"] as const;
export const LEVELS = ["Introductory", "Foundational", "Intermediate", "Advanced", "Professional"] as const;
export const FORMATS = ["Online", "Offline", "Hybrid"] as const;
export const TIME_FRAMES = ["Minutes", "Hours", "Days", "Weeks", "Months", "Years"] as const;

export const templateSchema = z.object({
	name: z.string().trim().min(1, "Name is required"),
	// ponytail: design picker not built yet, so not enforced; require min(1) once it exists
	designs: z.array(z.string()),
	type: z.enum(TYPES).optional(),
	level: z.enum(LEVELS).optional(),
	format: z.enum(FORMATS).optional(),
	durationValue: z.number().min(0).optional(),
	durationUnit: z.enum(TIME_FRAMES).optional(),
	description: z.string(),
	skills: z.array(z.string()),
});

export type TemplateFormValues = z.infer<typeof templateSchema>;
