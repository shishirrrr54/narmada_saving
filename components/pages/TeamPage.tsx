"use client";

import Link from "next/link";
import { ArrowRight, Users } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useSiteContent } from "@/components/providers/SiteContentProvider";
import { PageHero } from "@/components/ui/PageHero";
import { TeamGrid } from "@/components/ui/TeamGrid";
import type { TeamMember } from "@/lib/data";
import { extras } from "@/lib/translations";

export type TeamVariant =
  | "board"
  | "accountCommittee"
  | "management"
  | "heads"
  | "loanCommittee"
  | "headOffice"
  | "branchOffice";

export function TeamPage({ variant }: { variant: TeamVariant }) {
  const { t, lang } = useLanguage();
  const { content } = useSiteContent();
  const loanCommittee =
    content.otherCommittees.find((committee) => committee.id === "loan")?.members ?? [];
  const membersByVariant: Record<TeamVariant, TeamMember[]> = {
    board: content.board,
    accountCommittee: content.accountCommittee,
    management: content.management,
    heads: content.serviceCenterHeads,
    loanCommittee,
    headOffice: [],
    branchOffice: [],
  };
  const x = extras[lang].team;
  const page = t.pages[variant];
  const members = membersByVariant[variant];
  const crumbLabels: Record<TeamVariant, string> = {
    board: t.nav.board,
    accountCommittee: t.nav.accountCommittee,
    management: t.nav.management,
    heads: t.nav.serviceCenterHeads,
    loanCommittee: t.nav.loanSubCommittee,
    headOffice: t.nav.headOfficeTeam,
    branchOffice: t.nav.branchOfficeTeam,
  };

  return (
    <>
      <PageHero
        eyebrow={t.nav.about}
        title={page.title}
        subtitle={page.subtitle}
        crumbs={[
          { label: t.nav.about, href: "/about" },
          { label: crumbLabels[variant] },
        ]}
      />

      <section className="section">
        <div className="container-page">
          <div className="max-w-3xl" data-reveal>
            <p className="text-[15px] leading-8 text-body">{page.intro}</p>
          </div>

          {members.length === 0 ? (
            <div className="mt-10 rounded-card border border-line bg-alt/60 px-6 py-14 text-center">
              <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-brand-tint text-brand-ink">
                <Users className="size-6" aria-hidden />
              </span>
              <p className="mt-4 text-sm text-body">{x.empty}</p>
            </div>
          ) : (
            <div className="mt-10">
              <TeamGrid members={members} columns={4} />
            </div>
          )}

          <div className="mt-10 flex flex-wrap gap-3">
            <Link href="/about" className="btn-secondary">
              {t.nav.about}
            </Link>
            <Link href="/contact" className="btn-solid">
              {t.pages.about.ctaButton}
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
