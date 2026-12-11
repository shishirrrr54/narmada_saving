import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function EmptyState({
  icon,
  title,
  text,
  action,
  className,
  tone = "default",
}: {
  icon?: ReactNode;
  title: string;
  text?: string;
  action?: ReactNode;
  className?: string;
  tone?: "default" | "brand";
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-card border border-dashed px-6 py-12 text-center",
        tone === "brand"
          ? "border-brand/25 bg-brand-tint/50"
          : "border-line bg-alt/60",
        className,
      )}
    >
      {icon ? (
        <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-card text-brand-ink shadow-card">
          {icon}
        </div>
      ) : null}
      <h3 className="text-lg font-semibold">{title}</h3>
      {text ? <p className="mt-2 max-w-md text-sm leading-6 text-body">{text}</p> : null}
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}
