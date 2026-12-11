"use client";

import { useEffect, useState } from "react";
import { ArrowUp, MessageCircle } from "lucide-react";
import { useSiteContent } from "@/components/providers/SiteContentProvider";
import { hasRealValue } from "@/site.config";

export function FloatingActions() {
  const { content } = useSiteContent();
  const site = content.site;
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 500);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const whatsappHref =
    site.features.whatsappFloat && hasRealValue(site.social.whatsapp)
      ? site.social.whatsapp
      : null;

  return (
    <div className="fixed bottom-5 right-4 z-30 flex flex-col items-center gap-2 sm:bottom-6 sm:right-6">
      {whatsappHref ? (
        <a
          href={whatsappHref}
          target="_blank"
          rel="noreferrer noopener"
          aria-label="Chat on WhatsApp"
          className="flex size-12 items-center justify-center rounded-full bg-grow text-white shadow-lift transition hover:bg-grow-hover"
        >
          <MessageCircle className="size-5" aria-hidden />
        </a>
      ) : null}
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        aria-label="Back to top"
        className={`flex size-11 items-center justify-center rounded-full border border-line bg-card text-heading shadow-card transition hover:bg-alt ${
          visible ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <ArrowUp className="size-5" aria-hidden />
      </button>
    </div>
  );
}
