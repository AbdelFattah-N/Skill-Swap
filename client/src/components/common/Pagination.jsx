import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from './Button';
import './Pagination.css';

export const Pagination = ({
  page = 1,
  totalPages = 1,
  total = 0,
  limit = 10,
  onPageChange,
  disabled = false,
  itemLabel = 'items',
}) => {
  if (totalPages <= 1 && total <= limit) {
    return null;
  }

  const startItem = total === 0 ? 0 : (page - 1) * limit + 1;
  const endItem = Math.min(page * limit, total);

  return (
    <div className="pagination" role="navigation" aria-label="Pagination">
      <div className="pagination__info">
        Showing <strong>{startItem}</strong> to <strong>{endItem}</strong> of{' '}
        <strong>{total}</strong> {itemLabel}
      </div>

      <div className="pagination__controls">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={page <= 1 || disabled}
          onClick={() => onPageChange(page - 1)}
          aria-label="Previous page"
        >
          <ChevronLeft style={{ width: '0.875rem', height: '0.875rem' }} />
          Previous
        </Button>

        <span className="pagination__page-indicator">
          Page {page} of {totalPages}
        </span>

        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={page >= totalPages || disabled}
          onClick={() => onPageChange(page + 1)}
          aria-label="Next page"
        >
          Next
          <ChevronRight style={{ width: '0.875rem', height: '0.875rem' }} />
        </Button>
      </div>
    </div>
  );
};
