'use client';

import { formatINR } from '@/lib/format';

export default function DashboardCharts({ charts }) {
  const daily = charts?.donationsOverTime || [];
  const byCategory = charts?.donationsByCategory || [];
  const monthly = charts?.monthlyPerformance || [];

  const maxDaily = Math.max(1, ...daily.map((d) => Number(d.total || 0)));
  const maxCategory = Math.max(1, ...byCategory.map((c) => Number(c.total || 0)));
  const maxMonthly = Math.max(1, ...monthly.map((m) => Number(m.total || 0)));

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {/* 1. Donations Over Time (Last 14 Days) */}
      <div className="rounded-2xl border border-[#E5DEC9] bg-white p-6 shadow-sm lg:col-span-2">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-serif text-xl font-bold text-[#1F2421]">
              Donations Over Time (Last 14 Days)
            </h3>
            <p className="text-xs text-[#525B56]">
              Verified daily collections in INR
            </p>
          </div>
        </div>
        <div className="mt-6 flex h-52 items-end gap-2 border-b border-[#EFEAE0] pb-2">
          {daily.map((d) => {
            const heightPct = Math.max(
              d.total > 0 ? 8 : 2,
              Math.round((Number(d.total) / maxDaily) * 100)
            );
            return (
              <div
                key={d.date}
                className="group relative flex flex-1 flex-col items-center justify-end h-full"
              >
                <div className="pointer-events-none absolute -top-7 hidden rounded bg-[#143024] px-2 py-0.5 text-[10px] font-semibold text-white group-hover:block whitespace-nowrap">
                  {d.label}: {formatINR(d.total)}
                </div>
                <div
                  className={`w-full max-w-[28px] rounded-t-md transition-all ${
                    d.total > 0 ? 'bg-[#1B4332]' : 'bg-[#EFEAE0]'
                  }`}
                  style={{ height: `${heightPct}%` }}
                />
              </div>
            );
          })}
        </div>
        <div className="mt-2 flex justify-between text-[10px] text-[#525B56]">
          <span>{daily[0]?.label || ''}</span>
          <span>{daily[Math.floor(daily.length / 2)]?.label || ''}</span>
          <span>{daily[daily.length - 1]?.label || ''}</span>
        </div>
      </div>

      {/* 2. Donations by Category */}
      <div className="rounded-2xl border border-[#E5DEC9] bg-white p-6 shadow-sm">
        <h3 className="font-serif text-xl font-bold text-[#1F2421]">
          Donations by Category
        </h3>
        <p className="text-xs text-[#525B56]">Breakdown of verified funds</p>
        <div className="mt-5 space-y-4">
          {byCategory.length === 0 ? (
            <p className="py-10 text-center text-xs text-[#525B56]">
              No verified donations recorded yet.
            </p>
          ) : (
            byCategory.slice(0, 6).map((item) => {
              const pct = Math.max(
                6,
                Math.round((Number(item.total) / maxCategory) * 100)
              );
              return (
                <div key={item.category}>
                  <div className="flex justify-between text-xs font-medium">
                    <span className="truncate pr-2 text-[#1F2421]">
                      {item.category}
                    </span>
                    <span className="font-semibold text-[#1B4332]">
                      {formatINR(item.total)}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#F2EDE2]">
                    <div
                      className="h-full rounded-full bg-[#C89D42]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* 3. Monthly Fundraising Performance */}
      <div className="rounded-2xl border border-[#E5DEC9] bg-white p-6 shadow-sm lg:col-span-3">
        <h3 className="font-serif text-xl font-bold text-[#1F2421]">
          Monthly Fundraising Performance (Last 6 Months)
        </h3>
        <p className="text-xs text-[#525B56]">
          Verified monthly totals and successful transaction counts
        </p>
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {monthly.map((m) => {
            const pct = Math.round((Number(m.total) / maxMonthly) * 100);
            return (
              <div
                key={m.month}
                className="rounded-xl border border-[#EFEAE0] bg-[#FAF8F3] p-4"
              >
                <p className="text-xs font-semibold text-[#525B56]">
                  {m.label}
                </p>
                <p className="mt-1 font-serif text-2xl font-bold text-[#1B4332]">
                  {formatINR(m.total)}
                </p>
                <p className="mt-0.5 text-[11px] text-[#525B56]">
                  {m.count} verified {m.count === 1 ? 'donation' : 'donations'}
                </p>
                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#E5DEC9]">
                  <div
                    className="h-full rounded-full bg-[#1B4332]"
                    style={{ width: `${m.total > 0 ? Math.max(8, pct) : 0}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
