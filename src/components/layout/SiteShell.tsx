import type { ReactNode } from "react";
import { SmoothScroll } from "./SmoothScroll";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { InitialLoader, RouteSweep, ScrollProgress } from "./Chrome";
import { ContextCursor } from "@/components/ui/ContextCursor";

/** Public-site chrome: loader, smooth scroll, navigation, footer and ambient layers. */
export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <>
      <a
        href="#main"
        className="fixed top-3 left-3 z-[100] -translate-y-24 rounded-full bg-white px-5 py-3 text-sm font-medium text-ink shadow-lg transition-transform focus:translate-y-0"
      >
        Skip to content
      </a>
      <InitialLoader />
      <SmoothScroll>
        <Navbar />
        <main id="main" tabIndex={-1} className="outline-none">
          {children}
        </main>
        <Footer />
      </SmoothScroll>
      <RouteSweep />
      <ScrollProgress />
      <ContextCursor />
      <div aria-hidden className="grain" />
    </>
  );
}
