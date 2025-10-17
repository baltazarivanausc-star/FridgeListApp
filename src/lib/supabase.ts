import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://nqilmzmlukrvcbknwzts.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5xaWxtem1sdWtydmNia253enRzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjA0MTY2MDEsImV4cCI6MjA3NTk5MjYwMX0.pb1go9IDQfpn9GEq8VC_yRFy5tdoI2CbwEx85-Xbb08';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Database types
export interface InventoryItem {
  id: string;
  user_id: string;
  name: string;
  icon: string;
  category: string;
  added_date: string;
  added_time: string;
  created_at?: string;
  updated_at?: string;
}

export interface ShoppingListItem {
  id: string;
  user_id: string;
  name: string;
  icon: string;
  date_added: string;
  created_at?: string;
  updated_at?: string;
}

export interface HistoryEntry {
  id: string;
  user_id: string;
  action: 'added' | 'removed' | 'purchased';
  item_name: string;
  icon: string;
  category: string;
  date: string;
  time: string;
  timestamp: number;
  created_at?: string;
}

export interface Suggestion {
  id: string;
  user_id: string;
  message: string;
  icon: string;
  dismissed: boolean;
  created_at?: string;
}

// Helper functions for database operations
export const db = {
  // Inventory operations
  async getInventoryItems(userId: string) {
    const { data, error } = await supabase
      .from('inventory_items')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  },

  async addInventoryItem(userId: string, item: Omit<InventoryItem, 'id' | 'user_id' | 'created_at' | 'updated_at'>) {
    const { data, error } = await supabase
      .from('inventory_items')
      .insert({ ...item, user_id: userId })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async removeInventoryItem(itemId: string) {
    const { error } = await supabase
      .from('inventory_items')
      .delete()
      .eq('id', itemId);

    if (error) throw error;
  },

  // Shopping list operations
  async getShoppingListItems(userId: string) {
    const { data, error } = await supabase
      .from('shopping_list')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  },

  async addShoppingListItem(userId: string, item: Omit<ShoppingListItem, 'id' | 'user_id' | 'created_at' | 'updated_at'>) {
    const { data, error } = await supabase
      .from('shopping_list')
      .insert({ ...item, user_id: userId })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async removeShoppingListItem(itemId: string) {
    const { error } = await supabase
      .from('shopping_list')
      .delete()
      .eq('id', itemId);

    if (error) throw error;
  },

  // History operations
  async getHistory(userId: string) {
    const { data, error } = await supabase
      .from('history')
      .select('*')
      .eq('user_id', userId)
      .order('timestamp', { ascending: false });

    if (error) throw error;
    return data;
  },

  async addHistoryEntry(userId: string, entry: Omit<HistoryEntry, 'id' | 'user_id' | 'created_at'>) {
    const { data, error } = await supabase
      .from('history')
      .insert({ ...entry, user_id: userId })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Suggestions operations
  async getSuggestions(userId: string) {
    const { data, error } = await supabase
      .from('suggestions')
      .select('*')
      .eq('user_id', userId)
      .eq('dismissed', false)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  },

  async addSuggestion(userId: string, suggestion: Omit<Suggestion, 'id' | 'user_id' | 'dismissed' | 'created_at'>) {
    const { data, error } = await supabase
      .from('suggestions')
      .insert({ ...suggestion, user_id: userId })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async dismissSuggestion(suggestionId: string) {
    const { error } = await supabase
      .from('suggestions')
      .update({ dismissed: true })
      .eq('id', suggestionId);

    if (error) throw error;
  },

  async deleteSuggestion(suggestionId: string) {
    const { error } = await supabase
      .from('suggestions')
      .delete()
      .eq('id', suggestionId);

    if (error) throw error;
  }
};
