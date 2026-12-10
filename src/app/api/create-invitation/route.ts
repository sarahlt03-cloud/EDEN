import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";
import { v4 as uuidv4 } from "uuid";

const INVITATION_EXPIRY_HOURS = 24;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, fullName, role = "empleado" } = body;

    if (!email || !fullName) {
      return NextResponse.json(
        { error: "Email y nombre son requeridos" },
        { status: 400 }
      );
    }

    // Validar email
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Email inválido" },
        { status: 400 }
      );
    }

    // Solo administradores del club pueden invitar
    const serverSupabase = await createServerSupabase();
    const {
      data: { user },
    } = await serverSupabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }
    const { data: inviter } = await serverSupabase
      .from("profiles")
      .select("id, club_id, role, active")
      .eq("id", user.id)
      .single();
    if (!inviter?.active || inviter.role !== "administrador" || !inviter.club_id) {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 });
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

    const supabase = createClient(supabaseUrl, supabaseKey, {
      auth: { persistSession: false },
    });

    // Un nuevo link anula cualquier invitación pendiente anterior del mismo email
    await supabase
      .from("invitations")
      .delete()
      .eq("club_id", inviter.club_id)
      .eq("email", email)
      .eq("accepted", false);

    // Generar token único
    const token = uuidv4();
    const expiresAt = new Date(
      Date.now() + INVITATION_EXPIRY_HOURS * 60 * 60 * 1000
    );

    // Crear invitación
    const { data: invitation, error: invitationError } = await supabase
      .from("invitations")
      .insert({
        club_id: inviter.club_id,
        email,
        full_name: fullName,
        role,
        token,
        expires_at: expiresAt.toISOString(),
        created_by: inviter.id,
      })
      .select()
      .single();

    if (invitationError) {
      console.error("Error creando invitación:", invitationError);
      return NextResponse.json(
        { error: invitationError.message },
        { status: 400 }
      );
    }

    // Generar link de invitación
    const invitationLink = `${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3010"}/accept-invitation?token=${token}`;

    return NextResponse.json({
      success: true,
      invitation: {
        id: invitation.id,
        email: invitation.email,
        full_name: invitation.full_name,
        role: invitation.role,
        created_at: invitation.created_at,
        expires_at: invitation.expires_at,
        link: invitationLink,
      },
      message: `Invitación creada. Link: ${invitationLink}`,
    });
  } catch (error) {
    console.error("Error en create-invitation:", error);
    return NextResponse.json(
      { error: "Error interno del servidor", details: String(error) },
      { status: 500 }
    );
  }
}
