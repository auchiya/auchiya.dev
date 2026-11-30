"use client";

import { useEffect, useRef, useState } from "react";

/**
 * A drop-in Back to Top control. It observes the document scroller itself, so
 * host pages need no wrapper element, sentinel, or scroll listener.
 *
 * Visibility is driven by `@container scroll-state(scrollable: top)` in CSS.
 * Browsers without container scroll-state queries fall back to a sentinel and
 * IntersectionObserver, both rendered by this component.
 */
export function BackToTop() {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const sentinelRef = useRef<HTMLSpanElement>(null);
  const [fallbackReady, setFallbackReady] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    if (typeof CSS !== "undefined" && CSS.supports("container-type", "scroll-state")) {
      return;
    }

    const sentinel = sentinelRef.current;
    if (!sentinel) {
      return;
    }

    const observer = new IntersectionObserver(([entry]) => {
      setScrolled(!entry.isIntersecting);
      setFallbackReady(true);
    });

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const button = buttonRef.current;
    if (!button) {
      return;
    }

    // The control hides once the page is back at the top. If that happens
    // while it holds focus (e.g. Home / Page Up), move focus to the content
    // instead of letting it fall back to <body>.
    const onFocusOut = () => {
      requestAnimationFrame(() => {
        if (window.scrollY > 0) {
          return;
        }

        const target = document.querySelector<HTMLElement>("main") ?? document.body;
        if (target !== document.body && !target.hasAttribute("tabindex")) {
          target.setAttribute("tabindex", "-1");
        }
        target.focus({ preventScroll: true });
      });
    };

    button.addEventListener("focusout", onFocusOut);
    return () => button.removeEventListener("focusout", onFocusOut);
  }, []);

  return (
    <>
      <span ref={sentinelRef} className="back-to-top-sentinel" aria-hidden="true" />
      <button
        ref={buttonRef}
        type="button"
        aria-label="Back to top"
        title="Back to top"
        data-scroll-state={fallbackReady ? "ready" : undefined}
        data-visible={scrolled ? "true" : "false"}
        onClick={() => {
          const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
        }}
        className="back-to-top"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 19V5M5 12l7-7 7 7" />
        </svg>
      </button>
    </>
  );
}
