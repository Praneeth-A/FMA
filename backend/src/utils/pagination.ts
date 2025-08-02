import { PaginationQuery } from '../models/pagination.model';

export const getPaginationParams = (query: PaginationQuery) => {
  const page = Math.max(1, parseInt(query.page || '1'));
  const limit = Math.min(100, Math.max(1, parseInt(query.limit || '10')));
  const offset = (page - 1) * limit;

  return { page, limit, offset };
};

export const buildPaginationResponse = (
  data: any[],
  totalItems: number,
  page: number,
  limit: number
) => {
  const totalPages = Math.ceil(totalItems / limit);
  
  return {
    data,
    pagination: {
      current_page: page,
      total_pages: totalPages,
      total_items: totalItems,
      items_per_page: limit,
      has_next: page < totalPages,
      has_previous: page > 1,
    },
  };
};
