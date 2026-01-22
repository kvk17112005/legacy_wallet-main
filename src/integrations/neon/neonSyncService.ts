import { supabase } from '@/integrations/supabase/client';

/**
 * Service to sync users from Supabase Auth to NEON database
 * Note: Supabase and Neon are SEPARATE databases
 * Uses Supabase Edge Function to securely sync to Neon
 */

export const neonSyncService = {
  /**
   * Sync user from Supabase to Neon after signup/login
   */
  async syncUserToNeon(userId: string, email: string, fullName?: string) {
    try {
      console.log('🔄 Starting Neon sync for:', email);

      // Get Supabase URL and anon key
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

      if (!supabaseUrl) {
        console.error('❌ VITE_SUPABASE_URL not configured');
        return { error: 'Supabase URL not configured' };
      }

      if (!supabaseKey) {
        console.error('❌ VITE_SUPABASE_PUBLISHABLE_KEY not configured');
        return { error: 'Supabase key not configured' };
      }

      // Get current session for authorization
      const { data: { session } } = await supabase.auth.getSession();
      
      // Call Supabase Edge Function to sync to Neon
      const functionUrl = `${supabaseUrl}/functions/v1/sync-user-to-neon`;
      
      const response = await fetch(functionUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session?.access_token || supabaseKey}`,
          'apikey': supabaseKey,
        },
        body: JSON.stringify({
          userId,
          email,
          fullName: fullName || '',
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
        console.error('❌ Neon sync failed:', errorData);
        return { error: errorData.error || `HTTP ${response.status}` };
      }

      const data = await response.json();
      console.log('✅ User synced to Neon:', email);
      return { success: true, data };
    } catch (err) {
      console.error('❌ Sync error:', err);
      return { error: err instanceof Error ? err.message : 'Sync failed' };
    }
  },

  /**
   * Sync on signup
   */
  async syncOnSignup(userId: string, email: string, fullName: string) {
    console.log('📝 Syncing new signup to Neon...');
    return this.syncUserToNeon(userId, email, fullName);
  },

  /**
   * Sync on login
   */
  async syncOnLogin(userId: string, email: string) {
    console.log('🔑 Syncing login to Neon...');
    return this.syncUserToNeon(userId, email);
  },

  /**
   * Verify sync worked
   */
  async verifySyncSuccess(userId: string) {
    try {
      const response = await fetch(`/api/verify-neon-user?userId=${userId}`);
      
      if (!response.ok) {
        return { exists: false, error: 'Verification failed' };
      }

      const data = await response.json();
      return { exists: data.exists, data: data.user };
    } catch (err) {
      return { exists: false, error: 'Verification failed' };
    }
  },
};

export default neonSyncService;
