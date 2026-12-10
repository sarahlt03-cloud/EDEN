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
const password = process.argv[2];

console.log("\n=== EDEN SAAS - Set Admin Password ===\n");

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.error("❌ Missing Supabase credentials");
  process.exit(1);
}

if (!password || password.length < 12) {
  console.error("❌ Password must be at least 12 characters");
  process.exit(1);
}

const admin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

async function setPassword() {
  try {
    console.log("1️⃣  Getting user...");
    const { data: users, error: usersError } = await admin.auth.admin.listUsers();

    if (usersError || !users.users.length) {
      console.error("❌ No users found");
      return;
    }

    const user = users.users[0];
    console.log(`✅ Found user: ${user.email}\n`);

    console.log("2️⃣  Setting password...");
    const { error: pwError } = await admin.auth.admin.updateUserById(user.id, {
      password,
      email_confirm: true,
    });

    if (pwError) {
      console.error(`❌ Failed to set password: ${pwError.message}`);
      return;
    }

    console.log(`✅ Password set successfully!\n`);
    console.log("🔐 Login credentials:");
    console.log(`   Username: edenadmin`);
    console.log(`   Password: ${password}\n`);
    console.log("👉 Go to: http://localhost:3010/login\n");
  } catch (error) {
    console.error(`❌ Error: ${error.message}`);
    process.exit(1);
  }
}

setPassword();
