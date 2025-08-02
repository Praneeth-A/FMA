export interface Category {
  id: number;
  name: string;
}

export interface Subcategory {
  id: number;
  category_id: number;
  name: string;
  color: string;
}

export interface CategoryWithSubcategories {
  id: number;
  name: string;
  subcategories: Subcategory[];
}
