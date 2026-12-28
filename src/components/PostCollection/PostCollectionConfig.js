export const FIELD_CONFIG = {
  job: [
    ["title", "Post title"],
    ["company", "Company"],
    ["position", "Position"],
    ["jobType", "Job type"],
    ["workMode", "Work mode"],
    ["location", "Location"],
    ["openPositions", "Open positions"],
    ["experience", "Experience"],
    ["workingDays", "Working days"],
    ["workingHours", "Working hours"],
    ["salary", "Salary"],
    ["salaryRanges", "Salary ranges by position"],
    ["deadline", "Deadline"],
    ["education", "Education"],
    ["responsibilities", "Responsibilities"],
    ["howToApply", "How to apply"],
    ["email", "Email"],
    ["applicationLink", "Application link"],
    ["skills", "Skills"],
    ["otherLinks", "Other links"],
  ],
  study_abroad: [
    ["title", "Post title"],
    ["university", "University"],
    ["country", "Country"],
    ["degree", "Degree"],
    ["subject", "Subject / program"],
    ["funding", "Funding"],
    ["deadline", "Deadline"],
    ["eligibility", "Eligibility"],
    ["cgpa", "CGPA requirement"],
    ["englishRequirement", "English requirement"],
    ["tuitionFee", "Tuition fee"],
    ["stipend", "Stipend"],
    ["applicationLink", "Application link"],
    ["otherLinks", "Other links"],
  ],
};

export const WRAP = "w-full px-4 sm:px-6 lg:px-10";
export const CARD = "rounded-2xl border border-[#e7e4f3] bg-white p-5 shadow-[0_12px_30px_-24px_rgba(40,20,90,.45)] max-[560px]:p-4";
export const INPUT = "w-full min-h-11 px-3 py-2 rounded-lg border border-[#e4e0ed] bg-white text-base text-[#28223b] placeholder:text-[#9b96a8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#6D28D9] focus-visible:outline-offset-2 sm:min-h-9 sm:py-1.5 sm:text-xs";
export const TEXTAREA = `${INPUT} resize-y`;
export const PRIMARY = "inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold cursor-pointer border-0 bg-[#6D28D9] text-white disabled:opacity-60 disabled:cursor-not-allowed";
export const SECONDARY = "inline-flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold cursor-pointer border border-[#e2deef] bg-white text-[#28223b] transition hover:bg-[#f7f4ff]";
export const ACCENT = "inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold cursor-pointer border-0 bg-[#c8ff00] text-[#14163b]";

export function blankFields(category) {
  return Object.fromEntries((FIELD_CONFIG[category] || []).map(([key]) => [
    key,
    key === "skills" || key === "otherLinks" ? [] : "",
  ]));
}

export function fieldValue(fields, key) {
  const value = fields?.[key];
  return Array.isArray(value) ? value.join(", ") : value || "";
}
