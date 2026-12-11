import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  action,
  className,
  light = false,
  reveal = false,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  action?: ReactNode;
  className?: string;
  light?: boolean;
  reveal?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4 md:flex-row md:items-end md:justify-between",
        align === "center" && "md:flex-col md:items-center md:text-center",
        className,
      )}
      data-reveal={reveal ? "" : undefined}
    >
      <div className={cn("max-w-2xl", align === "center" && "mx-auto")}>
        {eyebrow ? (
          <p
            className={cn(
              "eyebrow gap-2",
              light && "text-gold",
              align === "center" && "justify-center",
            )}
          >
            <span
              className={cn(
                "inline-block h-px w-6",
                light ? "bg-gold" : "bg-brand/50",
              )}
              aria-hidden
            />
            {eyebrow}
          </p>
        ) : null}
        <h2
          className={cn(
            "text-balance text-[2.35rem] font-bold leading-[1.08] tracking-[-0.02em] sm:text-[3rem]",
            eyebrow && "mt-3",
            light ? "text-white" : "text-heading",
          )}
        >
          {title}
        </h2>
        {description ? (
          <p
            className={cn(
              "mt-4 text-[15px] leading-7 text-body sm:text-base",
              light && "text-white/75",
            )}
          >
            {description}
          </p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
