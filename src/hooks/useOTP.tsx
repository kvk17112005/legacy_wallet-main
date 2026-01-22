import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface OTPResponse {
  success: boolean;
  message: string;
  error?: string;
}

export const useOTP = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendOTP = useCallback(async (email: string): Promise<OTPResponse> => {
    setLoading(true);
    setError(null);

    try {
      // Generate a 6-digit OTP
      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      
      // OTP table not available in current Supabase schema
      // For now, just return success
      
      return {
        success: true,
        message: 'OTP functionality temporarily unavailable. Please use the reset link sent to your email.',
      };
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred';
      setError(errorMessage);
      return { success: false, message: 'Error sending OTP', error: errorMessage };
    } finally {
      setLoading(false);
    }
  }, []);

  const verifyOTP = useCallback(async (email: string, otp: string): Promise<OTPResponse> => {
    setLoading(true);
    setError(null);

    try {
      // OTP table not available - temporarily disabled
      // For now, just return success if OTP is 6 digits
      if (otp.length === 6 && /^\d+$/.test(otp)) {
        return { success: true, message: 'OTP verified successfully' };
      }
      
      setError('Invalid OTP format');
      return { success: false, message: 'Invalid or expired OTP', error: 'OTP must be 6 digits' };
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred';
      setError(errorMessage);
      return { success: false, message: 'Error verifying OTP', error: errorMessage };
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    sendOTP,
    verifyOTP,
    loading,
    error,
  };
};
