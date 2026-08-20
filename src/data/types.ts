export interface Salary {
  label: string;
  min: number;
  max: number;
  currency: string;
}

export interface BaseJob {
  title: string;
  location: string;
  workMode: "Remote" | "Hybrid" | "On-site";
  experience: string;
  salary: Salary;
  skills: string[];
  jobType: "Full-time" | "Part-time" | "Contract" | "Internship";
}

export interface NormalJob extends BaseJob {
  company: string;
  applyUrl: string;
}

export interface PaidJob extends BaseJob {
  premium: true;
  company?: string;
}

export interface ResolvedJob {
  slug: string;
  title: string;
  company?: string;
  location: string;
  workMode: "Remote" | "Hybrid" | "On-site";
  experience: string;
  salary: Salary;
  skills: string[];
  jobType: "Full-time" | "Part-time" | "Contract" | "Internship";
  kind: "normal" | "premium";
  applyUrl?: string;
}
