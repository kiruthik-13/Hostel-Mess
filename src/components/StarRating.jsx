import { useState } from 'react';
import { Star } from 'lucide-react';

export function Stars({ value, size = 'md' }) {
  const rating = Math.round(Number(value) || 0);
  const dimension = size === 'sm' ? 'h-3.5 w-3.5' : size === 'lg' ? 'h-6 w-6' : 'h-4 w-4';
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`${dimension} ${
            star <= rating ? 'fill-royal text-royal' : 'text-mauve/60'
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
  const dimension = size === 'sm' ? 'h-5 w-5' : 'h-8 w-8';
  const labels = ['', 'Poor', 'Fair', 'Good', 'Great', 'Excellent'];

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex items-center gap-1" onMouseLeave={() => setHovered(0)}>
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => onChange(star)}
            onMouseEnter={() => setHovered(star)}
            className="rounded-lg p-1 transition duration-200 hover:scale-110 hover:-translate-y-0.5 active:scale-90 focus:outline-none focus:ring-2 focus:ring-sky/60"
            aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
          >
            <Star
              className={`${dimension} transition-colors ${
                star <= shown
                  ? 'fill-royal text-royal'
                  : 'text-mauve/60 hover:text-azure'
              }`}
            />
          </button>
        ))}
      </div>
      <span key={shown} className="animate-fade-in text-sm font-semibold text-ink/60">
        {shown ? labels[shown] : 'Select rating'}
      </span>
    </div>
  );
}
