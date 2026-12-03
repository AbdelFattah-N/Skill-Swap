const parsePagination = (query = {}, options = {}) => {
  const {
    defaultLimit = 15,
    maxLimit = 100,
    defaultSort = { createdAt: -1 },
    allowedSortFields = ['createdAt', 'name', 'scheduledAt', 'rating', 'category', 'status'],
  } = options;

  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const rawLimit = parseInt(query.limit, 10);
  const limit = Math.min(maxLimit, Math.max(1, Number.isFinite(rawLimit) && rawLimit > 0 ? rawLimit : defaultLimit));
  const skip = (page - 1) * limit;

  let sort = defaultSort;
  if (typeof query.sort === 'string' && query.sort.trim()) {
    const rawSort = query.sort.trim();
    const isDesc = rawSort.startsWith('-');
    const field = isDesc ? rawSort.slice(1) : rawSort;
    if (allowedSortFields.includes(field)) {
      sort = { [field]: isDesc ? -1 : 1 };
    }
  }

  return { page, limit, skip, sort };
};

const buildPaginationMeta = (page, limit, total) => ({
  page,
  limit,
  total,
  totalPages: Math.max(1, Math.ceil(total / limit)),
});

module.exports = {
  parsePagination,
  buildPaginationMeta,
};
