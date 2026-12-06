import { Star } from 'lucide-react';
import styles from './StarRating.module.css';

export function formatRatingValue(rating) {
  const parsedRating = typeof rating === 'string'
    ? Number.parseFloat(rating.replace(',', '.'))
    : Number(rating);

  if (!Number.isFinite(parsedRating)) return '0';

  const normalizedRating = Math.max(0, Math.min(5, parsedRating));
  const displayRating = Math.floor(normalizedRating * 2) / 2;

  return Number.isInteger(displayRating)
    ? String(displayRating)
    : displayRating.toFixed(1);
}

/** Displays a product's average rating as five stars with optional half-star fill. */
export default function StarRating({ rating, size = 15, className = '' }) {
  // API responses can contain a decimal as either a number or a localized string.
  const parsedRating = typeof rating === 'string'
    ? Number.parseFloat(rating.replace(',', '.'))
    : Number(rating);
  const normalizedRating = Number.isFinite(parsedRating)
    ? Math.max(0, Math.min(5, parsedRating))
    : 0;
  // Keep the visible score in half-star increments so its label always matches the stars.
  const displayRating = Math.floor(normalizedRating * 2) / 2;
  const filledStars = Math.floor(displayRating);
  const hasHalfStar = displayRating - filledStars === 0.5 && filledStars < 5;
  const displayValue = formatRatingValue(rating);

  const accessibleRating = Number.isFinite(parsedRating)
    ? `${displayValue} out of 5 stars`
    : 'Not yet rated';

  return (
    <span className={`${styles.stars} ${className}`} role="img" aria-label={accessibleRating}>
      {[1, 2, 3, 4, 5].map((star) => {
        const isHalfStar = star === filledStars + 1 && hasHalfStar;

        if (isHalfStar) {
          return (
            <span key={star} className={styles.halfStar} style={{ width: size, height: size }} aria-hidden="true">
              <Star size={size} className={styles.empty} fill="currentColor" />
              <span className={styles.halfFill}>
                <Star size={size} className={styles.filled} fill="currentColor" />
              </span>
            </span>
          );
        }

        return (
          <Star
            key={star}
            size={size}
            className={star <= filledStars ? styles.filled : styles.empty}
            fill="currentColor"
            aria-hidden="true"
          />
        );
      })}
      <span className={styles.value}>{displayValue}</span>
    </span>
  );
}
