import type { ArrangementItem, ArrangementSortType } from "@/types/arrangement";

const arrangementsStorageKey = "arkme-demo.arrangements";

export function readArrangements(): ArrangementItem[] {
  if (typeof window === "undefined") return [];

  try {
    const value = window.localStorage.getItem(arrangementsStorageKey);
    return value ? JSON.parse(value) : [];
  } catch {
    return [];
  }
}

export function writeArrangements(arrangements: ArrangementItem[]) {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(arrangementsStorageKey, JSON.stringify(arrangements));
  } catch {
    // Keep the in-memory data usable if localStorage is unavailable.
  }
}

export function sortArrangements(
  arrangements: ArrangementItem[],
  sortType: ArrangementSortType
): ArrangementItem[] {
  return [...arrangements].sort((a, b) => {
    if (sortType === "date") {
      return (a.dateTime ?? 0) - (b.dateTime ?? 0);
    } else {
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    }
  });
}

export function filterArrangementsByStatus(
  arrangements: ArrangementItem[],
  status: "pending" | "completed" | "all"
): ArrangementItem[] {
  if (status === "all") return arrangements;
  return arrangements.filter((item) => item.status === status);
}
