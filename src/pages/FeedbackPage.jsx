import { useEffect, useMemo, useState } from 'react';
import {
  BadgeCheck,
  CheckCircle2,
  Clock3,
  Filter,
  MessageSquareText,
  Search,
  Send,
  ShieldCheck,
  Trash2,
  UserRound,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DAYS, ISSUE_TAGS, MEALS, STATUSES } from '../lib/store';
import { getTodayName, timeAgo } from '../lib/metrics';
import StarRating, { Stars } from '../components/StarRating';

const STATUS_STYLES = {
  Pending: 'bg-amber-50 text-amber-700 ring-amber-200',
  Reviewed: 'bg-mist/50 text-royal ring-sky/40',
  Resolved: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
};

const TAG_STYLES = {
  Taste: 'bg-orange-50 text-orange-700',
  Hygiene: 'bg-rose-50 text-rose-700',
  Quantity: 'bg-violet-50 text-violet-700',
  Temperature: 'bg-mist/40 text-royal',
  Timing: 'bg-teal-50 text-teal-700',
};

function FeedbackForm() {
  const { currentUser, actions, pushToast } = useApp();
  const today = getTodayName();
  const [day, setDay] = useState(today);
  const [mealType, setMealType] = useState('Lunch');
  const [rating, setRating] = useState(0);
  const [tags, setTags] = useState([]);
  const [comment, setComment] = useState('');

  const toggleTag = (tag) => {
    setTags((current) =>
      current.includes(tag)
        ? current.filter((entry) => entry !== tag)
        : [...current, tag],
    );
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!rating) {
      pushToast('Please select a star rating first', 'error');
      return;
    }
    actions.addFeedback({
      studentName: currentUser?.name || 'Student',
      studentEmail: currentUser?.email || '',
      day,
      mealType,
      rating,
      tags,
      comment: comment.trim(),
    });
    setRating(0);
    setTags([]);
    setComment('');
    setDay(today);
    setMealType('Lunch');
    pushToast('Feedback submitted — live for everyone!');
  };

  return (
    <form onSubmit={handleSubmit} className="card p-6">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-mist/50 text-royal">
          <MessageSquareText className="h-5 w-5" />
        </span>
        <div>
          <p className="eyebrow">Your voice</p>
          <h2 className="section-title">Share your feedback</h2>
        </div>
      </div>
      <p className="mt-3 text-xs text-ink/50">
        It appears in the live feed instantly.
      </p>

      <div className="mt-6 space-y-5">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label" htmlFor="fb-day">
              Day
            </label>
            <select
              id="fb-day"
              className="input"
              value={day}
              onChange={(event) => setDay(event.target.value)}
            >
              {DAYS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="fb-meal">
              Meal
            </label>
            <select
              id="fb-meal"
              className="input"
              value={mealType}
              onChange={(event) => setMealType(event.target.value)}
            >
              {MEALS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <span className="label">Your rating</span>
          <div className="rounded-2xl border border-mist/60 bg-mist/20 px-4 py-3">
            <StarRating value={rating} onChange={setRating} />
          </div>
        </div>

        <div>
          <span className="label">Tag issues (optional)</span>
          <div className="flex flex-wrap gap-2">
            {ISSUE_TAGS.map((tag) => {
              const active = tags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(tag)}
                  className={`chip border transition ${
                    active
                      ? 'border-royal bg-royal text-white'
                      : 'border-ink/10 bg-white text-ink/60 hover:border-azure hover:text-royal'
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="label" htmlFor="fb-comment">
            Comments (optional)
          </label>
          <textarea
            id="fb-comment"
            className="input min-h-[96px] resize-y"
            placeholder="Tell the mess team what worked or what needs fixing…"
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            maxLength={400}
          />
        </div>

        <button type="submit" className="btn-primary w-full py-3.5">
          <Send className="h-4 w-4" /> Submit feedback
        </button>
      </div>
    </form>
  );
}

export default function FeedbackPage() {
  const { db, isAdmin, actions, pushToast } = useApp();
  const [search, setSearch] = useState('');
  const [mealFilter, setMealFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [tagFilter, setTagFilter] = useState('All');
  const [, setTick] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => setTick((value) => value + 1), 30000);
    return () => window.clearInterval(timer);
  }, []);

  const feedback = useMemo(() => {
    const query = search.trim().toLowerCase();
    return db.feedback
      .filter((item) => {
        if (mealFilter !== 'All' && item.mealType !== mealFilter) return false;
        if (statusFilter !== 'All' && item.status !== statusFilter) return false;
        if (tagFilter !== 'All' && !item.tags?.includes(tagFilter)) return false;
        if (!query) return true;
        const haystack = [
          item.studentName,
          item.comment,
          item.day,
          item.mealType,
          item.status,
          ...(item.tags || []),
        ]
          .join(' ')
          .toLowerCase();
        return haystack.includes(query);
      })
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [db.feedback, search, mealFilter, statusFilter, tagFilter]);

  const changeStatus = (item, status) => {
    actions.updateFeedbackStatus(item.id, status);
    pushToast(`Marked ${item.studentName}'s feedback as ${status}`, 'info');
  };

  const deleteFeedback = (item) => {
    if (window.confirm(`Delete feedback from ${item.studentName}?`)) {
      actions.deleteFeedback(item.id);
      pushToast('Feedback deleted live', 'info');
    }
  };

  return (
    <div className="mx-auto max-w-7xl animate-fade-in px-4 py-10 sm:px-6 lg:px-8">
      <div>
        <p className="eyebrow flex items-center gap-2">
          <MessageSquareText className="h-3.5 w-3.5" /> Student voices
        </p>
        <h1 className="display mt-3 text-4xl sm:text-5xl">
          Tell us how it tasted.
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-ink/55">
          {isAdmin
            ? 'Review incoming feedback and move each issue to Reviewed or Resolved.'
            : 'Search the feed, filter issues, and see how fast the mess team responds.'}
        </p>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
        <div className="space-y-5">
          {isAdmin ? (
            <div className="card p-6">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-mist/50 text-royal">
                  <ShieldCheck className="h-5 w-5" />
                </span>
                <div>
                  <p className="eyebrow">Admin mode</p>
                  <h2 className="section-title">Review the table</h2>
                </div>
              </div>
              <p className="mt-4 text-sm leading-7 text-ink/60">
                Use the status buttons on each card to move feedback through{' '}
                <span className="font-bold text-ink">Pending → Reviewed → Resolved</span>.
              </p>
              <div className="mt-5 grid grid-cols-3 gap-2 text-center">
                {STATUSES.map((status) => (
                  <div
                    key={status}
                    className={`rounded-2xl px-2 py-3 ring-1 ${STATUS_STYLES[status]}`}
                  >
                    <p className="display text-2xl">
                      {db.feedback.filter((item) => item.status === status).length}
                    </p>
                    <p className="mt-0.5 text-[10px] font-bold uppercase tracking-wider">
                      {status}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <FeedbackForm />
          )}

          <div className="card p-5">
            <div className="flex items-center gap-2 text-sm font-bold text-ink">
              <Filter className="h-4 w-4 text-royal" /> Filter the feed
            </div>
            <div className="mt-4 space-y-3">
              <div className="relative">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-mauve" />
                <input
                  className="input pl-11"
                  placeholder="Search name, comment, tag…"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <select
                  className="input px-3 py-2.5 text-xs"
                  value={mealFilter}
                  onChange={(event) => setMealFilter(event.target.value)}
                  aria-label="Filter by meal"
                >
                  <option>All</option>
                  {MEALS.map((meal) => (
                    <option key={meal}>{meal}</option>
                  ))}
                </select>
                <select
                  className="input px-3 py-2.5 text-xs"
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value)}
                  aria-label="Filter by status"
                >
                  <option>All</option>
                  {STATUSES.map((status) => (
                    <option key={status}>{status}</option>
                  ))}
                </select>
                <select
                  className="input px-3 py-2.5 text-xs"
                  value={tagFilter}
                  onChange={(event) => setTagFilter(event.target.value)}
                  aria-label="Filter by issue tag"
                >
                  <option>All</option>
                  {ISSUE_TAGS.map((tag) => (
                    <option key={tag}>{tag}</option>
                  ))}
                </select>
              </div>
              {(search || mealFilter !== 'All' || statusFilter !== 'All' || tagFilter !== 'All') && (
                <button
                  type="button"
                  className="btn-ghost w-full py-1.5 text-xs"
                  onClick={() => {
                    setSearch('');
                    setMealFilter('All');
                    setStatusFilter('All');
                    setTagFilter('All');
                  }}
                >
                  Clear filters
                </button>
              )}
            </div>
          </div>
        </div>

        <div>
          <div className="mb-4 flex items-center justify-between">
            <p className="display text-xl">
              {feedback.length} {feedback.length === 1 ? 'entry' : 'entries'}
            </p>
            <span className="chip bg-mist/45 text-royal ring-1 ring-mist">
              <span className="h-1.5 w-1.5 rounded-full bg-royal" /> Live feed
            </span>
          </div>

          <div className="space-y-4">
            {feedback.length === 0 && (
              <div className="card flex flex-col items-center gap-2 px-6 py-16 text-center">
                <Search className="h-8 w-8 text-mauve" />
                <p className="display text-xl">No feedback found</p>
                <p className="max-w-xs text-sm text-ink/50">
                  Try clearing the filters or submit the first entry for this
                  selection.
                </p>
              </div>
            )}

            {feedback.map((item) => (
              <article key={item.id} className="card animate-fade-in p-5 sm:p-6">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-mist/45 text-xs font-extrabold text-royal ring-1 ring-white">
                      {item.studentName
                        ?.split(' ')
                        .map((part) => part[0])
                        .join('')
                        .slice(0, 2)
                        .toUpperCase() || <UserRound className="h-4 w-4" />}
                    </span>
                    <div className="leading-tight">
                      <p className="display text-lg font-semibold text-ink">
                        {item.studentName}
                      </p>
                      <p className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-ink/45">
                        <span className="inline-flex items-center gap-1">
                          <Clock3 className="h-3 w-3" /> {timeAgo(item.createdAt)}
                        </span>
                        <span className="text-mauve">•</span>
                        <span>
                          {item.day} · {item.mealType}
                        </span>
                      </p>
                    </div>
                  </div>
                  <span
                    className={`chip shrink-0 ring-1 ${STATUS_STYLES[item.status] || STATUS_STYLES.Pending}`}
                  >
                    {item.status === 'Resolved' && (
                      <CheckCircle2 className="h-3 w-3" />
                    )}
                    {item.status === 'Reviewed' && <BadgeCheck className="h-3 w-3" />}
                    {item.status}
                  </span>
                </div>

                <div className="mt-4 flex items-center gap-2">
                  <Stars value={item.rating} />
                  <span className="text-xs font-bold text-ink/45">
                    {item.rating}.0 / 5
                  </span>
                </div>

                {item.comment && (
                  <p className="mt-3 text-sm leading-7 text-ink/70">
                    {item.comment}
                  </p>
                )}

                {item.tags?.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {item.tags.map((tag) => (
                      <span
                        key={tag}
                        className={`chip ${TAG_STYLES[tag] || 'bg-paper text-ink/60'}`}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                {isAdmin && (
                  <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-ink/5 pt-4">
                    <span className="mr-1 text-[10px] font-bold uppercase tracking-[0.18em] text-ink/40">
                      Set status
                    </span>
                    {STATUSES.map((status) => {
                      const active = item.status === status;
                      return (
                        <button
                          key={status}
                          type="button"
                          onClick={() => changeStatus(item, status)}
                          className={`chip border transition ${
                            active
                              ? 'border-royal bg-royal text-white'
                              : 'border-ink/10 bg-white text-ink/55 hover:border-azure hover:text-royal'
                          }`}
                        >
                          {status}
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      onClick={() => deleteFeedback(item)}
                      className="ml-auto rounded-lg p-1.5 text-ink/35 transition hover:bg-coral/10 hover:text-coral"
                      title="Delete feedback"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </article>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
