"use server";

import { revalidatePath } from "next/cache";
import { requireManagerContext } from "@/lib/auth";
import type { FeatureMessageKey } from "@/lib/feature-translations";

export type InventoryActionState = {
  error?: FeatureMessageKey;
  success?: FeatureMessageKey;
};

const isUuid = (value: string) =>
  /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(value);

export async function adjustStock(
  _previousState: InventoryActionState,
  formData: FormData,
): Promise<InventoryActionState> {
  const { supabase } = await requireManagerContext();
  const productId = String(formData.get("product_id") ?? "");
  const newStockValue = String(formData.get("new_stock") ?? "");
  const reason = String(formData.get("reason") ?? "").trim();
  if (
    !isUuid(productId) ||
    !/^\d{1,9}(?:\.\d{1,3})?$/.test(newStockValue) ||
    reason.length < 1 ||
    reason.length > 500
  ) {
    return { error: "inventory.adjustError" };
  }

  const { error } = await supabase.rpc("adjust_product_stock", {
    p_product_id: productId,
    p_new_stock: Number(newStockValue),
    p_notes: reason,
  });
  if (error) {
    console.error("Inventory adjustment failed", error);
    return { error: "inventory.adjustError" };
  }

  revalidatePath("/inventario");
  revalidatePath("/insights");
  return { success: "inventory.adjustSuccess" };
}

export async function convertStock(
  _previousState: InventoryActionState,
  formData: FormData,
): Promise<InventoryActionState> {
  void _previousState;
  const { supabase } = await requireManagerContext();
  const sourceProductId = String(formData.get("source_product_id") ?? "");
  const targetProductId = String(formData.get("target_product_id") ?? "");
  const sourceQuantity = String(formData.get("source_quantity") ?? "");
  const targetQuantity = String(formData.get("target_quantity") ?? "");
  const notes = String(formData.get("notes") ?? "").trim();
  if (
    !isUuid(sourceProductId) ||
    !isUuid(targetProductId) ||
    sourceProductId === targetProductId ||
    !/^\d{1,9}(?:\.\d{1,3})?$/.test(sourceQuantity) ||
    Number(sourceQuantity) <= 0 ||
    !/^\d{1,9}(?:\.\d{1,3})?$/.test(targetQuantity) ||
    Number(targetQuantity) <= 0 ||
    notes.length > 500
  ) {
    return { error: "inventory.operationError" };
  }

  const { error } = await supabase.rpc("convert_product_stock", {
    p_source_product_id: sourceProductId,
    p_target_product_id: targetProductId,
    p_source_quantity: Number(sourceQuantity),
    p_target_quantity: Number(targetQuantity),
    p_notes: notes || null,
  });
  if (error) {
    console.error("Product conversion failed", error);
    return { error: "inventory.operationError" };
  }
  revalidatePath("/inventario");
  return { success: "inventory.conversionSuccess" };
}

async function recordStockOut(
  formData: FormData,
  operation: "perdida" | "retirada",
  success: "inventory.lossSuccess" | "inventory.withdrawalSuccess",
): Promise<InventoryActionState> {
  const { supabase } = await requireManagerContext();
  const productId = String(formData.get("product_id") ?? "");
  const quantity = String(formData.get("quantity") ?? "");
  const notes = String(formData.get("notes") ?? "").trim();
  if (
    !isUuid(productId) ||
    !/^\d{1,9}(?:\.\d{1,3})?$/.test(quantity) ||
    Number(quantity) <= 0 ||
    notes.length < 1 ||
    notes.length > 500
  ) {
    return { error: "inventory.operationError" };
  }

  const { error } = await supabase.rpc("record_stock_out", {
    p_product_id: productId,
    p_quantity: Number(quantity),
    p_operation: operation,
    p_notes: notes,
  });
  if (error) {
    console.error(`Stock ${operation} recording failed`, error);
    return { error: "inventory.operationError" };
  }
  revalidatePath("/inventario");
  return { success };
}

export async function recordLoss(
  _previousState: InventoryActionState,
  formData: FormData,
): Promise<InventoryActionState> {
  void _previousState;
  return recordStockOut(formData, "perdida", "inventory.lossSuccess");
}

export async function recordWithdrawal(
  _previousState: InventoryActionState,
  formData: FormData,
): Promise<InventoryActionState> {
  void _previousState;
  return recordStockOut(formData, "retirada", "inventory.withdrawalSuccess");
}
