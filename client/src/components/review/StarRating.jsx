import React, { useState } from 'react';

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
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
      {[1, 2, 3, 4, 5].map((star) => {
        const isFilled = displayRating >= star;
        const isHalf = !isFilled && displayRating >= star - 0.5;

        return (
          <span
            key={star}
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
            style={{
              cursor: readOnly ? 'default' : 'pointer',
              color: isFilled || isHalf ? '#f59e0b' : '#d1d5db',
              fontSize: `${size}px`,
              lineHeight: 1,
              transition: 'transform 0.1s, color 0.1s',
              transform: !readOnly && hoverRating === star ? 'scale(1.2)' : 'none',
              userSelect: 'none',
            }}
            title={readOnly ? `${rating} stars` : `Rate ${star} star${star > 1 ? 's' : ''}`}
          >
            ★
          </span>
        );
      })}

      {showNumber && (
        <span
          style={{
            marginLeft: '6px',
            fontSize: `${Math.max(12, size * 0.75)}px`,
            fontWeight: 600,
            color: '#4b5563',
          }}
        >
          {Number(rating).toFixed(1)}
        </span>
      )}
    </div>
  );
};
