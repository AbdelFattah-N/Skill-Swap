import { useState, useCallback } from 'react';

export const usePagination = (initialPage = 1, initialLimit = 10) => {
  const [page, setPage] = useState(initialPage);
  const [limit, setLimit] = useState(initialLimit);

  const resetPage = useCallback(() => {
    setPage(1);
  }, []);

  const handlePageChange = useCallback((nextPage) => {
    setPage(Math.max(1, nextPage));
  }, []);

  return {
    page,
    limit,
    setPage: handlePageChange,
    setLimit,
    resetPage,
  };
};
