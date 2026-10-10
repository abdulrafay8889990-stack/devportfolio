"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { SiteContent } from "@/lib/schema";

const Ctx = createContext<SiteContent | null>(null);

/** Site content loaded on the server (data/*.json) and shared with client components. */
export function ContentProvider({ value, children }: { value: SiteContent; children: ReactNode }) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useContent() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useContent must be used inside <ContentProvider>");
  return c;
}
