export type ArrangementPriority = "low" | "medium" | "high";

export type ArrangementStatus = "pending" | "completed";

export type ArrangementParticipant = {
  id: string;
  name: string;
};

export type ArrangementItem = {
  uid: string;
  title: string;
  content: string;
  dateTime: number | null;
  location: string;
  participants: ArrangementParticipant[];
  priority: ArrangementPriority;
  status: ArrangementStatus;
  createdAt: number;
  updatedAt: number;
  completedAt?: number;
  relatedConversationContexts?: string[];
};

export type ArrangementSortType = "date" | "priority";
