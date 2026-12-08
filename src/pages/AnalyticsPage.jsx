import { useMemo } from 'react';
import {
  BarChart3,
  Loader2,
  MessageSquareText,
  Star,
  UtensilsCrossed,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { getMetrics, formatRating } from '../lib/metrics';

const MEAL_COLORS = ['#3b6a8f', '#5a8a72', '#b07d62', '#7a7f9a'];
const RATING_COLORS = ['#b85c5c', '#d19a5a', '#d4bf5a', '#7fa77a', '#4f8a6a'];
const GRID = '#e6e9ef';
const AXIS = '#6f7b8d';

function StatCard({ label, value, detail }) {
  return (
    <div className="card p-5">
      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink/40">{label}</p>
      <p className="mt-3 text-2xl font-semibold tracking-tight text-ink">{value}</p>
      <p className="mt-2 text-sm leading-6 text-ink/50">{detail}</p>
    </div>
  );
}

function ChartCard({ title, subtitle, children }) {
  return (
    <div className="card p-5 sm:p-6">
      <div>
        <h2 className="text-base font-semibold text-ink">{title}</h2>
        <p className="mt-1 text-sm text-ink/50">{subtitle}</p>
      </div>
      <div className="mt-5 h-72 w-full">{children}</div>
    </div>
  );
}

function ChartTooltip({ active, payload, label, suffix }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-md border border-ink/10 bg-white px-3 py-2 text-xs shadow-soft dark:bg-[#181d26]">
      <p className="font-medium text-ink">{label}</p>
      <p className="mt-1 text-ink/60">
        {payload[0].value}
        {suffix}
      </p>
    </div>
  );
}

export default function AnalyticsPage() {
  const { db, theme } = useApp();
  const metrics = useMemo(() => getMetrics(db.feedback), [db.feedback]);
  const isDark = theme === 'dark';
  const gridColor = isDark ? '#2b3442' : GRID;
  const axisColor = isDark ? '#9aa6b7' : AXIS;
  const cursorFill = isDark ? '#ffffff0a' : '#f3f5f8';

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <div className="border-b border-ink/10 pb-6">
        <p className="eyebrow">Analytics</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
          Feedback overview
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-ink/55">
          A summary of meal ratings based on student feedback. Numbers update as new feedback comes in.
        </p>
      </div>

      {db.feedbackLoading ? (
        <div className="card mt-6 flex flex-col items-center gap-3 px-6 py-16 text-center">
          <Loader2 className="h-6 w-6 animate-spin text-ink/35" />
          <p className="text-sm text-ink/55">Loading analytics...</p>
        </div>
      ) : (
        <>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Average rating"
              value={metrics.total ? `${formatRating(metrics.avgRating)} / 5` : '-'}
              detail={metrics.total ? `Based on ${metrics.total} ${metrics.total === 1 ? 'entry' : 'entries'}` : 'No ratings yet'}
            />
            <StatCard
              label="Total feedback"
              value={metrics.total}
              detail={metrics.total ? 'Entries collected so far' : 'Waiting for first submission'}
            />
            <StatCard
              label="Top-rated meal"
              value={metrics.bestRatedMeal ? metrics.bestRatedMeal.meal : '-'}
              detail={
                metrics.bestRatedMeal
                  ? `${formatRating(metrics.bestRatedMeal.rating)} average from ${metrics.bestRatedMeal.count} ${metrics.bestRatedMeal.count === 1 ? 'rating' : 'ratings'}`
                  : 'Not enough data yet'
              }
            />
            <StatCard
              label="5-star reviews"
              value={metrics.fiveStarCount}
              detail={metrics.total ? `${Math.round((metrics.fiveStarCount / metrics.total) * 100)}% of all feedback` : 'No ratings yet'}
            />
          </div>

          {metrics.total === 0 ? (
            <div className="card mt-6 px-6 py-14 text-center">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-mist/70 text-ink/40 dark:bg-white/5">
                <BarChart3 className="h-5 w-5" />
              </div>
              <p className="mt-4 text-base font-medium text-ink">No analytics yet</p>
              <p className="mt-1 text-sm text-ink/50">
                Charts will appear once students start submitting feedback.
              </p>
            </div>
          ) : (
            <>
              <div className="mt-6 grid gap-6 xl:grid-cols-2">
                <ChartCard
                  title="Average rating by meal"
                  subtitle="Average score out of 5 for each meal."
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={metrics.byMeal}
                      margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                      <XAxis
                        dataKey="meal"
                        tick={{ fontSize: 12, fill: axisColor }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        domain={[0, 5]}
                        ticks={[0, 1, 2, 3, 4, 5]}
                        tick={{ fontSize: 12, fill: axisColor }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip content={<ChartTooltip suffix=" / 5" />} cursor={{ fill: cursorFill }} />
                      <Bar dataKey="rating" radius={[4, 4, 0, 0]} maxBarSize={56}>
                        {metrics.byMeal.map((entry, index) => (
                          <Cell key={entry.meal} fill={MEAL_COLORS[index % MEAL_COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </ChartCard>

                <ChartCard
                  title="Rating distribution"
                  subtitle="Number of feedback entries by star rating."
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={metrics.ratingDistribution}
                      margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                      <XAxis
                        dataKey="rating"
                        tick={{ fontSize: 12, fill: axisColor }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        allowDecimals={false}
                        tick={{ fontSize: 12, fill: axisColor }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip content={<ChartTooltip suffix=" entries" />} cursor={{ fill: cursorFill }} />
                      <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={52}>
                        {metrics.ratingDistribution.map((entry, index) => (
                          <Cell
                            key={entry.rating}
                            fill={RATING_COLORS[index % RATING_COLORS.length]}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </ChartCard>
              </div>

              <div className="card mt-6 overflow-hidden">
                <div className="border-b border-ink/10 px-5 py-4 sm:px-6">
                  <h2 className="text-base font-semibold text-ink">Meal breakdown</h2>
                  <p className="mt-1 text-sm text-ink/50">Ratings and feedback volume by meal.</p>
                </div>
                <div className="overflow-x-auto">
                  <table className="min-w-full text-left text-sm">
                    <thead className="bg-paper/70 text-xs uppercase tracking-[0.08em] text-ink/45 dark:bg-white/[0.03]">
                      <tr>
                        <th className="px-5 py-3 font-semibold sm:px-6">Meal</th>
                        <th className="px-5 py-3 font-semibold sm:px-6">Average rating</th>
                        <th className="px-5 py-3 font-semibold sm:px-6">Feedback count</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-ink/10">
                      {metrics.byMeal.map((row) => (
                        <tr key={row.meal}>
                          <td className="px-5 py-3.5 font-medium text-ink sm:px-6">
                            <span className="inline-flex items-center gap-2">
                              <UtensilsCrossed className="h-4 w-4 text-ink/30" />
                              {row.meal}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 text-ink/70 sm:px-6">
                            {row.count ? `${formatRating(row.rating)} / 5` : 'No ratings'}
                          </td>
                          <td className="px-5 py-3.5 text-ink/70 sm:px-6">{row.count}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
