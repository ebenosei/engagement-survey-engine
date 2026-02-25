import { useState, useEffect, useCallback } from "react";
import { getDashboard, getSurveyStatus } from "@/api/client";
import { usePolling } from "./usePolling";
import type { DashboardData, ProcessingStatus } from "@/types";

export function useDashboard(surveyId: number) {
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const statusFetcher = useCallback(
    () => getSurveyStatus(surveyId),
    [surveyId]
  );

  const { data: status } = usePolling<ProcessingStatus>(
    statusFetcher,
    3000,
    processing
  );

  useEffect(() => {
    if (status?.status === "complete") {
      setProcessing(false);
      getDashboard(surveyId)
        .then((data) => {
          setDashboard(data);
          setLoading(false);
        })
        .catch((e) => {
          setError(e instanceof Error ? e.message : "Failed to load dashboard");
          setLoading(false);
        });
    } else if (status?.status === "failed") {
      setProcessing(false);
      setError("Processing failed. Please re-upload the survey.");
      setLoading(false);
    }
  }, [status, surveyId]);

  useEffect(() => {
    getDashboard(surveyId)
      .then((data) => {
        setDashboard(data);
        setLoading(false);
      })
      .catch((e) => {
        const msg = e instanceof Error ? e.message : "";
        if (msg.includes("not yet complete") || msg.includes("Processing")) {
          setProcessing(true);
        } else {
          setError(msg || "Failed to load dashboard");
          setLoading(false);
        }
      });
  }, [surveyId]);

  return { dashboard, loading, processing, error };
}
