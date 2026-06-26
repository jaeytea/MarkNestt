export type ResourceStatus = "pending" | "completed" | "snoozed";

export interface Resource {
  id: string;
  url: string;
  title: string;
  context: string;
  category: string;
  status: ResourceStatus;
  createdAt: string;
  updatedAt: string;
  reminderAt: string | null;
}

export interface CreateResourceInput {
  url: string;
  title: string;
  context: string;
  category: string;
  reminderAt: string;
}
