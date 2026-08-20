import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const salarySchema = z.object({
  label: z.string(),
  min: z.number(),
  max: z.number(),
  currency: z.string(),
});

const normalJobSchema = z
  .object({
    type: z.literal("normal"),
    title: z.string(),
    company: z.string(),
    applyUrl: z.string(),
    location: z.string(),
    workMode: z.enum(["Remote", "Hybrid", "On-site"]),
    experience: z.string(),
    salary: salarySchema,
    skills: z.array(z.string()),
    jobType: z.enum(["Full-time", "Part-time", "Contract", "Internship"]),
  })
  .strict();

const premiumJobSchema = z
  .object({
    type: z.literal("premium"),
    premium: z.literal(true),
    title: z.string(),
    company: z.string().optional(),
    location: z.string(),
    workMode: z.enum(["Remote", "Hybrid", "On-site"]),
    experience: z.string(),
    salary: salarySchema,
    skills: z.array(z.string()),
    jobType: z.enum(["Full-time", "Part-time", "Contract", "Internship"]),
  })
  .strict();

const jobSchema = z.discriminatedUnion("type", [
  normalJobSchema,
  premiumJobSchema,
]);

const jobs = defineCollection({
  loader: glob({ pattern: "**/*.json", base: "./src/content/jobs" }),
  schema: jobSchema,
});

export const collections = { jobs };
