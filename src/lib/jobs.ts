import type { ResolvedJob } from "../data/types";
import { getCollection } from "astro:content";

export async function getAllJobs(): Promise<ResolvedJob[]> {
  const entries = await getCollection("jobs");
  return entries.map((entry) => {
    const base = {
      slug: entry.id,
      title: entry.data.title,
      location: entry.data.location,
      workMode: entry.data.workMode,
      experience: entry.data.experience,
      salary: entry.data.salary,
      skills: entry.data.skills,
      jobType: entry.data.jobType,
      kind: entry.data.type,
    };
    if (entry.data.type === "normal") {
      return { ...base, company: entry.data.company, applyUrl: entry.data.applyUrl };
    }
    return { ...base, company: entry.data.company };
  });
}

export async function getJobBySlug(
  slug: string,
): Promise<ResolvedJob | undefined> {
  const jobs = await getAllJobs();
  return jobs.find((j) => j.slug === slug);
}

export async function getAllSlugs(): Promise<string[]> {
  const jobs = await getAllJobs();
  return jobs.map((j) => j.slug);
}

export async function getAllLocations(): Promise<string[]> {
  const jobs = await getAllJobs();
  return [...new Set(jobs.map((j) => j.location))].sort();
}

export async function getAllWorkModes(): Promise<string[]> {
  const jobs = await getAllJobs();
  return [...new Set(jobs.map((j) => j.workMode))].sort();
}

export async function getAllExperiences(): Promise<string[]> {
  const jobs = await getAllJobs();
  return [...new Set(jobs.map((j) => j.experience))].sort();
}

export async function getAllSkills(): Promise<string[]> {
  const jobs = await getAllJobs();
  const set = new Set<string>();
  for (const j of jobs) j.skills.forEach((s) => set.add(s));
  return [...set].sort();
}

export async function getAllJobTypes(): Promise<string[]> {
  const jobs = await getAllJobs();
  return [...new Set(jobs.map((j) => j.jobType))].sort();
}

export const SALARY_BANDS = [
  { label: "Any", min: 0, max: Infinity },
  { label: "Under ₹8L", min: 0, max: 800000 },
  { label: "₹8L – ₹15L", min: 800000, max: 1500000 },
  { label: "₹15L – ₹25L", min: 1500000, max: 2500000 },
  { label: "₹25L – ₹40L", min: 2500000, max: 4000000 },
  { label: "₹40L+", min: 4000000, max: Infinity },
] as const;

export interface FilterParams {
  q?: string;
  location?: string;
  workMode?: string;
  experience?: string;
  salaryBand?: string;
  skill?: string;
  jobType?: string;
  kind?: string;
}

export async function filterJobs(
  jobs: ResolvedJob[],
  params: FilterParams,
): Promise<ResolvedJob[]> {
  return jobs.filter((j) => {
    if (params.q) {
      const q = params.q.toLowerCase();
      const haystack = `${j.title} ${j.company ?? ""} ${j.location} ${j.skills.join(" ")}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    if (params.location && j.location !== params.location) return false;
    if (params.workMode && j.workMode !== params.workMode) return false;
    if (params.experience && j.experience !== params.experience) return false;
    if (params.skill && !j.skills.includes(params.skill)) return false;
    if (params.jobType && j.jobType !== params.jobType) return false;
    if (params.kind && j.kind !== params.kind) return false;
    if (params.salaryBand && params.salaryBand !== "0-Infinity") {
      const band = SALARY_BANDS.find(
        (b) => `${b.min}-${b.max}` === params.salaryBand,
      );
      if (band && (j.salary.max < band.min || j.salary.min > band.max))
        return false;
    }
    return true;
  });
}

export async function getJobsByFacet(
  field: "location" | "workMode" | "skills",
  value: string,
): Promise<ResolvedJob[]> {
  const jobs = await getAllJobs();
  return jobs.filter((j) => {
    if (field === "skills") return j.skills.includes(value);
    return j[field] === value;
  });
}


