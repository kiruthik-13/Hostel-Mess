import { useEffect, useMemo, useState } from 'react';
import {
  Loader2,
  MessageSquareText,
  Search,
  Send,
  Trash2,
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
      pushToast('Please select a rating', 'error');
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
      pushToast('Feedback submitted');
    } catch (error) {
      console.error('Failed to submit feedback:', error);
      pushToast('Could not submit feedback. Check your Firestore rules.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="card p-5 sm:p-6">
      <div>
        <h2 className="text-base font-semibold text-ink">Leave feedback</h2>
        <p className="mt-1 text-sm leading-6 text-ink/55">
          Share how a meal was. Your name will appear with your feedback.
        </p>
      </div>

      <div className="mt-5 space-y-4">
        <div>
          <label className="label" htmlFor="fb-name">Name</label>
          <input
            id="fb-name"
            className="input bg-paper/60"
            value={currentUser?.name || ''}
            disabled
            readOnly
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
          <div>
            <label className="label" htmlFor="fb-roll">Roll number</label>
            <input
              id="fb-roll"
              className="input"
              placeholder="e.g. 21BCS1234"
              value={rollNumber}
              onChange={(event) => setRollNumber(event.target.value)}
              required
            />
          </div>

          <div>
            <label className="label" htmlFor="fb-meal">Meal</label>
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
          <span className="label">Rating</span>
          <div className="rounded-lg border border-ink/10 bg-paper/50 px-3 py-3">
            <StarRating value={rating} onChange={setRating} />
          </div>
        </div>

        <div>
          <label className="label" htmlFor="fb-comment">
            Comment <span className="font-normal text-ink/40">(optional)</span>
          </label>
          <textarea
            id="fb-comment"
            className="input min-h-[110px] resize-y"
            placeholder="What was good? What could be better?"
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            maxLength={400}
          />
          <p className="mt-1.5 text-[11px] text-ink/40">{comment.length}/400</p>
        </div>

        <button type="submit" className="btn-primary w-full" disabled={submitting}>
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Submitting...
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
      const haystack = [item.studentName, item.rollNumber, item.comment, item.mealType]
        .join(' ')
        .toLowerCase();
      return haystack.includes(query);
    });
  }, [db.feedback, search, mealFilter]);

  const deleteFeedback = (item) => {
    if (window.confirm(`Delete feedback from ${item.studentName}?`)) {
      actions
        .deleteFeedback(item.id)
        .then(() => pushToast('Feedback deleted', 'info'))
        .catch((error) => {
          console.error('Failed to delete feedback:', error);
          pushToast('Could not delete feedback.', 'error');
        });
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <div className="border-b border-ink/10 pb-6">
        <p className="eyebrow">Feedback</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
          Meal feedback
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-ink/55">
          {isAdmin
            ? 'Review what students are saying about meals. You can remove entries if needed.'
            : 'Rate a meal and leave a note for the mess team. Recent feedback appears in the list.'}
        </p>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
        <div className="space-y-4">
          {isAdmin ? (
            <div className="card p-5 sm:p-6">
              <h2 className="text-base font-semibold text-ink">Admin view</h2>
              <p className="mt-2 text-sm leading-6 text-ink/55">
                Students submit feedback from their accounts. New entries appear here automatically.
              </p>
              <div className="mt-5 rounded-lg border border-ink/10 bg-paper/60 px-4 py-4">
                <p className="text-xs font-medium uppercase tracking-[0.12em] text-ink/40">Total entries</p>
                <p className="mt-2 text-3xl font-semibold tracking-tight text-ink">{db.feedback.length}</p>
              </div>
            </div>
          ) : (
            <FeedbackForm />
          )}

          <div className="card p-5">
            <h3 className="text-sm font-semibold text-ink">Filter</h3>
            <div className="mt-4 space-y-3">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/35" />
                <input
                  className="input pl-9"
                  placeholder="Search name, roll no, comment"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </div>
              <div>
                <label className="label" htmlFor="meal-filter">Meal</label>
                <select
                  id="meal-filter"
                  className="input"
                  value={mealFilter}
                  onChange={(event) => setMealFilter(event.target.value)}
                >
                  <option value="All">All meals</option>
                  {MEALS.map((meal) => (
                    <option key={meal} value={meal}>{meal}</option>
                  ))}
                </select>
              </div>
              {(search || mealFilter !== 'All') && (
                <button
                  type="button"
                  className="text-sm font-medium text-[#1e3452] underline decoration-ink/20 underline-offset-4 hover:decoration-ink/50 dark:text-sky"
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

        <div className="min-w-0">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-ink">Recent feedback</h2>
              <p className="mt-1 text-sm text-ink/50">
                {feedback.length} {feedback.length === 1 ? 'entry' : 'entries'}
                {search || mealFilter !== 'All' ? ' matching filters' : ''}
              </p>
            </div>
          </div>

          {db.feedbackLoading ? (
            <div className="card flex flex-col items-center gap-3 px-6 py-16 text-center">
              <Loader2 className="h-6 w-6 animate-spin text-ink/35" />
              <p className="text-sm text-ink/55">Loading feedback...</p>
            </div>
          ) : feedback.length === 0 ? (
            <div className="card px-6 py-14 text-center">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-mist/70 text-ink/40 dark:bg-white/5">
                <MessageSquareText className="h-5 w-5" />
              </div>
              <p className="mt-4 text-base font-medium text-ink">No feedback found</p>
              <p className="mt-1 text-sm text-ink/50">
                {search || mealFilter !== 'All'
                  ? 'Try a different search or clear the filters.'
                  : 'Submitted feedback will show up here.'}
              </p>
            </div>
          ) : (
            <div className="card divide-y divide-ink/10 overflow-hidden">
              {feedback.map((item) => (
                <article key={item.id} className="px-5 py-5 sm:px-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <p className="text-sm font-semibold text-ink">{item.studentName}</p>
                        <span className="text-xs text-ink/40">{timeAgo(item.createdAt)}</span>
                      </div>
                      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-ink/55">
                        <span className="inline-flex items-center rounded bg-mist/60 px-2 py-1 font-medium text-ink/70 dark:bg-white/5">
                          {item.mealType}
                        </span>
                        {item.rollNumber && <span>Roll no: {item.rollNumber}</span>}
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <div className="text-right">
                        <Stars value={item.rating} size="sm" />
                        <p className="mt-1 text-[11px] text-ink/40">{item.rating}/5</p>
                      </div>
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => deleteFeedback(item)}
                          className="rounded-md p-1.5 text-ink/35 transition-colors hover:bg-coral/10 hover:text-coral"
                          title="Delete feedback"
                          aria-label={`Delete feedback from ${item.studentName}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  {item.comment && (
                    <p className="mt-3 text-sm leading-6 text-ink/70">{item.comment}</p>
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
