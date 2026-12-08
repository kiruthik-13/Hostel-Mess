import { useMemo } from 'react';
import {
  Award,
  BarChart3,
  Loader2,
  MessageSquareText,
  Star,
  TrendingUp,
  Trophy,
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
import CountUp from '../components/CountUp';

const MEAL_COLORS = ['#fc4c4c', '#283a5e', '#7f91a6', '#d8e0f1'];
const RATING_COLORS = ['#e11d48', '#fc4c4c', '#ff9d9d', '#7f91a6', '#283a5e'];
const GRID = '#e3e8f1';
const AXIS = '#7f8aa3';

function KpiCard({ icon: Icon, label, value, helper, accent, count, decimals = 0, suffix = '', index = 0 }) {
  return (
    <div
      className="card card-hover relative animate-fade-up overflow-hidden p-5 sm:p-6"
      style={{ animationDelay: `${index * 80}ms` }}
    >
      <div className={`absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r ${accent}`} />
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="label mb-1.5">{label}</p>
          <p className="display mt-1 text-3xl sm:text-4xl">
            {count != null ? (
              <CountUp value={count} decimals={decimals} suffix={suffix} />
            ) : (
              value
            )}
          </p>
          <p className="mt-2 text-xs font-medium text-ink/50">{helper}</p>
        </div>
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-mist/40 text-royal">
          <Icon className="h-5 w-5" />
        </span>
      </div>
    </div>
  );
}

function ChartCard({ title, subtitle, icon: Icon, children, index = 0 }) {
  return (
    <div
      className="card card-hover animate-fade-up p-5 sm:p-6"
      style={{ animationDelay: `${240 + index * 90}ms` }}
    >
      <div className="flex items-start gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-mist/40 text-royal">
          <Icon className="h-4 w-4" />
        </span>
        <div>
          <h2 className="section-title">{title}</h2>
          <p className="mt-0.5 text-xs text-ink/45">{subtitle}</p>
        </div>
      </div>
      <div className="mt-5 h-64 w-full">{children}</div>
    </div>
  );
}

function ChartTooltip({ active, payload, label, suffix }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-2xl border border-ink/10 bg-white px-4 py-2.5 text-xs shadow-soft dark:bg-[#181b24]">
      <p className="font-bold text-ink">{label}</p>
      <p className="text-ink/55">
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
  const gridColor = isDark ? '#2b3652' : GRID;
  const axisColor = isDark ? '#9aa6bd' : AXIS;
  const cursorFill = isDark ? '#ffffff10' : '#fc4c4c20';

  return (
    <div className="mx-auto max-w-7xl animate-fade-in px-4 py-10 sm:px-6 lg:px-8">
      <div>
        <p className="eyebrow flex items-center gap-2">
          <BarChart3 className="h-3.5 w-3.5" /> The bigger picture
        </p>
        <h1 className="display mt-3 text-4xl sm:text-5xl">
          What the numbers say.
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-ink/55">
          Every KPI and chart recalculates in real time as students submit new feedback.
        </p>
      </div>

      {db.feedbackLoading ? (
        <div className="card mt-8 flex flex-col items-center gap-3 px-6 py-20 text-center">
          <Loader2 className="h-8 w-8 animate-spin text-royal" />
          <p className="display text-xl">Crunching the numbers…</p>
          <p className="text-sm text-ink/50">Loading live feedback from Firestore.</p>
        </div>
      ) : (
        <>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <KpiCard
              icon={Star}
              label="Average rating"
              value="—"
              count={metrics.total ? metrics.avgRating : null}
              decimals={1}
              suffix="★"
              index={0}
              helper={`Across ${metrics.total} feedback entr${metrics.total === 1 ? 'y' : 'ies'}`}
              accent="from-amber-300 to-orange-400"
            />
            <KpiCard
              icon={MessageSquareText}
              label="Total feedback"
              count={metrics.total}
              index={1}
              helper={metrics.total ? 'Live from Cloud Firestore' : 'No entries yet'}
              accent="from-azure to-royal"
            />
            <KpiCard
              icon={Trophy}
              label="Best-rated meal"
              value={metrics.bestRatedMeal ? metrics.bestRatedMeal.meal : '—'}
              index={2}
              helper={
                metrics.bestRatedMeal
                  ? `${formatRating(metrics.bestRatedMeal.rating)}★ average rating`
                  : 'Waiting for feedback'
              }
              accent="from-sky to-mist"
            />
            <KpiCard
              icon={Award}
              label="5-star reviews"
              count={metrics.fiveStarCount}
              index={3}
              helper="Students who loved the food"
              accent="from-mauve to-coral"
            />
          </div>

          <div className="mt-5 grid gap-5 lg:grid-cols-2">
            <ChartCard
              title="Average rating by meal"
              subtitle="Out of 5 stars — higher is better"
              icon={TrendingUp}
              index={0}
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={metrics.byMeal}
                  margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="4 6" stroke={gridColor} vertical={false} />
                  <XAxis
                    dataKey="meal"
                    tick={{ fontSize: 11, fill: axisColor, fontWeight: 600 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 5]}
                    ticks={[0, 1, 2, 3, 4, 5]}
                    tick={{ fontSize: 11, fill: axisColor }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    content={<ChartTooltip suffix="★ avg rating" />}
                    cursor={{ fill: cursorFill }}
                  />
                  <Bar dataKey="rating" radius={[10, 10, 4, 4]} maxBarSize={64}>
                    {metrics.byMeal.map((entry, index) => (
                      <Cell
                        key={entry.meal}
                        fill={MEAL_COLORS[index % MEAL_COLORS.length]}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard
              title="Rating distribution"
              subtitle="How many entries gave each star rating"
              icon={Star}
              index={1}
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={metrics.ratingDistribution}
                  margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="4 6" stroke={gridColor} vertical={false} />
                  <XAxis
                    dataKey="rating"
                    tick={{ fontSize: 11, fill: axisColor, fontWeight: 600 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: axisColor }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    content={<ChartTooltip suffix=" entries" />}
                    cursor={{ fill: cursorFill }}
                  />
                  <Bar dataKey="count" radius={[10, 10, 4, 4]} maxBarSize={56}>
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

          <div className="mt-5 animate-fade-up rounded-2xl border border-mist/50 bg-mist/20 p-5" style={{ animationDelay: '520ms' }}>
            <p className="label">Snapshot</p>
            <p className="mt-1.5 text-sm font-semibold text-ink/75">
              {metrics.total
                ? `${metrics.total} feedback entr${metrics.total === 1 ? 'y' : 'ies'} so far, averaging ${formatRating(metrics.avgRating)}★.`
                : 'No feedback has been submitted yet.'}
            </p>
            {metrics.bestRatedMeal && (
              <p className="mt-1 text-xs text-ink/50">
                {metrics.bestRatedMeal.meal} is leading at{' '}
                {formatRating(metrics.bestRatedMeal.rating)}★.
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
