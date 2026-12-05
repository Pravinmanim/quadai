"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import type {
  AnalysisResult,
  AnalyzeRequest,
  ApiError,
  ImageInput,
  SafePauseAnswers,
} from "@/lib/types";

interface UseAnalyzeState {
  loading: boolean;
  result: AnalysisResult | null;
  error: string | null;
}

function subscribeOnlineStatus(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
}

function getOfflineSnapshot(): boolean {
  return typeof navigator !== "undefined" && navigator.onLine === false;
}

function isAnalysisResult(data: unknown): data is AnalysisResult {
  if (!data || typeof data !== "object") return false;
  const obj = data as Partial<AnalysisResult>;
  return (
    typeof obj.riskLevel === "string" &&
    typeof obj.summary === "string" &&
    Array.isArray(obj.actionPlan) &&
    Array.isArray(obj.signals)
  );
}

export function useAnalyze() {
  const [state, setState] = useState<UseAnalyzeState>({
    loading: false,
    result: null,
    error: null,
  });

  const isOffline = useSyncExternalStore(
    subscribeOnlineStatus,
    getOfflineSnapshot,
    () => false
  );

  const inFlightRef = useRef(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const analyze = useCallback(
    async (input: {
      text: string;
      images: ImageInput[];
      safePause: SafePauseAnswers;
    }): Promise<AnalysisResult | null> => {
      if (inFlightRef.current) return null;

      if (typeof navigator !== "undefined" && navigator.onLine === false) {
        setState({
          loading: false,
          result: null,
          error:
            "You seem to be offline. Reconnect to check your message, or call 1930 if someone is pressuring you right now.",
        });
        return null;
      }

      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;
      inFlightRef.current = true;

      setState({ loading: true, result: null, error: null });

      const payload: AnalyzeRequest = {
        text: input.text,
        images: input.images,
        safePause: input.safePause,
      };

      try {
        const response = await fetch("/api/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
          signal: controller.signal,
        });

        const rawText = await response.text();
        let data: unknown = null;
        try {
          data = rawText ? JSON.parse(rawText) : null;
        } catch {
          data = null;
        }

        if (!response.ok) {
          const apiErr = data as ApiError | null;
          setState({
            loading: false,
            result: null,
            error:
              apiErr?.error?.message ??
              "The safety check service returned an unexpected response. Please try again.",
          });
          return null;
        }

        if (!isAnalysisResult(data)) {
          setState({
            loading: false,
            result: null,
            error:
              "We received an unreadable response from the server. Please try again.",
          });
          return null;
        }

        setState({ loading: false, result: data, error: null });
        return data;
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return null;
        }
        setState({
          loading: false,
          result: null,
          error:
            typeof navigator !== "undefined" && navigator.onLine === false
              ? "You seem to be offline. Reconnect to check your message, or call 1930 if you need urgent help."
              : "Connection issue while checking. If someone is pressuring you, hang up and call 1930.",
        });
        return null;
      } finally {
        inFlightRef.current = false;
      }
    },
    []
  );

  const clearResult = useCallback(() => {
    setState({ loading: false, result: null, error: null });
  }, []);

  const clearError = useCallback(() => {
    setState((prev) => ({ ...prev, error: null }));
  }, []);

  return {
    loading: state.loading,
    result: state.result,
    error: state.error,
    isOffline,
    analyze,
    clearResult,
    clearError,
  };
}
