"use client";

import { useCallback, useEffect, useRef, useState } from "react";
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

export function useAnalyze() {
  const [state, setState] = useState<UseAnalyzeState>({
    loading: false,
    result: null,
    error: null,
  });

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
      if (inFlightRef.current) {
        return null;
      }

      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;
      inFlightRef.current = true;

      setState({
        loading: true,
        result: null,
        error: null,
      });

      const payload: AnalyzeRequest = {
        text: input.text,
        images: input.images,
        safePause: input.safePause,
      };

      try {
        const response = await fetch("/api/analyze", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
          signal: controller.signal,
        });

        const data: unknown = await response.json().catch(() => null);

        if (!response.ok) {
          const apiErr = data as ApiError | null;
          const message =
            apiErr?.error?.message ??
            "We could not complete the check right now. Please try again.";
          setState({
            loading: false,
            result: null,
            error: message,
          });
          return null;
        }

        const analysisResult = data as AnalysisResult;
        setState({
          loading: false,
          result: analysisResult,
          error: null,
        });
        return analysisResult;
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return null;
        }
        setState({
          loading: false,
          result: null,
          error:
            "Connection issue while checking. If someone is pressuring you, hang up and call 1930.",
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
    analyze,
    clearResult,
    clearError,
  };
}
