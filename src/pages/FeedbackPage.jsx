import { useEffect, useMemo, useState } from 'react';
import {
  Clock3,
  Hash,
  Loader2,
  MessageSquareText,
  Search,
  Send,
  ShieldCheck,
  Trash2,
  UserRound,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { MEALS } from '../lib/store';
import { timeAgo } from '../lib/metrics';
import StarRating, { Stars } from '../components/StarRating';

function FeedbackForm() {
  const { currentUser, actions, pushToast } = useApp();
  const [rollNumber, setRollNumber] = useState('');
  const [mealType, setMealType] = useState('Lunch');
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!rollNumber.trim()) {
      pushToast('Please enter your roll number', 'error');
      return;
    }
    if (!rating) {
      pushToast('Please select a star rating first', 'error');
      return;
    }
    setSubmitting(true);
    try {
      await actions.addFeedback({
        studentName: currentUser?.name || 'Student',
        rollNumber: rollNumber.trim(),
        mealType,
        rating,
        comment: comment.trim(),
      });
      setRollNumber('');
      setRating(0);
      setComment('');
      setMealType('Lunch');
      pushToast('Feedback submitted — live for everyone!');
    } catch (error) {
      console.error('Failed to submit feedback:', error);
      pushToast('Could not submit feedback. Check your Firestore rules.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="card animate-fade-up p-6">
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
        Submitting as{' '}
        <span className="font-bold text-ink/70">{currentUser?.name || 'Student'}</span>
        . It appears in the live feed instantly.
      </p>

      <div className="mt-6 space-y-5">
        <div>
          <label className="label" htmlFor="fb-roll">
            Roll number
          </label>
          <div className="relative">
            <Hash className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-mauve" />
            <input
              id="fb-roll"
              className="input pl-11"
              placeholder="e.g. 21BCS1234"
              value={rollNumber}
              onChange={(event) => setRollNumber(event.target.value)}
              required
            />
          </div>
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

        <div>
          <span className="label">Your rating</span>
          <div className="rounded-2xl border border-mist/60 bg-mist/20 px-4 py-3">
            <StarRating value={rating} onChange={setRating} />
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

        <button
          type="submit"
          className="btn-primary w-full py-3.5"
          disabled={submitting}
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Submitting…
            </>
          ) : (
            <>
              <Send className="h-4 w-4" /> Submit feedback
            </>
          )}
        </button>
      </div>
    </form>
  );
}

export default function FeedbackPage() {
  const { db, isAdmin, actions, pushToast } = useApp();
  const [search, setSearch] = useState('');
  const [mealFilter, setMealFilter] = useState('All');
  const [, setTick] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => setTick((value) => value + 1), 30000);
    return () => window.clearInterval(timer);
  }, []);

  const feedback = useMemo(() => {
    const query = search.trim().toLowerCase();
    return (db.feedback || []).filter((item) => {
      if (mealFilter !== 'All' && item.mealType !== mealFilter) return false;
      if (!query) return true;
      const haystack = [
        item.studentName,
        item.rollNumber,
        item.comment,
        item.mealType,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(query);
    });
  }, [db.feedback, search, mealFilter]);

  const deleteFeedback = (item) => {
    if (window.confirm(`Delete feedback from ${item.studentName}?`)) {
      actions
        .deleteFeedback(item.id)
        .then(() => pushToast('Feedback deleted live', 'info'))
        .catch((error) => {
          console.error('Failed to delete feedback:', error);
          pushToast('Could not delete feedback.', 'error');
        });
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
            ? 'Every submission appears here in real time, newest first.'
            : 'Share a rating and comment, then watch it appear in the live feed.'}
        </p>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
        <div className="space-y-5">
          {isAdmin ? (
            <div className="card animate-fade-up p-6">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-mist/50 text-royal">
                  <ShieldCheck className="h-5 w-5" />
                </span>
                <div>
                  <p className="eyebrow">Admin mode</p>
                  <h2 className="section-title">Feedback inbox</h2>
                </div>
              </div>
              <p className="mt-4 text-sm leading-7 text-ink/60">
                All student feedback is streamed live and sorted newest first. Use the
                delete action on a card to remove an entry.
              </p>
              <div className="mt-5 rounded-2xl bg-mist/25 px-4 py-3 text-center">
                <p className="display text-3xl">{db.feedback.length}</p>
                <p className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-royal">
                  Total feedback
                </p>
              </div>
            </div>
          ) : (
            <FeedbackForm />
          )}

          <div className="card animate-fade-up p-5" style={{ animationDelay: '120ms' }}>
            <div className="flex items-center gap-2 text-sm font-bold text-ink">
              <Search className="h-4 w-4 text-royal" /> Filter the feed
            </div>
            <div className="mt-4 space-y-3">
              <div className="relative">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-mauve" />
                <input
                  className="input pl-11"
                  placeholder="Search name, roll no, comment…"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </div>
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
              {(search || mealFilter !== 'All') && (
                <button
                  type="button"
                  className="btn-ghost w-full py-1.5 text-xs"
                  onClick={() => {
                    setSearch('');
                    setMealFilter('All');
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

          {db.feedbackLoading ? (
            <div className="card flex flex-col items-center gap-3 px-6 py-20 text-center">
              <Loader2 className="h-8 w-8 animate-spin text-royal" />
              <p className="display text-xl">Loading feedback…</p>
              <p className="text-sm text-ink/50">Fetching the latest entries from Firestore.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {feedback.length === 0 && (
                <div className="card flex flex-col items-center gap-2 px-6 py-16 text-center">
                  <MessageSquareText className="h-8 w-8 text-mauve" />
                  <p className="display text-xl">No feedback yet</p>
                  <p className="max-w-xs text-sm text-ink/50">
                    {search || mealFilter !== 'All'
                      ? 'Try clearing the filters to see all entries.'
                      : 'Be the first to share how the food tasted.'}
                  </p>
                </div>
              )}

              {feedback.map((item, index) => (
                <article
                  key={item.id}
                  style={{ animationDelay: `${Math.min(index, 8) * 55}ms` }}
                  className="card card-hover animate-fade-up p-5 sm:p-6"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-mist/45 text-xs font-extrabold text-royal ring-1 ring-white dark:ring-white/10">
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
                          <span>{item.mealType}</span>
                          {item.rollNumber && (
                            <>
                              <span className="text-mauve">•</span>
                              <span className="inline-flex items-center gap-1">
                                <Hash className="h-3 w-3" /> {item.rollNumber}
                              </span>
                            </>
                          )}
                        </p>
                      </div>
                    </div>
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => deleteFeedback(item)}
                        className="rounded-lg p-1.5 text-ink/35 transition hover:bg-coral/10 hover:text-coral"
                        title="Delete feedback"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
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
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
