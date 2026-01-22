import { supabase } from '@/integrations/supabase/client';

/**
 * Database service for managing queries to Neon PostgreSQL database via Supabase
 */

export const dbService = {
  // Wills management
  async createWill(userId: string, willData: Record<string, unknown>) {
    const { data, error } = await supabase
      .from('wills')
      .insert([
        {
          user_id: userId,
          ...willData,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      ])
      .select();

    return { data: data?.[0], error };
  },

  async getWills(userId: string) {
    const { data, error } = await supabase
      .from('wills')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    return { data, error };
  },

  async getWillById(willId: string, userId: string) {
    const { data, error } = await supabase
      .from('wills')
      .select('*')
      .eq('id', willId)
      .eq('user_id', userId)
      .single();

    return { data, error };
  },

  async updateWill(willId: string, userId: string, updates: Record<string, unknown>) {
    const { data, error } = await supabase
      .from('wills')
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq('id', willId)
      .eq('user_id', userId)
      .select();

    return { data: data?.[0], error };
  },

  async deleteWill(willId: string, userId: string) {
    const { error } = await supabase
      .from('wills')
      .delete()
      .eq('id', willId)
      .eq('user_id', userId);

    return { error };
  },

  // Assets management
  async createAsset(userId: string, assetData: Record<string, unknown>) {
    const { data, error } = await supabase
      .from('assets')
      .insert([
        {
          user_id: userId,
          ...assetData,
          created_at: new Date().toISOString(),
        },
      ])
      .select();

    return { data: data?.[0], error };
  },

  async getAssets(userId: string) {
    const { data, error } = await supabase
      .from('assets')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    return { data, error };
  },

  async updateAsset(assetId: string, userId: string, updates: Record<string, unknown>) {
    const { data, error } = await supabase
      .from('assets')
      .update(updates)
      .eq('id', assetId)
      .eq('user_id', userId)
      .select();

    return { data: data?.[0], error };
  },

  async deleteAsset(assetId: string, userId: string) {
    const { error } = await supabase
      .from('assets')
      .delete()
      .eq('id', assetId)
      .eq('user_id', userId);

    return { error };
  },

  // Recipients management
  async createRecipient(userId: string, recipientData: Record<string, unknown>) {
    const { data, error } = await supabase
      .from('recipients')
      .insert([
        {
          user_id: userId,
          ...recipientData,
          created_at: new Date().toISOString(),
        },
      ])
      .select();

    return { data: data?.[0], error };
  },

  async getRecipients(userId: string) {
    const { data, error } = await supabase
      .from('recipients')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    return { data, error };
  },

  async updateRecipient(recipientId: string, userId: string, updates: Record<string, unknown>) {
    const { data, error } = await supabase
      .from('recipients')
      .update(updates)
      .eq('id', recipientId)
      .eq('user_id', userId)
      .select();

    return { data: data?.[0], error };
  },

  async deleteRecipient(recipientId: string, userId: string) {
    const { error } = await supabase
      .from('recipients')
      .delete()
      .eq('id', recipientId)
      .eq('user_id', userId);

    return { error };
  },

  // User profiles
  async getUserProfile(userId: string) {
    const { data, error } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', userId)
      .single();

    return { data, error };
  },

  async updateUserProfile(userId: string, updates: Record<string, unknown>) {
    const { data, error } = await supabase
      .from('user_profiles')
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq('id', userId)
      .select();

    return { data: data?.[0], error };
  },

  // Media storage (audio/video files)
  async uploadMedia(bucket: string, path: string, file: File) {
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(path, file, {
        cacheControl: '3600',
        upsert: false,
      });

    return { data, error };
  },

  async getMediaUrl(bucket: string, path: string) {
    const { data } = supabase.storage.from(bucket).getPublicUrl(path);
    return data.publicUrl;
  },

  async deleteMedia(bucket: string, path: string) {
    const { error } = await supabase.storage
      .from(bucket)
      .remove([path]);

    return { error };
  },
};

export default dbService;
