import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

export async function POST() {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

    const supabase = createClient(supabaseUrl, supabaseKey, {
      auth: { persistSession: false },
    });

    // Obtener club_id
    const { data: club, error: clubError } = await supabase
      .from("clubs")
      .select("id")
      .eq("name", "Windows Club")
      .single();

    if (clubError || !club) {
      return NextResponse.json(
        { error: "Club no encontrado", details: clubError },
        { status: 404 }
      );
    }

    // Empleados a crear/actualizar con sus emails
    const employees = [
      { full_name: "Juan García", username: "juan_garcia", email: "juan@windowsclub.local" },
      { full_name: "María López", username: "maria_lopez", email: "maria@windowsclub.local" },
      { full_name: "Carlos Martínez", username: "carlos_martinez", email: "carlos@windowsclub.local" },
      { full_name: "Ana Rodríguez", username: "ana_rodriguez", email: "ana@windowsclub.local" },
      { full_name: "Pedro Sánchez", username: "pedro_sanchez", email: "pedro@windowsclub.local" },
      { full_name: "Laura González", username: "laura_gonzalez", email: "laura@windowsclub.local" },
    ];

    const created = [];
    const failed = [];

    // Procesar cada empleado
    for (const emp of employees) {
      try {
        // 1. Obtener el usuario de auth.users usando una query SQL
        let authUser: any = null;
        try {
          const result = await supabase.rpc("get_user_by_email", { p_email: emp.email });
          authUser = result.data;
        } catch (err) {
          console.log(`RPC no disponible, intenta directo: ${err instanceof Error ? err.message : String(err)}`);
          authUser = null;
        }

        // Si RPC no funciona, intenta via admin API
        const { data: listData, error: listError } = await supabase.auth.admin.listUsers();
        
        if (listError) {
          failed.push({ employee: emp.full_name, error: `Admin list failed: ${listError.message}` });
          continue;
        }

        const userInList = listData?.users?.find((u) => u.email === emp.email);
        
        if (!userInList) {
          failed.push({ employee: emp.full_name, error: "Usuario no encontrado en auth.users" });
          continue;
        }

        // 2. Verificar si existe perfil
        const { data: existingProfile } = await supabase
          .from("profiles")
          .select("id")
          .eq("id", userInList.id)
          .single();

        // 3. Crear o actualizar perfil
        if (existingProfile) {
          // Actualizar perfil existente
          const { error: updateError } = await supabase
            .from("profiles")
            .update({
              full_name: emp.full_name,
              username: emp.username,
              role: "empleado",
              active: true,
              club_id: club.id,
            })
            .eq("id", userInList.id);

          if (updateError) {
            failed.push({ employee: emp.full_name, error: `Update: ${updateError.message}` });
          } else {
            created.push({ employee: emp.full_name, id: userInList.id, action: "updated" });
          }
        } else {
          // Crear nuevo perfil
          const { error: insertError } = await supabase
            .from("profiles")
            .insert({
              id: userInList.id,
              club_id: club.id,
              full_name: emp.full_name,
              username: emp.username,
              role: "empleado",
              active: true,
            });

          if (insertError) {
            failed.push({ employee: emp.full_name, error: `Insert: ${insertError.message}` });
          } else {
            created.push({ employee: emp.full_name, id: userInList.id, action: "created" });
          }
        }
      } catch (err) {
        failed.push({ employee: emp.full_name, error: String(err) });
      }
    }

    // Obtener lista final de empleados
    const { data: staffList } = await supabase
      .from("profiles")
      .select("id, full_name, role, active")
      .eq("club_id", club.id)
      .eq("active", true);

    return NextResponse.json({
      success: created.length > 0,
      club_id: club.id,
      processed: created.length + failed.length,
      created: created.filter((c) => c.action === "created").length,
      updated: created.filter((c) => c.action === "updated").length,
      failed_count: failed.length,
      staff_list: staffList || [],
      message: `Procesados ${created.length} empleados. ${created.filter((c) => c.action === "created").length} creados, ${created.filter((c) => c.action === "updated").length} actualizados.`,
    });
  } catch (error) {
    console.error("Error creating staff:", error);
    return NextResponse.json(
      { error: "Error interno del servidor", details: String(error) },
      { status: 500 }
    );
  }
}
