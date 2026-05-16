import React, { useState, useEffect, useCallback, useMemo } from "react";
import { cn } from "@/lib/utils";
import {
  readArrangements,
  writeArrangements,
  sortArrangements,
  filterArrangementsByStatus,
} from "@/data/arrangements";
import type {
  ArrangementItem,
  ArrangementPriority,
  ArrangementSortType,
} from "@/types/arrangement";
import { usePreferences } from "@/settings/preferences";
import Modal from "@/components/ui/modal";
import Button from "@/components/ui/button";
import Input from "@/components/ui/input";
import Card from "@/components/ui/card";
import EmptyState from "@/components/EmptyState";

function formatDateTime(timestamp: number, locale: string = "zh-CN"): string {
  const date = new Date(timestamp);
  const now = new Date();
  const isToday =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();

  const timeStr = date.toLocaleTimeString(locale, {
    hour: "2-digit",
    minute: "2-digit",
  });

  if (isToday) {
    return `今天 ${timeStr}`;
  }

  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const isTomorrow =
    date.getDate() === tomorrow.getDate() &&
    date.getMonth() === tomorrow.getMonth() &&
    date.getFullYear() === tomorrow.getFullYear();

  if (isTomorrow) {
    return `明天 ${timeStr}`;
  }

  return date.toLocaleDateString(locale, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getPriorityLabel(priority: ArrangementPriority, t: (key: string) => string): string {
  const labels: Record<ArrangementPriority, string> = {
    low: t("arrangement.priority.low"),
    medium: t("arrangement.priority.medium"),
    high: t("arrangement.priority.high"),
  };
  return labels[priority];
}

function getPriorityColor(priority: ArrangementPriority): string {
  const colors: Record<ArrangementPriority, string> = {
    low: "bg-gray-4 text-text-tertiary",
    medium: "bg-yellow-4 text-yellow-6",
    high: "bg-red-4 text-red-6",
  };
  return colors[priority];
}

function ChevronRightIcon({ className }: { className?: string }) {
  return (
    <svg className={cn("h-4 w-4", className)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 18l6-6-6-6" />
    </svg>
  );
}

function PlusIcon({ className }: { className?: string }) {
  return (
    <svg className={cn("h-5 w-5", className)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

function RefreshIcon({ className }: { className?: string }) {
  return (
    <svg className={cn("h-5 w-5", className)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M23 4v6h-6M1 20v-6h6" />
      <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
    </svg>
  );
}

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg className={cn("h-4 w-4", className)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 6L9 17l-5-5" />
    </svg>
  );
}

function MapPinIcon({ className }: { className?: string }) {
  return (
    <svg className={cn("h-4 w-4", className)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

function UsersIcon({ className }: { className?: string }) {
  return (
    <svg className={cn("h-4 w-4", className)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

function CalendarIcon({ className }: { className?: string }) {
  return (
    <svg className={cn("h-4 w-4", className)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  );
}

interface AddEventModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (event: Omit<ArrangementItem, "uid" | "createdAt" | "updatedAt">) => void;
}

function AddEventModal({ open, onClose, onSubmit }: AddEventModalProps) {
  const { t } = usePreferences();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [location, setLocation] = useState("");
  const [participants, setParticipants] = useState("");
  const [priority, setPriority] = useState<ArrangementPriority>("medium");

  const handleSubmit = () => {
    if (!title.trim()) return;

    let dateTime = Date.now();
    if (date) {
      const dateObj = new Date(date);
      if (time) {
        const [hours, minutes] = time.split(":");
        dateObj.setHours(parseInt(hours, 10), parseInt(minutes, 10));
      }
      dateTime = dateObj.getTime();
    }

    const participantList = participants
      .split(",")
      .map((p) => p.trim())
      .filter(Boolean)
      .map((name, index) => ({ id: `p-${Date.now()}-${index}`, name }));

    onSubmit({
      title: title.trim(),
      content: content.trim(),
      dateTime,
      location: location.trim(),
      participants: participantList,
      priority,
      status: "pending",
    });

    setTitle("");
    setContent("");
    setDate("");
    setTime("");
    setLocation("");
    setParticipants("");
    setPriority("medium");
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title={t("arrangement.addEvent")} className="max-h-[90vh] overflow-y-auto">
      <div className="space-y-4">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-text">
            {t("arrangement.eventTitle")} *
          </label>
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={t("arrangement.eventTitlePlaceholder")}
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-text">
            {t("arrangement.eventContent")}
          </label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={t("arrangement.eventContentPlaceholder")}
            rows={3}
            className={cn(
              "w-full rounded-[12px] px-3 py-2.5 text-sm text-text",
              "bg-white/80 backdrop-blur-sm",
              "border border-transparent",
              "placeholder:text-input-placeholder",
              "transition-all duration-[160ms] ease-out",
              "focus:outline-none focus-visible:outline-none",
              "focus:shadow-[0_0_0_1px_rgba(9,184,62,0.2),0_0_12px_rgba(9,184,62,0.15)]",
              "resize-none"
            )}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-text">
              {t("arrangement.eventDate")}
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className={cn(
                "w-full rounded-[12px] px-3 py-2.5 text-sm text-text",
                "bg-white/80 backdrop-blur-sm",
                "border border-transparent",
                "transition-all duration-[160ms] ease-out",
                "focus:outline-none focus-visible:outline-none",
                "focus:shadow-[0_0_0_1px_rgba(9,184,62,0.2),0_0_12px_rgba(9,184,62,0.15)]"
              )}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-text">
              {t("arrangement.eventTime")}
            </label>
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className={cn(
                "w-full rounded-[12px] px-3 py-2.5 text-sm text-text",
                "bg-white/80 backdrop-blur-sm",
                "border border-transparent",
                "transition-all duration-[160ms] ease-out",
                "focus:outline-none focus-visible:outline-none",
                "focus:shadow-[0_0_0_1px_rgba(9,184,62,0.2),0_0_12px_rgba(9,184,62,0.15)]"
              )}
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-text">
            {t("arrangement.eventLocation")}
          </label>
          <Input
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder={t("arrangement.eventLocationPlaceholder")}
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-text">
            {t("arrangement.eventParticipants")}
          </label>
          <Input
            value={participants}
            onChange={(e) => setParticipants(e.target.value)}
            placeholder={t("arrangement.eventParticipantsPlaceholder")}
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-text">
            {t("arrangement.eventPriority")}
          </label>
          <div className="flex gap-2">
            {(["low", "medium", "high"] as ArrangementPriority[]).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPriority(p)}
                className={cn(
                  "flex-1 rounded-[10px] border px-3 py-2 text-sm font-medium transition",
                  priority === p
                    ? p === "high"
                      ? "border-red-5 bg-red-4 text-red-6"
                      : p === "medium"
                      ? "border-yellow-5 bg-yellow-4 text-yellow-6"
                      : "border-gray-5 bg-gray-4 text-text"
                    : "border-border bg-surface text-text-muted hover:bg-surface-2"
                )}
              >
                {getPriorityLabel(p, t)}
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <Button variant="secondary" onClick={onClose} className="flex-1">
            {t("arrangement.cancel")}
          </Button>
          <Button variant="primary" onClick={handleSubmit} className="flex-1">
            {t("arrangement.submit")}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

interface ArrangementEventItemProps {
  item: ArrangementItem;
  onToggleComplete: (uid: string) => void;
  onDelete: (uid: string) => void;
  locale: string;
}

function ArrangementEventItem({ item, onToggleComplete, onDelete, locale }: ArrangementEventItemProps) {
  const { t } = usePreferences();
  const [expanded, setExpanded] = useState(false);
  const isCompleted = item.status === "completed";

  return (
    <Card
      className={cn(
        "mb-3 overflow-hidden transition-all duration-300",
        isCompleted && "opacity-60"
      )}
    >
      <div
        className={cn(
          "flex cursor-pointer items-start gap-3 p-4",
          !isCompleted && "active:bg-surface-2"
        )}
        onClick={() => setExpanded(!expanded)}
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleComplete(item.uid);
          }}
          className={cn(
            "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-all",
            isCompleted
              ? "border-primary bg-primary text-on-primary"
              : "border-border hover:border-primary"
          )}
        >
          {isCompleted && <CheckIcon className="text-on-primary" />}
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3
              className={cn(
                "text-[15px] font-medium leading-5",
                isCompleted ? "text-text-muted line-through" : "text-text"
              )}
            >
              {item.title}
            </h3>
            <div className="flex items-center gap-2 shrink-0">
              <span
                className={cn(
                  "rounded-full px-2 py-0.5 text-xs font-medium",
                  getPriorityColor(item.priority)
                )}
              >
                {getPriorityLabel(item.priority, t)}
              </span>
              <ChevronRightIcon
                className={cn(
                  "h-4 w-4 text-text-tertiary transition-transform duration-200",
                  expanded && "rotate-90"
                )}
              />
            </div>
          </div>

          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-text-muted">
            <span className="flex items-center gap-1">
              <CalendarIcon className="h-3.5 w-3.5" />
              {formatDateTime(item.dateTime ?? Date.now(), locale)}
            </span>
            {item.location && (
              <span className="flex items-center gap-1">
                <MapPinIcon className="h-3.5 w-3.5" />
                {item.location}
              </span>
            )}
            {item.participants.length > 0 && (
              <span className="flex items-center gap-1">
                <UsersIcon className="h-3.5 w-3.5" />
                {item.participants.length}
              </span>
            )}
          </div>
        </div>
      </div>

      <div
        className={cn(
          "overflow-hidden transition-all duration-300 ease-in-out",
          expanded ? "max-h-[500px] opacity-100" : "max-h-0 opacity-0"
        )}
      >
        <div className="border-t border-border-light px-4 py-3">
          {item.content && (
            <p className="mb-3 text-sm leading-relaxed text-text">{item.content}</p>
          )}

          {item.location && (
            <div className="mb-2 flex items-center gap-2 text-sm text-text">
              <MapPinIcon className="h-4 w-4" />
              <span>{item.location}</span>
            </div>
          )}

          {item.participants.length > 0 && (
            <div className="mb-2 flex items-start gap-2 text-sm text-text">
              <UsersIcon className="mt-0.5 h-4 w-4 shrink-0" />
              <div className="flex flex-wrap gap-1">
                {item.participants.map((p) => (
                  <span
                    key={p.id}
                    className="rounded-full bg-surface px-2 py-0.5 text-xs text-text"
                  >
                    {p.name}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="mt-3 flex gap-2">
            <Button
              variant="ghost"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(item.uid);
              }}
              className="text-red-5 hover:bg-red-4 hover:text-red-6"
            >
              {t("arrangement.delete")}
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}

export default function ArrangementPage() {
  const { t, resolvedLocale } = usePreferences();
  const [arrangements, setArrangements] = useState<ArrangementItem[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [sortType, setSortType] = useState<ArrangementSortType>("date");
  const [statusFilter, setStatusFilter] = useState<"all" | "pending" | "completed">("all");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const pageSize = 10;

  const loadArrangements = useCallback(() => {
    const data = readArrangements();
    setArrangements(data);
  }, []);

  useEffect(() => {
    loadArrangements();
  }, [loadArrangements]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await new Promise((resolve) => setTimeout(resolve, 500));
    loadArrangements();
    setRefreshing(false);
    setPage(1);
  }, [loadArrangements]);

  const handleLoadMore = useCallback(async () => {
    setLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 300));
    setPage((p) => p + 1);
    setLoading(false);
  }, []);

  const filteredArrangements = useMemo(() => {
    return filterArrangementsByStatus(arrangements, statusFilter);
  }, [arrangements, statusFilter]);

  const sortedArrangements = useMemo(() => {
    return sortArrangements(filteredArrangements, sortType);
  }, [filteredArrangements, sortType]);

  const displayedArrangements = useMemo(() => {
    return sortedArrangements.slice(0, page * pageSize);
  }, [sortedArrangements, page]);

  const hasMore = displayedArrangements.length < sortedArrangements.length;

  const handleAddEvent = (event: Omit<ArrangementItem, "uid" | "createdAt" | "updatedAt">) => {
    const newItem: ArrangementItem = {
      ...event,
      uid: `arr-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    const updated = [newItem, ...arrangements];
    setArrangements(updated);
    writeArrangements(updated);
  };

  const handleToggleComplete = (uid: string) => {
    const updated = arrangements.map((item) => {
      if (item.uid === uid) {
        const newStatus = item.status === "completed" ? "pending" : "completed";
        return {
          ...item,
          status: newStatus,
          completedAt: newStatus === "completed" ? Date.now() : undefined,
          updatedAt: Date.now(),
        };
      }
      return item;
    });
    setArrangements(updated as ArrangementItem[]);
    writeArrangements(updated as ArrangementItem[]);
  };

  const handleDelete = (uid: string) => {
    const updated = arrangements.filter((item) => item.uid !== uid);
    setArrangements(updated);
    writeArrangements(updated);
  };

  return (
    <div className="flex h-full flex-col bg-bg">
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-border-light bg-bg px-4">
        <button
          type="button"
          onClick={handleRefresh}
          className="flex h-9 w-9 items-center justify-center rounded-full text-text-muted transition hover:bg-surface-2 active:scale-[0.96]"
          aria-label={t("arrangement.refresh")}
        >
          <RefreshIcon className={cn("h-5 w-5", refreshing && "animate-spin")} />
        </button>
        <h1 className="text-[17px] font-semibold text-text">{t("arrangement.title")}</h1>
        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-on-primary transition hover:bg-primary-hover active:scale-[0.96]"
          aria-label={t("arrangement.addEvent")}
        >
          <PlusIcon />
        </button>
      </header>

      <div className="flex shrink-0 items-center justify-between border-b border-border-light bg-bg px-4 py-2">
        <div className="flex gap-1">
          {(["all", "pending", "completed"] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => {
                setStatusFilter(status);
                setPage(1);
              }}
              className={cn(
                "rounded-full px-3 py-1 text-xs font-medium transition",
                statusFilter === status
                  ? "bg-primary text-on-primary"
                  : "bg-surface text-text-muted hover:bg-surface-2"
              )}
            >
              {status === "all"
                ? t("arrangement.filterAll")
                : status === "pending"
                ? t("arrangement.filterPending")
                : t("arrangement.filterCompleted")}
            </button>
          ))}
        </div>

        <select
          value={sortType}
          onChange={(e) => {
            setSortType(e.target.value as ArrangementSortType);
            setPage(1);
          }}
          className={cn(
            "rounded-[8px] border border-border bg-surface px-2 py-1 text-xs text-text",
            "focus:outline-none focus-visible:shadow-[0_0_0_1px_rgba(9,184,62,0.2)]"
          )}
        >
          <option value="date">{t("arrangement.sortByDate")}</option>
          <option value="priority">{t("arrangement.sortByPriority")}</option>
        </select>
      </div>

      <div
        className="min-h-0 flex-1 overflow-y-auto px-4 pb-4 pt-3"
        onScroll={(e) => {
          const target = e.target as HTMLElement;
          const isAtBottom = target.scrollHeight - target.scrollTop - target.clientHeight < 50;
          if (isAtBottom && hasMore && !loading) {
            handleLoadMore();
          }
        }}
      >
        {refreshing && (
          <div className="mb-3 flex items-center justify-center py-2">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          </div>
        )}

        {displayedArrangements.length === 0 ? (
          <EmptyState
            icon={<CalendarIcon className="h-8 w-8" />}
            title={t("arrangement.emptyTitle")}
            description={t("arrangement.emptyDesc")}
            action={
              <Button variant="primary" onClick={() => setShowAddModal(true)}>
                {t("arrangement.addEvent")}
              </Button>
            }
          />
        ) : (
          <div className="animate-fade-in">
            {displayedArrangements.map((item) => (
              <ArrangementEventItem
                key={item.uid}
                item={item}
                onToggleComplete={handleToggleComplete}
                onDelete={handleDelete}
                locale={resolvedLocale}
              />
            ))}
          </div>
        )}

        {loading && (
          <div className="flex items-center justify-center py-4">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          </div>
        )}

        {!hasMore && displayedArrangements.length > 0 && (
          <p className="py-4 text-center text-xs text-text-muted">
            {t("arrangement.noMore")}
          </p>
        )}
      </div>

      <AddEventModal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSubmit={handleAddEvent}
      />
    </div>
  );
}
