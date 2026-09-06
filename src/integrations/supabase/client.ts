import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://mnthnshklbowlhshvace.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_VTSvDl8iODGFmA9LTYZVKA_-eIFIxnZ";

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    storage: localStorage,
    persistSession: true,
    autoRefreshToken: true,
  },
});
