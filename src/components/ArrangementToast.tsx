import React from "react";
import { cn } from "@/lib/utils";

export interface ArrangementNotification {
  id: string;
  type: "success" | "info" | "warning";
  title: string;
  message: string;
  timestamp: number;
}

interface ArrangementToastProps {
  notifications: ArrangementNotification[];
  onDismiss: (id: string) => void;
}

export function ArrangementToast({ notifications, onDismiss }: ArrangementToastProps) {
  if (notifications.length === 0) return null;

  return (
    <div className="fixed bottom-20 right-4 z-50 flex flex-col gap-2">
      {notifications.map((notification) => (
        <div
          key={notification.id}
          className={cn(
            "flex min-w-[280px] max-w-sm items-start gap-3 rounded-lg border p-4 shadow-lg transition-all",
            "animate-in slide-in-from-right fade-in duration-300",
            notification.type === "success" && "border-green-200 bg-green-50",
            notification.type === "info" && "border-blue-200 bg-blue-50",
            notification.type === "warning" && "border-yellow-200 bg-yellow-50"
          )}
        >
          <div className="shrink-0">
            {notification.type === "success" && (
              <svg
                className="h-5 w-5 text-green-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            )}
            {notification.type === "info" && (
              <svg
                className="h-5 w-5 text-blue-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            )}
            {notification.type === "warning" && (
              <svg
                className="h-5 w-5 text-yellow-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900">{notification.title}</p>
            <p className="mt-1 text-xs text-gray-500">{notification.message}</p>
          </div>
          <button
            type="button"
            onClick={() => onDismiss(notification.id)}
            className="shrink-0 rounded-full p-1 text-gray-400 hover:bg-gray-200 hover:text-gray-600 transition-colors"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      ))}
    </div>
  );
}
