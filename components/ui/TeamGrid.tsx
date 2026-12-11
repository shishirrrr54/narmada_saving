"use client";

import Image from "next/image";
import { useLanguage } from "@/components/providers/LanguageProvider";
import type { TeamMember } from "@/lib/data";
import { cn } from "@/lib/utils";

export function TeamGrid({
  members,
  columns = 4,
}: {
  members: TeamMember[];
  columns?: 3 | 4;
}) {
  const { lang } = useLanguage();

  return (
    <div>
      <ul
        className={cn(
          "grid gap-5 sm:grid-cols-2",
          columns === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3",
        )}
      >
        {members.map((member, index) => (
          <li
            key={`${member.name.en}-${index}`}
            className="card group overflow-hidden"
            data-reveal
            data-reveal-delay={String((index % 3) + 1)}
          >
            <div className="relative aspect-[4/3] overflow-hidden bg-brand-tint">
              <Image
                src={member.image}
                alt={member.name[lang]}
                fill
                sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                className="transition-transform duration-500 group-hover:scale-[1.03]"
              />
            </div>
            <div className="p-5">
              <h3 className="text-base font-semibold leading-snug">
                {member.name[lang]}
              </h3>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-body">
                {member.position[lang]}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
