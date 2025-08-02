export interface PaginationQuery {
  page?: string;
  limit?: string;
  from_date?: string;
  to_date?: string;
  category_id?: string;
  subcategory_id?: string;
}


export interface PaginationResponse<T> {
  data: T[];
  pagination: {
    current_page: number;
    total_pages: number;
    total_items: number;
    items_per_page: number;
    has_next: boolean;
    has_previous: boolean;
  };
}
