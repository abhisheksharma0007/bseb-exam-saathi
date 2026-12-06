import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { createClient } from '@supabase/supabase-js';

// Session tokens are kept in SecureStore (encrypted on device).
// Other, non-secret cached data may use AsyncStorage.
const SecureStorageAdapter = {
  getItem: (key: string) => SecureStore.getItemAsync(key),
  setItem: (key: string, value: string) => SecureStore.setItemAsync(key, value),
  removeItem: (key: string) => SecureStore.deleteItemAsync(key),
};

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL ?? 'https://examssaathi.com/supabase';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey || supabaseAnonKey === 'PASTE_PUBLISHABLE_KEY_HERE') {
  // Fail loudly in development so a missing .env is never mistaken for a server bug.
  // Do NOT paste a secret key here to silence this error.
  console.warn(
    '[Exam Saathi] Missing EXPO_PUBLIC_SUPABASE_URL / EXPO_PUBLIC_SUPABASE_ANON_KEY. Copy .env.example to .env and fill the publishable key from the Supabase dashboard.',
  );
}

export const supabase = createClient(supabaseUrl ?? '', supabaseAnonKey ?? '', {
  auth: {
    storage: SecureStorageAdapter as any,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// AsyncStorage is exported for non-secret preferences (board, class, medium) only.
export { AsyncStorage };
