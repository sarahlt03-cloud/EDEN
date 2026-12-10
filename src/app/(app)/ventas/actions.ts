"use server";

import { revalidatePath } from "next/cache";
import { requireClubContext } from "@/lib/auth";
import type { FeatureMessageKey } from "@/lib/feature-translations";

export type SaleFormState = {
  error?: FeatureMessageKey;
  success?: FeatureMessageKey;
};

const isUuid = (value: string) =>
  /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(value);

export async function registerSale(
  _previousState: SaleFormState,
  formData: FormData,
): Promise<SaleFormState> {
  const { supabase } = await requireClubContext();
  const memberId = String(formData.get("member_id") ?? "");
  const paymentMethod = String(formData.get("payment_method") ?? "");
  const productIds = formData.getAll("product_id").map(String);
  const quantities = formData.getAll("quantity").map(String);

  if (
    !isUuid(memberId) ||
    !["efectivo", "tarjeta", "otro"].includes(paymentMethod) ||
    productIds.length === 0 ||
    productIds.length > 100 ||
    productIds.length !== quantities.length ||
    productIds.some((id) => !isUuid(id)) ||
    quantities.some((quantity) =>
      !/^\d{1,9}(?:\.\d{1,3})?$/.test(quantity) || Number(quantity) <= 0,
    )
  ) {
    return { error: "sales.invalidSale" };
  }

  const { error } = await supabase.rpc("register_member_sale", {
    p_member_id: memberId,
    p_payment_method: paymentMethod,
    p_items: productIds.map((productId, index) => ({
      product_id: productId,
      quantity: Number(quantities[index]),
    })),
  });
  if (error) {
    console.error("Sale registration failed", error);
    return { error: "sales.saveError" };
  }

  revalidatePath("/ventas");
  revalidatePath("/inventario");
  revalidatePath("/finanzas");
  revalidatePath("/insights");
  return { success: "sales.saveSuccess" };
}
