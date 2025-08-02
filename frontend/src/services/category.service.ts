import { apiService } from './api';
import { Category, Subcategory, CategoryWithSubcategories } from '../types/category.types';
import { ApiResponse } from '../types/api.types';

class CategoryService {
  async getCategories(): Promise<Category[]> {
    const response = await apiService.get<ApiResponse<{ categories: Category[] }>>(
      '/categories'
    );
    return response.data.data!.categories;
  }

  async getSubcategories(categoryId?: number): Promise<Subcategory[]> {
    const params = categoryId ? { category_id: categoryId } : {};
    const response = await apiService.get<ApiResponse<{ subcategories: Subcategory[] }>>(
      '/categories/subcategories', 
      params
    );
    return response.data.data!.subcategories;
  }

  async getCategoriesWithSubcategories(): Promise<CategoryWithSubcategories[]> {
    const response = await apiService.get<ApiResponse<{ categories: CategoryWithSubcategories[] }>>(
      '/categories/with-subcategories'
    );
    return response.data.data!.categories;
  }
}

export const categoryService = new CategoryService();
