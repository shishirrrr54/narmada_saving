"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { SiteContent } from "@/lib/site-content";

type SiteContentContextValue = {
  content: SiteContent;
  status: "loading" | "ready" | "error";
  setContent: (content: SiteContent) => void;
};

const SiteContentContext = createContext<SiteContentContextValue | null>(null);

function isSiteContent(value: unknown): value is SiteContent {
  return (
    typeof value === "object" &&
    value !== null &&
    "site" in value &&
    "schemes" in value &&
    Array.isArray(value.schemes) &&
    "gallery" in value &&
    Array.isArray(value.gallery) &&
    "rates" in value
  );
}

export function SiteContentProvider({
  initialContent,
  children,
}: {
  initialContent: SiteContent;
  children: ReactNode;
}) {
  const [content, setContentState] = useState(initialContent);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("ready");

  const setContent = useCallback((next: SiteContent) => {
    setContentState(next);
    setStatus("ready");
  }, []);

  useEffect(() => {
    const updateFromEvent = (event: Event) => {
      const next = (event as CustomEvent<unknown>).detail;
      if (isSiteContent(next)) setContent(next);
    };

    window.addEventListener("site-content-updated", updateFromEvent);
    return () => {
      window.removeEventListener("site-content-updated", updateFromEvent);
    };
  }, [setContent]);

  const value = useMemo(
    () => ({ content, status, setContent }),
    [content, status, setContent],
  );

  return (
    <SiteContentContext.Provider value={value}>
      {children}
    </SiteContentContext.Provider>
  );
}

export function useSiteContent() {
  const context = useContext(SiteContentContext);
  if (!context) {
    throw new Error("useSiteContent must be used inside SiteContentProvider");
  }
  return context;
}
