import { PaginationQuery, PaginationMeta } from '../types';

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

export function parsePagination(query: PaginationQuery) {
  let page = parseInt(String(query.page || DEFAULT_PAGE), 10);
  let limit = parseInt(String(query.limit || DEFAULT_LIMIT), 10);

  if (isNaN(page) || page < 1) page = DEFAULT_PAGE;
  if (isNaN(limit) || limit < 1) limit = DEFAULT_LIMIT;
  if (limit > MAX_LIMIT) limit = MAX_LIMIT;

  const skip = (page - 1) * limit;

  return { page, limit, skip };
}

export function buildPaginatedResponse<T>(
  data: T[],
  page: number,
  limit: number,
  total: number
) {
  const pages = Math.ceil(total / limit);

  const meta: PaginationMeta = {
    page,
    limit,
    total,
    pages,
  };

  return {
    data,
    meta,
  };
}
