import { useMemo } from 'react';
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Clock3,
  MessageSquareText,
  Sparkles,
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
import { STATUSES } from '../lib/store';

const MEAL_COLORS = ['#f59e0b', '#1e52bb', '#b3a6b6', '#6cd3f3'];
const TAG_COLORS = ['#ca3032', '#1e52bb', '#b3a6b6', '#51a2e9', '#6cd3f3'];
const GRID = '#e8e1e5';
const AXIS = '#7a6b72';

function KpiCard({ icon: Icon, label, value, helper, accent }) {
  return (
    <div className="card relative overflow-hidden p-5 sm:p-6">
      <div className={`absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r ${accent}`} />
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="label mb-1.5">{label}</p>
          <p className="display mt-1 text-3xl sm:text-4xl">{value}</p>
          <p className="mt-2 text-xs font-medium text-ink/50">{helper}</p>
        </div>
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-mist/40 text-royal">
          <Icon className="h-5 w-5" />
        </span>
      </div>
    </div>
  );
}

function ChartCard({ title, subtitle, icon: Icon, children }) {
  return (
    <div className="card p-5 sm:p-6">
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
    <div className="rounded-2xl border border-ink/10 bg-white px-4 py-2.5 text-xs shadow-soft">
      <p className="font-bold text-ink">{label}</p>
      <p className="text-ink/55">
        {payload[0].value}
        {suffix}
      </p>
    </div>
  );
}

export default function AnalyticsPage() {
  const { db } = useApp();
  const metrics = useMemo(() => getMetrics(db.feedback), [db.feedback]);

  const bestMealLabel = metrics.bestRatedMeal
    ? `${metrics.bestRatedMeal.meal} · ${formatRating(metrics.bestRatedMeal.rating)}★`
    : 'No data yet';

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
          Every KPI and chart recalculates the moment new feedback or status updates
          arrive.
        </p>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          icon={Star}
          label="Average rating"
          value={metrics.total ? `${formatRating(metrics.avgRating)}★` : '—'}
          helper={`Across ${metrics.total} feedback entr${metrics.total === 1 ? 'y' : 'ies'}`}
          accent="from-amber-300 to-orange-400"
        />
        <KpiCard
          icon={MessageSquareText}
          label="Total feedback"
          value={metrics.total}
          helper={`${metrics.pendingCount} pending · ${metrics.resolvedCount} resolved`}
          accent="from-azure to-royal"
        />
        <KpiCard
          icon={Trophy}
          label="Best-rated meal"
          value={metrics.bestRatedMeal ? metrics.bestRatedMeal.meal : '—'}
          helper={
            metrics.bestRatedMeal
              ? `${formatRating(metrics.bestRatedMeal.rating)}★ average rating`
              : 'Waiting for feedback'
          }
          accent="from-sky to-mist"
        />
        <KpiCard
          icon={AlertTriangle}
          label="Top issue"
          value={metrics.topIssue ? metrics.topIssue.tag : 'None'}
          helper={
            metrics.topIssue
              ? `${metrics.topIssue.count} mention${metrics.topIssue.count === 1 ? '' : 's'}`
              : 'No issues tagged'
          }
          accent="from-mauve to-coral"
        />
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <ChartCard
          title="Average rating by meal"
          subtitle="Out of 5 stars — higher is better"
          icon={TrendingUp}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={metrics.byMeal} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="4 6" stroke={GRID} vertical={false} />
              <XAxis
                dataKey="meal"
                tick={{ fontSize: 11, fill: AXIS, fontWeight: 600 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                domain={[0, 5]}
                ticks={[0, 1, 2, 3, 4, 5]}
                tick={{ fontSize: 11, fill: AXIS }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                content={<ChartTooltip suffix="★ avg rating" />}
                cursor={{ fill: '#a1eef130' }}
              />
              <Bar dataKey="rating" radius={[10, 10, 4, 4]} maxBarSize={64}>
                {metrics.byMeal.map((entry, index) => (
                  <Cell key={entry.meal} fill={MEAL_COLORS[index % MEAL_COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="Issue tags mentioned"
          subtitle="Where students want the most improvement"
          icon={AlertTriangle}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={metrics.tagCounts}
              margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="4 6" stroke={GRID} vertical={false} />
              <XAxis
                dataKey="tag"
                tick={{ fontSize: 11, fill: AXIS, fontWeight: 600 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 11, fill: AXIS }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                content={<ChartTooltip suffix=" mentions" />}
                cursor={{ fill: '#a1eef130' }}
              />
              <Bar dataKey="count" radius={[10, 10, 4, 4]} maxBarSize={56}>
                {metrics.tagCounts.map((entry, index) => (
                  <Cell key={entry.tag} fill={TAG_COLORS[index % TAG_COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <ChartCard
          title="Feedback volume by day"
          subtitle="Which days attract the most reviews"
          icon={Sparkles}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={metrics.byDay} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="4 6" stroke={GRID} vertical={false} />
              <XAxis
                dataKey="day"
                tick={{ fontSize: 11, fill: AXIS, fontWeight: 600 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 11, fill: AXIS }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                content={<ChartTooltip suffix=" entries" />}
                cursor={{ fill: '#a1eef130' }}
              />
              <Bar
                dataKey="count"
                fill="#1e52bb"
                radius={[10, 10, 4, 4]}
                maxBarSize={48}
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <div className="card p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-mist/40 text-royal">
              <CheckCircle2 className="h-4 w-4" />
            </span>
            <div>
              <h2 className="section-title">Resolution status</h2>
              <p className="mt-0.5 text-xs text-ink/45">Live tracker breakdown</p>
            </div>
          </div>

          <div className="mt-5 space-y-4">
            {STATUSES.map((status) => {
              const count = metrics.statusCounts[status] || 0;
              const percent = metrics.total
                ? Math.round((count / metrics.total) * 100)
                : 0;
              const colors = {
                Pending: 'bg-amber-500',
                Reviewed: 'bg-royal',
                Resolved: 'bg-emerald-500',
              };
              const icons = {
                Pending: Clock3,
                Reviewed: MessageSquareText,
                Resolved: CheckCircle2,
              };
              const Icon = icons[status];
              return (
                <div key={status}>
                  <div className="flex items-center justify-between text-xs font-semibold text-ink/60">
                    <span className="flex items-center gap-1.5">
                      <Icon className="h-3.5 w-3.5 text-royal" /> {status}
                    </span>
                    <span>
                      {count} · {percent}%
                    </span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-paper">
                    <div
                      className={`h-full rounded-full ${colors[status]} transition-all duration-500`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-6 rounded-2xl border border-mist/50 bg-mist/20 p-4">
            <p className="label">Snapshot</p>
            <p className="mt-1.5 text-sm font-semibold text-ink/75">
              {metrics.total
                ? `${metrics.pendingCount} item${metrics.pendingCount === 1 ? '' : 's'} still need admin attention.`
                : 'No feedback has been submitted yet.'}
            </p>
            {metrics.bestRatedMeal && (
              <p className="mt-1 text-xs text-ink/50">
                {bestMealLabel} is leading this week.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
