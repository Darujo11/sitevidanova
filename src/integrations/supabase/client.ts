import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://xuvhkvcmigxnqktgmnui.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_NMrZBNTwxcM0cBM_GfnUIQ_VuiZTHRv";

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    storage: localStorage,
    persistSession: true,
    autoRefreshToken: true,
  },
});
