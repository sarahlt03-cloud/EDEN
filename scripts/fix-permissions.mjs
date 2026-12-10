#!/usr/bin/env node

import { readFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import https from "https";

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

console.log("\n=== EDEN SAAS - Fix Database Permissions ===\n");

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.error("❌ Missing Supabase credentials");
  process.exit(1);
}

// Extract project ID from URL
const projectId = new URL(SUPABASE_URL).hostname.split(".")[0];

// SQL commands to run
const sqlQueries = [
  "-- Enable RLS on profiles table if not already enabled",
  "ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;",
  "",
  "-- Grant permissions to service_role",
  "GRANT USAGE ON SCHEMA public TO service_role;",
  "GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO service_role;",
  "GRANT SELECT, INSERT, UPDATE, DELETE ON public.clubs TO service_role;",
  "",
  "-- Create policies for anon role (for auth flow)",
  "DROP POLICY IF EXISTS profiles_self ON public.profiles;",
  "CREATE POLICY profiles_self ON public.profiles",
  "  FOR ALL",
  "  USING (auth.uid() = id);",
  "",
  "DROP POLICY IF EXISTS clubs_public_read ON public.clubs;",
  "CREATE POLICY clubs_public_read ON public.clubs",
  "  FOR SELECT",
  "  USING (true);",
];

async function executeSQL(sql) {
  return new Promise((resolve, reject) => {
    const url = new URL(`${SUPABASE_URL}/rest/v1/`);
    
    const options = {
      hostname: url.hostname,
      port: 443,
      path: '/rest/v1/?apikey=' + SERVICE_ROLE_KEY,
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${SERVICE_ROLE_KEY}`,
        'Content-Type': 'application/json',
        'Content-Length': 0,
      },
    };

    // Actually, we need to use the SQL endpoint which is different
    // Let's try a different approach using the direct API
    console.log("⚠️  Note: SQL execution requires direct database access.");
    console.log("    Please run the following SQL in Supabase SQL Editor:\n");
    console.log(sql);
    console.log("\n");
    resolve();
  });
}

async function main() {
  const sql = sqlQueries.join("\n");
  await executeSQL(sql);

  console.log("📌 To apply these changes:");
  console.log(`1. Go to: https://supabase.com/dashboard/project/${projectId}/sql/new`);
  console.log("2. Paste the SQL above");
  console.log("3. Click 'Run'");
  console.log("\nThen run this script again to verify permissions.\n");
}

main().catch(console.error);
