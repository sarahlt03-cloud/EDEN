"use server";

import { revalidatePath } from "next/cache";
import { requireManagerContext } from "@/lib/auth";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { getLocale } from "@/lib/locale";
import { t } from "@/lib/translations";

export type StaffFormState = {
  error?: string;
  success?: string;
};

export async function setClubCurrency(
  _previousState: StaffFormState,
  formData: FormData,
): Promise<StaffFormState> {
  const locale = await getLocale();
  const { supabase, club } = await requireManagerContext();
  const currency = String(formData.get("currency") ?? "")
    .trim()
    .toUpperCase();

  if (!/^[A-Z]{3}$/.test(currency)) {
    return { error: t(locale, "settings.currencyInvalid") };
  }
  try {
    new Intl.NumberFormat("en", { style: "currency", currency }).format(1);
  } catch (error) {
    if (error instanceof RangeError) {
      return { error: t(locale, "settings.currencyInvalid") };
    }
    throw error;
  }

  const { data, error } = await supabase
    .from("clubs")
    .update({ currency })
    .eq("id", club.id)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("Club currency update failed", error);
    return { error: t(locale, "settings.currencySaveError") };
  }
  if (!data) return { error: t(locale, "settings.currencySaveError") };

  revalidatePath("/ajustes");
  revalidatePath("/dashboard");
  return { success: t(locale, "settings.currencySaved") };
}

export async function createCategory(
  _previousState: StaffFormState,
  formData: FormData,
): Promise<StaffFormState> {
  const locale = await getLocale();
  const { supabase, club, profile } = await requireManagerContext();
  const name = String(formData.get("name") ?? "").trim();

  if (name.length < 1 || name.length > 80) {
    return { error: t(locale, "settings.categoryError") };
  }

  const { error } = await supabase.from("product_categories").insert({
    club_id: club.id,
    name,
    created_by: profile.id,
  });

  if (error) {
    if (error.code === "23505") {
      return { error: t(locale, "settings.categoryDuplicate") };
    }
    console.error("Product category creation failed", error);
    return { error: t(locale, "settings.categoryError") };
  }

  revalidatePath("/ajustes");
  return { success: t(locale, "settings.categorySuccess", { name }) };
}

export async function createProduct(
  _previousState: StaffFormState,
  formData: FormData,
): Promise<StaffFormState> {
  const locale = await getLocale();
  const { supabase, club } = await requireManagerContext();
  const name = String(formData.get("name") ?? "").trim();
  const sku = String(formData.get("sku") ?? "").trim();
  const categoryId = String(formData.get("category_id") ?? "");
  const priceValue = String(formData.get("price") ?? "").trim();
  const minimumStockValue = String(formData.get("minimum_stock") ?? "").trim();
  const openingStockValue = String(formData.get("opening_stock") ?? "").trim();
  const price = Number(priceValue);
  const unit = String(formData.get("unit") ?? "").trim();
  const minimumStock = Number(minimumStockValue);
  const openingStock = Number(openingStockValue);
  const allowedUnits = new Set([
    "g",
    "kg",
    "mg",
    "oz",
    "ml",
    "l",
    "unit",
    "pack",
    "each",
    "box",
  ]);
  const validNumber = (value: number) =>
    Number.isFinite(value) && value >= 0 && value <= 999_999_999;

  if (
    name.length < 2 ||
    name.length > 120 ||
    sku.length > 80 ||
    (sku && !/^[a-zA-Z0-9._/-]+$/.test(sku)) ||
    !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(categoryId) ||
    !priceValue ||
    !minimumStockValue ||
    !openingStockValue ||
    !validNumber(price) ||
    !validNumber(minimumStock) ||
    !validNumber(openingStock) ||
    !allowedUnits.has(unit)
  ) {
    return { error: t(locale, "settings.productInvalid") };
  }

  if (sku) {
    const { data: existingSku, error: skuError } = await supabase
      .from("products")
      .select("id")
      .eq("club_id", club.id)
      .eq("sku", sku)
      .limit(1)
      .maybeSingle();

    if (skuError) {
      console.error("Product SKU validation failed", skuError);
      return { error: t(locale, "settings.productError") };
    }
    if (existingSku) {
      return { error: t(locale, "settings.productSkuDuplicate") };
    }
  }

  const { error } = await supabase.rpc("create_product_with_opening_stock", {
    p_name: name,
    p_sku: sku || null,
    p_category_id: categoryId,
    p_price: price,
    p_cost_price: 0,
    p_unit: unit,
    p_minimum_stock: minimumStock,
    p_opening_stock: openingStock,
  });

  if (error) {
    console.error("Product creation failed", error);
    return { error: t(locale, "settings.productError") };
  }

  revalidatePath("/ajustes");
  revalidatePath("/dashboard");
  return { success: t(locale, "settings.productSuccess") };
}

export async function createStaff(
  _previousState: StaffFormState,
  formData: FormData,
): Promise<StaffFormState> {
  const locale = await getLocale();
  const { club } = await requireManagerContext();
  const fullName = String(formData.get("full_name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const username = String(formData.get("username") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (fullName.length < 2 || fullName.length > 120) {
    return { error: t(locale, "settings.staffInvalidName") };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    return { error: t(locale, "settings.staffInvalidEmail") };
  }
  if (!/^[a-z0-9][a-z0-9._-]{2,31}$/.test(username)) {
    return { error: t(locale, "settings.staffInvalidUsername") };
  }
  if (password.length < 12 || password.length > 128) {
    return { error: t(locale, "settings.staffInvalidPassword") };
  }
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.SUPABASE_SERVICE_ROLE_KEY
  ) {
    return { error: t(locale, "error.setup") };
  }

  const admin = createAdminSupabase();
  const { data: authData, error: authError } =
    await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: fullName, username },
    });

  if (authError || !authData.user) {
    if (authError) console.error("Staff auth user creation failed", authError);
    return { error: t(locale, "settings.staffCreateError") };
  }

  const { data: profile, error: profileError } = await admin
    .from("profiles")
    .update({
      club_id: club.id,
      role: "empleado",
      full_name: fullName,
      username,
      active: true,
    })
    .eq("id", authData.user.id)
    .select("id")
    .maybeSingle();

  if (profileError || !profile) {
    if (profileError) console.error("Staff profile assignment failed", profileError);
    const { error: cleanupError } = await admin.auth.admin.deleteUser(
      authData.user.id,
    );
    if (cleanupError) {
      console.error("Staff cleanup after failed profile assignment failed", cleanupError);
      throw new Error(t(locale, "settings.staffCreateError"));
    }
    return { error: t(locale, "settings.staffCreateError") };
  }

  revalidatePath("/ajustes");
  return { success: t(locale, "settings.staffSuccess", { name: fullName }) };
}

export async function setStaffActive(formData: FormData) {
  const locale = await getLocale();
  const { club } = await requireManagerContext();
  const staffId = String(formData.get("staff_id") ?? "");
  const activeValue = String(formData.get("active") ?? "");

  if (!/^[0-9a-f-]{36}$/i.test(staffId) || !["true", "false"].includes(activeValue)) {
    throw new Error(t(locale, "settings.staffUpdateError"));
  }

  const admin = createAdminSupabase();
  const { data, error } = await admin
    .from("profiles")
    .update({ active: activeValue === "true" })
    .eq("id", staffId)
    .eq("club_id", club.id)
    .eq("role", "empleado")
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("Staff activation update failed", error);
    throw new Error(t(locale, "settings.staffUpdateError"));
  }
  if (!data) throw new Error(t(locale, "settings.staffUpdateError"));

  revalidatePath("/ajustes");
}
