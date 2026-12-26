// Browser-safe Supabase configuration. Never put a Supabase Secret/service_role key here.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = "https://mofkqkphuaerecqxcjke.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_TlKuZf7G4OhiZcb9SPHteg_4cH8gdzs";

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
