export type EnquiryStatus =
  | "new"
  | "contacted"
  | "follow-up"
  | "converted"
  | "archived";

export type LearnerAgeGroup = "Child" | "Teen" | "Adult";

export type LearningMode =
  | "Small Collaborative Cohort"
  | "Private 1-on-1 Mentorship";

export type Enquiry = {
  id: string;
  fullName: string;
  email: string;
  whatsappPhone: string;
  ageGroup: LearnerAgeGroup;
  programInterest: string;
  learningMode: LearningMode;
  goals: string;
  submittedAt: string;
  status: EnquiryStatus;
  followUpAt: string | null;
  adminNotes: string;
};

export const enquiryStatuses: EnquiryStatus[] = [
  "new",
  "contacted",
  "follow-up",
  "converted",
  "archived",
];

export const programInterests = [
  "Technology, Coding & Digital Skills",
  "Language & Literacy",
  "Islamic Learning",
  "Christian Learning",
  "STEM & Logical Reasoning",
] as const;

export const learnerAgeGroups: LearnerAgeGroup[] = ["Child", "Teen", "Adult"];

export const learningModes: LearningMode[] = [
  "Small Collaborative Cohort",
  "Private 1-on-1 Mentorship",
];

export function formatEnquiryStatus(status: EnquiryStatus) {
  return status === "follow-up"
    ? "Follow-Up"
    : status.charAt(0).toUpperCase() + status.slice(1);
}
