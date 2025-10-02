import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Types for Supabase tables
export interface MenuCategory {
  id: string;
  name: string;
  created_at: string;
}

export interface MenuItemDB {
  id: string;
  name: string;
  price: number;
  category_id: string;
  gst_applicable: boolean;
  created_at: string;
  is_active: boolean;
  menu_categories?: MenuCategory;
}

export class SupabaseMenuService {
  // Get all active menu items with categories
  async getMenuItems() {
    const { data, error } = await supabase
      .from('menu_items')
      .select(`
        *,
        category:menu_categories!menu_items_category_id_fkey(name)
      `)
      .eq('is_active', true)
      .order('name');

    if (error) {
      console.error('Error fetching menu items:', error);
      throw error;
    }

    return data || [];
  }

  // Get all categories
  async getCategories() {
    const { data, error } = await supabase
      .from('menu_categories')
      .select('*')
      .order('name');

    if (error) {
      console.error('Error fetching categories:', error);
      throw error;
    }

    return data || [];
  }

  // Add new menu item
  async addMenuItem(item: {
    name: string;
    price: number;
    category: string;
    description?: string;
  }) {
    // First, get or create the category
    let categoryId: string;
    
    const { data: existingCategory } = await supabase
      .from('menu_categories')
      .select('id')
      .eq('name', item.category)
      .single();

    if (existingCategory) {
      categoryId = existingCategory.id;
    } else {
      const { data: newCategory, error: categoryError } = await supabase
        .from('menu_categories')
        .insert({ name: item.category })
        .select('id')
        .single();

      if (categoryError) {
        console.error('Error creating category:', categoryError);
        throw categoryError;
      }

      categoryId = newCategory.id;
    }

    // Insert the menu item
    const { data, error } = await supabase
      .from('menu_items')
      .insert({
        name: item.name,
        price: item.price,
        category_id: categoryId,
        gst_applicable: true,
        is_active: true
      })
      .select(`
        *,
        category:menu_categories!menu_items_category_id_fkey(name)
      `)
      .single();

    if (error) {
      console.error('Error adding menu item:', error);
      throw error;
    }

    return data;
  }

  // Update menu item
  async updateMenuItem(id: string, updates: {
    name?: string;
    price?: number;
    category?: string;
    description?: string;
  }) {
    let categoryId: string | undefined;

    // If category is being updated, get or create it
    if (updates.category) {
      const { data: existingCategory } = await supabase
        .from('menu_categories')
        .select('id')
        .eq('name', updates.category)
        .single();

      if (existingCategory) {
        categoryId = existingCategory.id;
      } else {
        const { data: newCategory, error: categoryError } = await supabase
          .from('menu_categories')
          .insert({ name: updates.category })
          .select('id')
          .single();

        if (categoryError) {
          console.error('Error creating category:', categoryError);
          throw categoryError;
        }

        categoryId = newCategory.id;
      }
    }

    const updateData: any = {};
    if (updates.name) updateData.name = updates.name;
    if (updates.price) updateData.price = updates.price;
    if (categoryId) updateData.category_id = categoryId;

    const { data, error } = await supabase
      .from('menu_items')
      .update(updateData)
      .eq('id', id)
      .select(`
        *,
        category:menu_categories!menu_items_category_id_fkey(name)
      `)
      .single();

    if (error) {
      console.error('Error updating menu item:', error);
      throw error;
    }

    return data;
  }

  // Soft delete menu item (set is_active = false)
  async deleteMenuItem(id: string) {
    const { error } = await supabase
      .from('menu_items')
      .update({ is_active: false })
      .eq('id', id);

    if (error) {
      console.error('Error deleting menu item:', error);
      throw error;
    }

    return true;
  }
}

export const supabaseMenuService = new SupabaseMenuService();