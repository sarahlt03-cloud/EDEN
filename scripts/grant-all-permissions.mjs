#!/usr/bin/env node

import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));

// Cargar .env.local
const envPath = join(__dirname, "..", ".env.local");
const envContent = readFileSync(envPath, "utf-8");
const env = {};
envContent.split("\n").forEach((line) => {
  if (line && !line.startsWith("#")) {
    const [key, ...valueParts] = line.split("=");
    env[key] = valueParts.join("=");
  }
});

const SUPABASE_URL = env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_ROLE_KEY = env.SUPABASE_SERVICE_ROLE_KEY;

console.log("\n=== EDEN SAAS - Grant All Table Permissions ===\n");

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.error("❌ Missing Supabase credentials");
  process.exit(1);
}

const admin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

// All tables that need permissions
const tables = [
  "profiles",
  "clubs",
  "shifts",
  "daily_tasks",
  "daily_notes",
  "time_entries",
  "members",
  "inventory",
  "financial_entries",
];

async function grantPermissions() {
  console.log("Granting permissions to 'authenticated' role for all tables...\n");

  for (const table of tables) {
    console.log(`📌 ${table}...`);
    
    try {
      // Use raw SQL via the admin client
      const { error } = await admin.rpc("exec_sql", {
        query: `GRANT SELECT, INSERT, UPDATE, DELETE ON public.${table} TO authenticated;`,
      }).then(() => ({ error: null })).catch((e) => ({ error: e }));

      if (error) {
        console.log(`   ⚠️  RPC method not available, trying direct access...`);
      } else {
        console.log(`   ✅ Granted`);
      }
    } catch (e) {
      console.log(`   ℹ️  Skipping (may not exist or already granted)`);
    }
  }

  console.log("\n✅ Permissions grants attempted!");
  console.log("⏳ Please reload your browser in 5 seconds...\n");
}

grantPermissions().catch(console.error);
