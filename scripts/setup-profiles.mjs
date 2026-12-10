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

console.log("\n=== EDEN SAAS - Setup Profiles ===\n");

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.error("❌ Missing Supabase credentials");
  process.exit(1);
}

const admin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

async function setupProfiles() {
  try {
    // 1. Obtener el usuario
    console.log("1️⃣  Getting user...");
    const { data: users, error: usersError } = await admin.auth.admin.listUsers();

    if (usersError || !users.users.length) {
      console.error("❌ No users found");
      return;
    }

    const user = users.users[0];
    console.log(`✅ Found user: ${user.email} (ID: ${user.id})\n`);

    // 2. Crear perfil
    console.log("2️⃣  Creating profile...");
    const { error: profileError, data: profile } = await admin
      .from("profiles")
      .upsert(
        {
          id: user.id,
          username: "edenadmin",
          full_name: user.user_metadata?.full_name || user.email?.split("@")[0] || "Admin",
          role: "superadmin",
          active: true,
        },
        { onConflict: "id" }
      )
      .select();

    if (profileError) {
      console.error(`❌ Profile creation failed: ${profileError.message}`);
      console.error(`   Details: ${JSON.stringify(profileError)}`);
      return;
    }

    console.log(`✅ Profile created successfully`);
    console.log(`   Username: edenadmin`);
    console.log(`   Role: superadmin`);
    console.log(`   Active: true\n`);

    // 3. Verificar
    console.log("3️⃣  Verifying...");
    const { data: profiles, error: verifyError } = await admin
      .from("profiles")
      .select("*")
      .eq("id", user.id);

    if (verifyError) {
      console.error(`❌ Verification failed: ${verifyError.message}`);
      return;
    }

    console.log(`✅ Profile verified`);
    if (profiles.length > 0) {
      const p = profiles[0];
      console.log(`   ID: ${p.id}`);
      console.log(`   Username: ${p.username}`);
      console.log(`   Full Name: ${p.full_name}`);
      console.log(`   Role: ${p.role}`);
      console.log(`   Active: ${p.active}`);
    }

    console.log("\n✅ Setup complete!\n");
    console.log("Next steps:");
    console.log("1. Go to http://localhost:3010/login");
    console.log("2. Enter username: edenadmin");
    console.log("3. Enter your password");
    console.log("\n");
  } catch (error) {
    console.error(`❌ Error: ${error.message}`);
    console.error(error);
    process.exit(1);
  }
}

setupProfiles();
