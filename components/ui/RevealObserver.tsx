"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export function RevealObserver() {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.documentElement;
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const candidates = () =>
      Array.from(
        document.querySelectorAll<HTMLElement>(
          "[data-reveal]:not(.is-revealed)",
        ),
      );

    if (reduceMotion || !("IntersectionObserver" in window)) {
      candidates().forEach((node) => node.classList.add("is-revealed"));
      root.classList.add("reveal-ready");
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-revealed");
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.08 },
    );

    const revealIfInView = (node: HTMLElement) => {
      if (node.getBoundingClientRect().top < window.innerHeight * 0.92) {
        node.classList.add("is-revealed");
      } else {
        observer.observe(node);
      }
    };

    root.classList.add("reveal-ready");
    candidates().forEach(revealIfInView);

    const mutation = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        mutation.addedNodes.forEach((added) => {
          if (!(added instanceof HTMLElement)) return;
          if (added.matches("[data-reveal]:not(.is-revealed)")) {
            revealIfInView(added);
          }
          added
            .querySelectorAll<HTMLElement>(
              "[data-reveal]:not(.is-revealed)",
            )
            .forEach((node) => observer.observe(node));
        });
      }
    });

    mutation.observe(document.body, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      mutation.disconnect();
    };
  }, [pathname]);

  return null;
}
