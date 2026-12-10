import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { token, password } = body;

    if (!token || !password) {
      return NextResponse.json(
        { error: "Token y contraseña son requeridos" },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "La contraseña debe tener al menos 6 caracteres" },
        { status: 400 }
      );
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

    const supabase = createClient(supabaseUrl, supabaseKey, {
      auth: { persistSession: false },
    });

    // Obtener invitación
    const { data: invitation, error: invError } = await supabase
      .from("invitations")
      .select("id, email, full_name, role, club_id, expires_at, accepted")
      .eq("token", token)
      .single();

    if (invError || !invitation) {
      return NextResponse.json(
        { error: "Invitación no encontrada" },
        { status: 404 }
      );
    }

    // Validar que no ha sido aceptada
    if (invitation.accepted) {
      return NextResponse.json(
        { error: "Esta invitación ya ha sido aceptada" },
        { status: 400 }
      );
    }

    // Validar fecha de expiración
    const expiresAt = new Date(invitation.expires_at);
    if (expiresAt < new Date()) {
      return NextResponse.json(
        { error: "Esta invitación ha expirado" },
        { status: 400 }
      );
    }

    // Nombre de usuario único a partir del nombre (el login es por usuario)
    const base =
      invitation.full_name
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, ".")
        .replace(/^\.+|\.+$/g, "")
        .slice(0, 24) || "empleado";
    let username = base.length >= 3 ? base : `${base}.eden`;
    for (let i = 2; i < 100; i++) {
      const { data: taken } = await supabase
        .from("profiles")
        .select("id")
        .eq("username", username)
        .maybeSingle();
      if (!taken) break;
      username = `${base.slice(0, 26)}${i}`;
    }

    // Crear usuario en auth.users
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email: invitation.email,
      password: password,
      email_confirm: true,
      user_metadata: { full_name: invitation.full_name, username },
    });

    if (authError) {
      console.error("Error creando usuario:", authError);
      // Si el usuario ya existe, intenta actualizar la contraseña
      if (authError.message?.includes("already registered")) {
        return NextResponse.json(
          { error: "Este email ya está registrado" },
          { status: 400 }
        );
      }
      return NextResponse.json(
        { error: authError.message || "Error creando usuario" },
        { status: 400 }
      );
    }

    const userId = authData.user?.id;
    if (!userId) {
      return NextResponse.json(
        { error: "Error al crear usuario" },
        { status: 500 }
      );
    }

    // Un trigger ya crea el perfil básico al crear el usuario: lo completamos
    const { error: profileError } = await supabase.from("profiles").upsert({
      id: userId,
      club_id: invitation.club_id,
      full_name: invitation.full_name,
      username,
      role: invitation.role,
      active: true,
    });

    if (profileError) {
      console.error("Error creando perfil:", profileError);
      await supabase.auth.admin.deleteUser(userId);
      return NextResponse.json(
        { error: "Error creando perfil de usuario" },
        { status: 400 }
      );
    }

    // Marcar invitación como aceptada
    const { error: updateError } = await supabase
      .from("invitations")
      .update({
        accepted: true,
        accepted_by: userId,
        accepted_at: new Date().toISOString(),
      })
      .eq("id", invitation.id);

    if (updateError) {
      console.error("Error actualizando invitación:", updateError);
      // No es crítico, pero lo logueamos
    }

    return NextResponse.json({
      success: true,
      message: "Usuario registrado exitosamente",
      user: {
        id: userId,
        email: invitation.email,
        full_name: invitation.full_name,
        username,
      },
    });
  } catch (error) {
    console.error("Error en accept-invitation:", error);
    return NextResponse.json(
      { error: "Error interno del servidor", details: String(error) },
      { status: 500 }
    );
  }
}
