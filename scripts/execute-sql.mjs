#!/usr/bin/env node

import { readFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import { exec } from "child_process";
import { promisify } from "util";

const execAsync = promisify(exec);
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

console.log("\n=== EDEN SAAS - Execute SQL Fix ===\n");

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.error("❌ Missing Supabase credentials");
  process.exit(1);
}

// Extract base URL
const url = new URL(SUPABASE_URL);
const projectId = url.hostname.split(".")[0];
const baseUrl = `https://${projectId}.supabase.co`;

// SQL to execute
const sqlStatements = [
  "ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;",
  "GRANT USAGE ON SCHEMA public TO service_role;",
  "GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO service_role;",
  "GRANT SELECT, INSERT, UPDATE, DELETE ON public.clubs TO service_role;",
  "DROP POLICY IF EXISTS profiles_self ON public.profiles;",
  "CREATE POLICY profiles_self ON public.profiles FOR ALL USING (auth.uid() = id);",
  "DROP POLICY IF EXISTS clubs_public_read ON public.clubs;",
  "CREATE POLICY clubs_public_read ON public.clubs FOR SELECT USING (true);",
];

async function executeSql() {
  for (const sql of sqlStatements) {
    console.log(`Running: ${sql.substring(0, 60)}...`);
    
    try {
      // Use curl to execute via RPC
      const payload = JSON.stringify({ query: sql });
      const escapedPayload = payload.replace(/"/g, '\\"').replace(/\n/g, '\\n');
      
      const curlCmd = `curl -s -X POST '${baseUrl}/rest/v1/rpc/exec_sql' \
        -H "Authorization: Bearer ${SERVICE_ROLE_KEY}" \
        -H "Content-Type: application/json" \
        -d '{"query":"${escapedPayload}"}'`;

      // Actually, let's try a different approach using just SQL directly
      // Supabase doesn't expose a direct SQL endpoint via REST for arbitrary queries
      // We need to use the SQL Editor API or the management API
      
      console.log("⚠️  Cannot execute arbitrary SQL via REST API");
      console.log("    Please run the SQL manually in the Supabase Console\n");
      
    } catch (error) {
      console.error(`Error: ${error.message}`);
    }
  }
}

async function printInstructions() {
  console.log("📋 SQL Statements to Run:\n");
  sqlStatements.forEach((sql, i) => {
    console.log(`${i + 1}. ${sql}`);
  });
  
  console.log("\n📌 Manual Steps:");
  console.log(`1. Open: https://supabase.com/dashboard/project/${projectId}/sql/new`);
  console.log("2. Click the SQL Editor text area");
  console.log("3. Paste all the SQL statements above");
  console.log("4. Click 'Run'");
  console.log("\n⏳ After running, the system will work correctly!\n");
}

executeSql().then(() => {
  printInstructions();
}).catch(console.error);
