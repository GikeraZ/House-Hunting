import { createClient } from '@supabase/supabase-js';
import { supabaseConfig } from './index.js';

const isConfigured = (value) =>
  Boolean(value && !/^(your[_-]|change[_-]?me|replace[_-]?me|placeholder)/i.test(value));

export const storageConfigured = [
  supabaseConfig.url,
  supabaseConfig.serviceRoleKey,
  supabaseConfig.bucket
].every(isConfigured);

export const supabase = storageConfigured
  ? createClient(supabaseConfig.url, supabaseConfig.serviceRoleKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false
      }
    })
  : null;

export { supabaseConfig };
