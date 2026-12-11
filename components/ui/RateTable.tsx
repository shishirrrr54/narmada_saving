"use client";

import type { RateTable as RateTableData } from "@/lib/content";
import type { Lang } from "@/lib/translations";

export function RateTable({
  table,
  lang,
}: {
  table: RateTableData;
  lang: Lang;
}) {
  return (
    <div className="overflow-hidden rounded-card border border-line bg-card shadow-card">
      <div className="border-b border-line bg-alt/60 px-5 py-4 sm:px-6">
        <h3 className="text-lg font-semibold text-heading">{table.title[lang]}</h3>
        <p className="mt-1 text-sm leading-6 text-body">{table.description[lang]}</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[520px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-line bg-surface text-xs uppercase tracking-wide text-muted">
              <th scope="col" className="px-5 py-3 font-semibold sm:px-6">
                {table.columns.product[lang]}
              </th>
              <th scope="col" className="px-4 py-3 text-right font-semibold">
                {table.columns.rate[lang]}
              </th>
              <th scope="col" className="hidden px-4 py-3 font-semibold sm:table-cell">
                {table.columns.minimum[lang]}
              </th>
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row) => (
              <tr
                key={row.product.en}
                className="border-b border-line/70 last:border-0 transition-colors hover:bg-brand-tint/40"
              >
                <td className="px-5 py-3.5 sm:px-6">
                  <span className="block font-medium text-heading">
                    {row.product[lang]}
                  </span>
                  {row.notes ? (
                    <span className="mt-0.5 block text-xs leading-5 text-muted">
                      {row.notes[lang]}
                    </span>
                  ) : null}
                </td>
                <td className="whitespace-nowrap px-4 py-3.5 text-right">
                  <span className="inline-flex items-center rounded-lg bg-brand-tint px-2.5 py-1 text-sm font-bold text-brand-ink">
                    {row.rate}
                  </span>
                </td>
                <td className="hidden whitespace-nowrap px-4 py-3.5 text-body sm:table-cell">
                  {row.minimum}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
