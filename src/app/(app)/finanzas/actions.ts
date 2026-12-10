"use server";

import { revalidatePath } from "next/cache";
import { requireManagerContext } from "@/lib/auth";
import type { FeatureMessageKey } from "@/lib/feature-translations";

export type FinanceActionState = {
  error?: FeatureMessageKey;
  success?: FeatureMessageKey;
};

const isUuid = (value: string) =>
  /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(value);

function isValidDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

export async function addExpense(
  _previousState: FinanceActionState,
  formData: FormData,
): Promise<FinanceActionState> {
  const { supabase, club, profile } = await requireManagerContext();
  const category = String(formData.get("category") ?? "").trim();
  const concept = String(formData.get("concept") ?? "").trim();
  const amountValue = String(formData.get("amount") ?? "");
  const expenseDate = String(formData.get("expense_date") ?? "");
  if (
    category.length < 1 ||
    category.length > 80 ||
    concept.length < 1 ||
    concept.length > 160 ||
    !/^\d{1,10}(?:\.\d{1,4})?$/.test(amountValue) ||
    !isValidDate(expenseDate)
  ) {
    return { error: "finance.error" };
  }

  const { error } = await supabase.from("expenses").insert({
    club_id: club.id,
    category,
    concept,
    amount: Number(amountValue),
    expense_date: expenseDate,
    created_by: profile.id,
  });
  if (error) {
    console.error("Expense creation failed", error);
    return { error: "finance.error" };
  }
  revalidatePath("/finanzas");
  revalidatePath("/insights");
  return { success: "finance.success" };
}

export async function registerPurchase(
  _previousState: FinanceActionState,
  formData: FormData,
): Promise<FinanceActionState> {
  const { supabase } = await requireManagerContext();
  const productId = String(formData.get("product_id") ?? "");
  const quantityValue = String(formData.get("quantity") ?? "");
  const unitCostValue = String(formData.get("unit_cost") ?? "");
  const supplierValue = String(formData.get("supplier_id") ?? "");
  const notes = String(formData.get("notes") ?? "").trim();
  const batchCode = String(formData.get("batch_code") ?? "").trim();
  const expiresOn = String(formData.get("expires_on") ?? "");
  if (
    !isUuid(productId) ||
    !/^\d{1,9}(?:\.\d{1,3})?$/.test(quantityValue) ||
    Number(quantityValue) <= 0 ||
    !/^\d{1,10}(?:\.\d{1,4})?$/.test(unitCostValue) ||
    notes.length > 500 ||
    batchCode.length > 80 ||
    (expiresOn !== "" && !isValidDate(expiresOn)) ||
    (supplierValue !== "" && !isUuid(supplierValue))
  ) {
    return { error: "finance.error" };
  }

  const { error } = await supabase.rpc("register_purchase", {
    p_product_id: productId,
    p_quantity: Number(quantityValue),
    p_unit_cost: Number(unitCostValue),
    p_supplier_id: supplierValue || null,
    p_notes: notes || null,
    p_batch_code: batchCode || null,
    p_expires_on: expiresOn || null,
  });
  if (error) {
    console.error("Purchase registration failed", error);
    return { error: "finance.error" };
  }
  revalidatePath("/finanzas");
  revalidatePath("/inventario");
  revalidatePath("/insights");
  revalidatePath("/dashboard");
  return { success: "finance.purchaseSuccess" };
}
