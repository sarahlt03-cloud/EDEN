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
const SUPABASE_ANON_KEY = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const SERVICE_ROLE_KEY = env.SUPABASE_SERVICE_ROLE_KEY;
const SITE_URL = env.NEXT_PUBLIC_SITE_URL || "http://localhost:3010";

console.log("\n=== EDEN SAAS - Setup Check ===\n");

if (!SUPABASE_URL || !SUPABASE_ANON_KEY || !SERVICE_ROLE_KEY) {
  console.error("❌ Missing environment variables:");
  if (!SUPABASE_URL) console.error("   - NEXT_PUBLIC_SUPABASE_URL");
  if (!SUPABASE_ANON_KEY) console.error("   - NEXT_PUBLIC_SUPABASE_ANON_KEY");
  if (!SERVICE_ROLE_KEY) console.error("   - SUPABASE_SERVICE_ROLE_KEY");
  process.exit(1);
}

console.log("✅ Environment variables configured:");
console.log(`   SUPABASE_URL: ${SUPABASE_URL}`);
console.log(`   SITE_URL: ${SITE_URL}`);
console.log(`   Callback URL: ${SITE_URL}/auth/callback\n`);

const admin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

async function checkSetup() {
  try {
    console.log("Checking Supabase connection...");
    const { data: users, error: usersError } = await admin.auth.admin.listUsers();

    if (usersError) {
      console.error(`❌ Connection failed: ${usersError.message}`);
      return;
    }

    console.log(`✅ Connected to Supabase`);
    console.log(`   Total users: ${users.users.length}\n`);

    if (users.users.length > 0) {
      console.log("User list:");
      users.users.forEach((user) => {
        console.log(`   - ${user.email} (${user.id})`);
      });
    } else {
      console.log("⚠️  No users found. Run the setup API first.");
    }

    console.log("\nChecking profiles table...");
    const { data: profiles, error: profilesError } = await admin
      .from("profiles")
      .select("*");

    if (profilesError) {
      console.error(`❌ Could not access profiles table: ${profilesError.message}`);
      return;
    }

    console.log(`✅ Profiles table accessible`);
    console.log(`   Total profiles: ${profiles.length}\n`);

    if (profiles.length > 0) {
      console.log("Profile list:");
      profiles.forEach((profile) => {
        console.log(
          `   - ${profile.full_name || "Unknown"} (${profile.username || profile.id}) - Role: ${profile.role}, Active: ${profile.active}`,
        );
      });
    }

    console.log("\n=== Setup Check Complete ===\n");
  } catch (error) {
    console.error(`❌ Error: ${error.message}`);
    process.exit(1);
  }
}

checkSetup();
