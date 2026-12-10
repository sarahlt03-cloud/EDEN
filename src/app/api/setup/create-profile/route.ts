import { NextResponse, type NextRequest } from "next/server";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { createServerSupabase } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  try {
    const admin = createAdminSupabase();

    // List all users  
    const { data: users, error: usersError } = await admin.auth.admin.listUsers();

    if (usersError) {
      return NextResponse.json({ error: "Failed to list users", details: usersError }, { status: 400 });
    }

    if (users.users.length === 0) {
      return NextResponse.json({ error: "No users found" }, { status: 404 });
    }

    // Get the user
    const user = users.users[0];
    
    // Try to get clubs using raw SQL through admin client
    const { data: clubData, error: clubError } = await admin
      .rpc("get_first_club_id");

    if (clubError) {
      console.log("RPC error, trying direct insert...");
      // If RPC fails, just insert with null club_id for superadmin
      const { error: profileError } = await admin
        .from("profiles")
        .upsert({
          id: user.id,
          username: "edenadmin",
          full_name: user.user_metadata?.full_name || user.email,
          role: "superadmin",
          active: true,
        }, { onConflict: "id" })
        .select()
        .single();

      if (profileError) {
        return NextResponse.json(
          { error: "Failed to create profile", details: profileError },
          { status: 400 },
        );
      }

      return NextResponse.json(
        { success: true, message: "Profile created as superadmin" },
        { status: 201 },
      );
    }

    // Create profile with club
    const { error: profileError } = await admin
      .from("profiles")
      .upsert({
        id: user.id,
        club_id: clubData,
        username: "edenadmin",
        full_name: user.user_metadata?.full_name || user.email,
        role: "administrador",
        active: true,
      }, { onConflict: "id" })
      .select()
      .single();

    if (profileError) {
      return NextResponse.json(
        { error: "Failed to create profile", details: profileError },
        { status: 400 },
      );
    }

    return NextResponse.json(
      { success: true, message: "Profile created successfully" },
      { status: 201 },
    );
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 },
    );
  }
}
