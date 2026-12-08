import { useState } from 'react';
import { Star } from 'lucide-react';

export function Stars({ value, size = 'md' }) {
  const rating = Math.round(Number(value) || 0);
  const dimension = size === 'sm' ? 'h-3.5 w-3.5' : size === 'lg' ? 'h-5 w-5' : 'h-4 w-4';
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`${dimension} ${
            star <= rating ? 'fill-amber-400 text-amber-400' : 'fill-transparent text-ink/20'
          }`}
        />
      ))}
    </span>
  );
}

export default function StarRating({ value, onChange, size = 'lg' }) {
  const [hovered, setHovered] = useState(0);
  const rating = Number(value) || 0;
  const shown = hovered || rating;
  const dimension = size === 'sm' ? 'h-5 w-5' : 'h-7 w-7';
  const labels = ['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent'];

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex items-center gap-0.5" onMouseLeave={() => setHovered(0)}>
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => onChange(star)}
            onMouseEnter={() => setHovered(star)}
            className="rounded p-0.5 transition-colors focus:outline-none focus:ring-2 focus:ring-azure/30"
            aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
          >
            <Star
              className={`${dimension} transition-colors ${
                star <= shown
                  ? 'fill-amber-400 text-amber-400'
                  : 'fill-transparent text-ink/20 hover:text-amber-300'
              }`}
            />
          </button>
        ))}
      </div>
      <span className="text-sm text-ink/55">{shown ? labels[shown] : 'Select a rating'}</span>
    </div>
  );
}
