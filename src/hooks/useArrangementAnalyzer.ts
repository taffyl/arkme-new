import { useState, useCallback } from "react";
import { agentApi, AgentArrangementData } from "@/api/agent";

export interface ArrangementNotification {
  id: string;
  type: "success" | "info" | "warning" | "error";
  title: string;
  message: string;
  timestamp: number;
}

export function useArrangementAnalyzer() {
  const [notifications, setNotifications] = useState<ArrangementNotification[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const addNotification = useCallback(
    (notification: Omit<ArrangementNotification, "id" | "timestamp">) => {
      const newNotification: ArrangementNotification = {
        ...notification,
        id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        timestamp: Date.now(),
      };
      setNotifications((prev) => [...prev, newNotification]);

      // 4秒后自动移除通知
      setTimeout(() => {
        setNotifications((prev) =>
          prev.filter((n) => n.id !== newNotification.id)
        );
      }, 4000);

      return newNotification.id;
    },
    []
  );

  const removeNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const parseTimeString = useCallback((timeStr: string): number | null => {
    try {
      // 尝试解析 "YYYY-MM-DD HH:MM:SS" 格式
      const date = new Date(timeStr);
      if (!isNaN(date.getTime())) {
        return date.getTime();
      }
    } catch {
      // 解析失败返回null
    }
    return null;
  }, []);

  const convertPriority = useCallback((priorityNum: number): "low" | "medium" | "high" => {
    if (priorityNum <= 1) return "low";
    if (priorityNum >= 3) return "high";
    return "medium";
  }, []);

  const analyzeAndCreateArrangement = useCallback(
    async (
      message: string,
      sourceType: "self" | "test"
    ): Promise<AgentArrangementData | null> => {
      if (!message.trim()) {
        return null;
      }

      setIsAnalyzing(true);

      try {
        const response = await agentApi.analyzeMessage({
          message: message.trim(),
          source_type: sourceType,
        });

        if (!response.success) {
          addNotification({
            type: "error",
            title: "分析失败",
            message: response.error || "未知错误",
          });
          return null;
        }

        if (response.is_arrangement && response.arrangement_data) {
          addNotification({
            type: "success",
            title: "发现新安排",
            message: `"${response.arrangement_data.name}" 已自动添加`,
          });
          return response.arrangement_data;
        }

        return null;
      } catch (error) {
        console.error("[Arrangement Analyzer] Error:", error);
        addNotification({
          type: "warning",
          title: "分析失败",
          message: error instanceof Error ? error.message : "无法分析消息",
        });
        return null;
      } finally {
        setIsAnalyzing(false);
      }
    },
    [addNotification]
  );

  return {
    notifications,
    isAnalyzing,
    analyzeAndCreateArrangement,
    parseTimeString,
    convertPriority,
    addNotification,
    removeNotification,
  };
}
