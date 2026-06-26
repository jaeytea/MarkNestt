// ─────────────────────────────────────────────
// Resource Status
// ─────────────────────────────────────────────

export type ResourceStatus = "pending" | "snoozed" | "completed";

// ─────────────────────────────────────────────
// Default Categories
// ─────────────────────────────────────────────

export const DEFAULT_CATEGORIES = [
  "Learning",
  "Job Search",
  "Interview Prep",
  "Side Projects",
  "Work",
  "Research",
  "Random Rabbit Hole",
] as const;

export type DefaultCategory = (typeof DEFAULT_CATEGORIES)[number];

// ─────────────────────────────────────────────
// Completion Reflection Options
// ─────────────────────────────────────────────

export type CompletionOutcome =
  | "learned_something"
  | "already_knew"
  | "not_useful"
  | "need_to_revisit";

export const COMPLETION_OUTCOMES: { value: CompletionOutcome; label: string }[] = [
  { value: "learned_something", label: "Learned something useful" },
  { value: "already_knew", label: "Already knew this" },
  { value: "not_useful", label: "Not useful" },
  { value: "need_to_revisit", label: "Need to revisit" },
];

// ─────────────────────────────────────────────
// Resource - Core Domain Model
// ─────────────────────────────────────────────

export interface Resource {
  id: string;
  url: string;
  title: string;
  favicon: string | null;
  context: string;           // WHY the user saved this — required
  category: string;
  status: ResourceStatus;
  createdAt: string;         // ISO string
  reminderAt: string | null; // ISO string
  completedAt: string | null;
  completionOutcome: CompletionOutcome | null;
  completionNote: string | null;
}

// ─────────────────────────────────────────────
// API Request / Response Types
// ─────────────────────────────────────────────

export interface CreateResourceBody {
  url: string;
  title: string;
  favicon?: string;
  context: string;           // required
  category: string;
  reminderAt?: string;       // ISO string
}

export interface UpdateResourceBody {
  url?: string;
  title?: string;
  favicon?: string;
  context?: string;
  category?: string;
  reminderAt?: string | null;
  status?: ResourceStatus;
}

export interface SnoozeResourceBody {
  snoozeUntil: string;       // ISO string — computed by client
}

export interface CompleteResourceBody {
  outcome: CompletionOutcome;
  note?: string;
}

// ─────────────────────────────────────────────
// API Response Envelope
// ─────────────────────────────────────────────

export interface ApiSuccess<T> {
  success: true;
  data: T;
}

export interface ApiError {
  success: false;
  error: string;
  details?: unknown;
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;

// ─────────────────────────────────────────────
// Query Params for GET /resources
// ─────────────────────────────────────────────

export type SortField = "createdAt" | "reminderAt" | "category";
export type SortOrder = "asc" | "desc";

export interface ResourceFilters {
  status?: ResourceStatus;
  category?: string;
  search?: string;
  sortBy?: SortField;
  sortOrder?: SortOrder;
}
