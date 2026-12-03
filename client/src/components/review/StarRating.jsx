import React, { useState } from 'react';
import { Star } from 'lucide-react';
import './StarRating.css';

export const StarRating = ({
  rating = 0,
  onRatingChange,
  readOnly = false,
  size = 20,
  showNumber = false,
}) => {
  const [hoverRating, setHoverRating] = useState(0);

  const displayRating = hoverRating > 0 ? hoverRating : rating;

  return (
    <div className="star-rating" role={readOnly ? 'img' : 'radiogroup'} aria-label={`Rating: ${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => {
        const isFilled = displayRating >= star;
        const isHalf = !isFilled && displayRating >= star - 0.5;

        return (
          <button
            type="button"
            key={star}
            disabled={readOnly}
            onClick={() => {
              if (!readOnly && onRatingChange) {
                onRatingChange(star);
              }
            }}
            onMouseEnter={() => {
              if (!readOnly) {
                setHoverRating(star);
              }
            }}
            onMouseLeave={() => {
              if (!readOnly) {
                setHoverRating(0);
              }
            }}
            className={`star-rating__btn ${
              readOnly ? 'star-rating__btn--read-only' : 'star-rating__btn--interactive'
            }`}
            title={readOnly ? `${rating} stars` : `Rate ${star} star${star > 1 ? 's' : ''}`}
            aria-label={`${star} Star`}
          >
            <Star
              style={{ width: `${size}px`, height: `${size}px` }}
              className={`star-rating__icon ${
                isFilled || isHalf
                  ? 'star-rating__icon--filled'
                  : 'star-rating__icon--empty'
              }`}
            />
          </button>
        );
      })}

      {showNumber && (
        <span
          className="star-rating__number"
          style={{ fontSize: `${Math.max(12, size * 0.75)}px` }}
        >
          {Number(rating).toFixed(1)}
        </span>
      )}
    </div>
  );
};
