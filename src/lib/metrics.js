import { DAYS, MEALS, ISSUE_TAGS, MEAL_META, STATUSES } from './store';

export function getTodayName(date = new Date()) {
  const index = date.getDay();
  return DAYS[(index + 6) % 7];
}

export function getCurrentMealSlot(date = new Date()) {
  const hour = date.getHours();
  return (
    MEALS.find((meal) => {
      const [start, end] = MEAL_META[meal].hours;
      return hour >= start && hour < end;
    }) || null
  );
}

export function average(nums) {
  if (!nums.length) return 0;
  return nums.reduce((sum, value) => sum + value, 0) / nums.length;
}

export function getMetrics(feedback) {
  const total = feedback.length;
  const avgRating = average(feedback.map((item) => item.rating));

  const byMeal = MEALS.map((meal) => {
    const entries = feedback.filter((item) => item.mealType === meal);
    return {
      meal,
      count: entries.length,
      rating: Number(average(entries.map((item) => item.rating)).toFixed(2)),
    };
  });

  const ratedMeals = byMeal.filter((entry) => entry.count > 0);
  const bestRatedMeal =
    ratedMeals.length > 0
      ? ratedMeals.reduce((best, entry) =>
          entry.rating > best.rating ? entry : best,
        )
      : null;

  const tagCounts = ISSUE_TAGS.map((tag) => ({
    tag,
    count: feedback.filter((item) => item.tags?.includes(tag)).length,
  })).sort((a, b) => b.count - a.count);

  const topIssue = tagCounts[0]?.count > 0 ? tagCounts[0] : null;

  const statusCounts = STATUSES.reduce((acc, status) => {
    acc[status] = feedback.filter((item) => item.status === status).length;
    return acc;
  }, {});

  const ratingDistribution = [5, 4, 3, 2, 1].map((rating) => ({
    rating: `${rating}★`,
    count: feedback.filter((item) => item.rating === rating).length,
  }));

  const byDay = DAYS.map((day) => {
    const entries = feedback.filter((item) => item.day === day);
    return {
      day: day.slice(0, 3),
      count: entries.length,
      rating: Number(average(entries.map((item) => item.rating)).toFixed(2)),
    };
  });

  return {
    total,
    avgRating,
    bestRatedMeal,
    topIssue,
    byMeal,
    tagCounts,
    statusCounts,
    ratingDistribution,
    byDay,
    pendingCount: statusCounts.Pending || 0,
    resolvedCount: statusCounts.Resolved || 0,
  };
}

export function timeAgo(iso) {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return 'just now';
  const seconds = Math.max(1, Math.floor((Date.now() - then) / 1000));
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}

export function formatRating(value) {
  if (!value) return '—';
  return `${Number(value).toFixed(1)}`;
}
