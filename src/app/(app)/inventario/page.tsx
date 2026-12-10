import Link from "next/link";
import { requireClubContext } from "@/lib/auth";
import { getLocale } from "@/lib/locale";
import { ft } from "@/lib/feature-translations";
import { getIntlLocale } from "@/lib/translations";
import { StockAdjustment } from "./stock-adjustment";
import { InventoryOperationForms } from "./inventory-operation-forms";

export default async function InventoryPage() {
  const { supabase, club, profile } = await requireClubContext();
  const locale = await getLocale();
  const [
    productsResult,
    batchesResult,
    movementResult,
    lossesResult,
    withdrawalsResult,
    conversionsResult,
    currencyResult,
  ] = await Promise.all([
    supabase
      .from("products")
      .select("id, name, category, stock, minimum_stock, unit, price, active")
      .eq("club_id", club.id)
      .eq("active", true)
      .order("name")
      .limit(50),
    supabase
      .from("inventory_batches")
      .select("id, product_id, batch_code, initial_quantity, remaining_quantity, received_at, expires_on")
      .eq("club_id", club.id)
      .order("received_at", { ascending: false })
      .limit(50),
    supabase
      .from("stock_movements")
      .select("id, product_id, movement_type, quantity, reference, notes, created_at")
      .eq("club_id", club.id)
      .order("created_at", { ascending: false })
      .limit(25),
    supabase
      .from("stock_movements")
      .select("id, product_id, movement_type, quantity, reference, notes, created_at")
      .eq("club_id", club.id)
      .eq("reference", "perdida")
      .order("created_at", { ascending: false })
      .limit(100),
    supabase
      .from("stock_movements")
      .select("id, product_id, movement_type, quantity, reference, notes, created_at")
      .eq("club_id", club.id)
      .eq("reference", "retirada")
      .order("created_at", { ascending: false })
      .limit(100),
    supabase
      .from("stock_movements")
      .select("id, product_id, movement_type, quantity, reference, notes, created_at")
      .eq("club_id", club.id)
      .like("reference", "conversion:%")
      .order("created_at", { ascending: false })
      .limit(100),
    supabase.from("clubs").select("currency").eq("id", club.id).single(),
  ]);
  for (const result of [
    productsResult,
    batchesResult,
    movementResult,
    lossesResult,
    withdrawalsResult,
    conversionsResult,
    currencyResult,
  ]) {
    if (result.error) {
      console.error("Inventory data load failed", result.error);
      throw new Error(ft(locale, "inventory.loadError"));
    }
  }
  if (
    !productsResult.data ||
    !batchesResult.data ||
    !movementResult.data ||
    !lossesResult.data ||
    !withdrawalsResult.data ||
    !conversionsResult.data ||
    !currencyResult.data
  ) {
    throw new Error(ft(locale, "inventory.loadError"));
  }

  const products = productsResult.data.filter((product) => product.active);
  const productNames = new Map(
    productsResult.data.map((product) => [product.id, { name: product.name, unit: product.unit }]),
  );
  const formatter = new Intl.NumberFormat(getIntlLocale(locale), {
    style: "currency",
    currency: currencyResult.data.currency,
  });
  const isManager = profile.role === "administrador";
  const losses = lossesResult.data;
  const withdrawals = withdrawalsResult.data;
  const conversions = conversionsResult.data;
  const navigation = [
    ["#overview", ft(locale, "inventory.overview")],
    ["#conversions", ft(locale, "inventory.conversions")],
    ["#batches", ft(locale, "inventory.batches")],
    ["#losses", ft(locale, "inventory.losses")],
    ["#withdrawals", ft(locale, "inventory.withdrawals")],
    ["#history", ft(locale, "inventory.history")],
  ];

  return (
    <div className="space-y-7">
      <header>
        <p className="eden-kicker">{ft(locale, "inventory.title")}</p>
        <h1 className="mt-2 text-3xl font-semibold text-[#f2ecdc] sm:text-4xl">{ft(locale, "inventory.title")}</h1>
        <p className="mt-2 text-base leading-7 text-[#b7ad98]">{ft(locale, "inventory.description")}</p>
      </header>

      <nav aria-label={ft(locale, "inventory.title")} className="flex flex-wrap gap-2">
        {navigation.map(([href, label]) => (
          <Link key={href} href={href} className="eden-secondary-button rounded-full px-4 py-2 text-sm">
            {label}
          </Link>
        ))}
      </nav>

      {products.length === 0 ? (
        <section id="overview" className="eden-panel rounded-2xl p-5 text-sm text-[#b7ad98]">
          {ft(locale, "inventory.noProducts")}
        </section>
      ) : (
        <section id="overview" aria-label={ft(locale, "inventory.title")} className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {products.map((product) => {
            const lowStock = Number(product.stock) <= Number(product.minimum_stock);
            return (
              <article key={product.id} className="eden-panel rounded-2xl p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <h2 className="truncate text-lg font-semibold text-[#f2ecdc]">{product.name}</h2>
                    <p className="mt-1 text-sm text-[#a79b82]">{product.category || "—"}</p>
                  </div>
                  {lowStock && (
                    <span className="shrink-0 rounded-full border border-amber-300/30 bg-amber-300/10 px-2.5 py-1 text-xs text-amber-100">
                      {ft(locale, "inventory.minimum")}
                    </span>
                  )}
                </div>
                <dl className="mt-5 grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-[#453719]/60 bg-black/10 p-3">
                    <dt className="text-xs text-[#a79b82]">{ft(locale, "inventory.stock")}</dt>
                    <dd className={`mt-1 text-xl font-semibold ${lowStock ? "text-amber-200" : "text-[#c1d9a5]"}`}>
                      {Number(product.stock).toLocaleString(getIntlLocale(locale))} {product.unit}
                    </dd>
                  </div>
                  <div className="rounded-xl border border-[#453719]/60 bg-black/10 p-3">
                    <dt className="text-xs text-[#a79b82]">{ft(locale, "inventory.price")}</dt>
                    <dd className="mt-1 text-xl font-semibold text-[#f2d879]">
                      {formatter.format(Number(product.price))}
                    </dd>
                  </div>
                </dl>
                {isManager && (
                  <div className="mt-4">
                    <h3 className="mb-3 text-sm font-semibold text-[#d7cebb]">{ft(locale, "inventory.adjustTitle")}</h3>
                    <StockAdjustment productId={product.id} stock={Number(product.stock)} locale={locale} />
                  </div>
                )}
              </article>
            );
          })}
        </section>
      )}

      <section id={isManager ? "conversions" : undefined} className="space-y-4">
        {isManager && (
          <>
            <h2 className="text-xl font-semibold text-[#f2ecdc]">{ft(locale, "inventory.operations")}</h2>
            <InventoryOperationForms
              products={products.map(({ id, name, unit }) => ({ id, name, unit }))}
              locale={locale}
            />
          </>
        )}
      </section>

      <section id="batches" className="eden-panel overflow-hidden rounded-2xl">
        <div className="border-b border-[#453719]/60 px-5 py-4">
          <h2 className="text-lg font-semibold text-[#f2ecdc]">{ft(locale, "inventory.batches")}</h2>
        </div>
        {batchesResult.data.length === 0 ? (
          <p className="p-5 text-sm text-[#b7ad98]">{ft(locale, "inventory.noBatches")}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="text-xs uppercase tracking-wide text-[#a79b82]">
                <tr>
                  <th className="px-5 py-3 font-medium">{ft(locale, "inventory.product")}</th>
                  <th className="px-5 py-3 font-medium">{ft(locale, "inventory.batch")}</th>
                  <th className="px-5 py-3 font-medium">{ft(locale, "sales.date")}</th>
                  <th className="px-5 py-3 font-medium">{ft(locale, "inventory.initial")}</th>
                  <th className="px-5 py-3 font-medium">{ft(locale, "inventory.remaining")}</th>
                  <th className="px-5 py-3 font-medium">{ft(locale, "inventory.expiry")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#453719]/50 text-[#e7dfce]">
                {batchesResult.data.map((batch) => {
                  const product = productNames.get(batch.product_id);
                  return (
                    <tr key={batch.id}>
                      <td className="px-5 py-3">{product?.name ?? "—"}</td>
                      <td className="px-5 py-3">{batch.batch_code}</td>
                      <td className="whitespace-nowrap px-5 py-3">
                        {new Intl.DateTimeFormat(getIntlLocale(locale), { dateStyle: "medium" })
                          .format(new Date(batch.received_at))}
                      </td>
                      <td className="px-5 py-3">
                        {Number(batch.initial_quantity).toLocaleString(getIntlLocale(locale))}
                        {product?.unit ? ` ${product.unit}` : ""}
                      </td>
                      <td className="px-5 py-3">
                        {Number(batch.remaining_quantity).toLocaleString(getIntlLocale(locale))}
                        {product?.unit ? ` ${product.unit}` : ""}
                      </td>
                      <td className="px-5 py-3">
                        {batch.expires_on
                          ? new Intl.DateTimeFormat(getIntlLocale(locale), { dateStyle: "medium" })
                              .format(new Date(`${batch.expires_on}T12:00:00`))
                          : "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {[
        { id: "losses", title: ft(locale, "inventory.losses"), rows: losses },
        { id: "withdrawals", title: ft(locale, "inventory.withdrawals"), rows: withdrawals },
        { id: isManager ? "conversions-log" : "conversions", title: ft(locale, "inventory.conversions"), rows: conversions },
      ].map(({ id, title, rows }) => (
        <section key={id} id={id} className="eden-panel overflow-hidden rounded-2xl">
          <div className="border-b border-[#453719]/60 px-5 py-4">
            <h2 className="text-lg font-semibold text-[#f2ecdc]">{title}</h2>
          </div>
          {rows.length === 0 ? (
            <p className="p-5 text-sm text-[#b7ad98]">{ft(locale, "inventory.noOperations")}</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-left text-sm">
                <thead className="text-xs uppercase tracking-wide text-[#a79b82]">
                  <tr>
                    <th className="px-5 py-3 font-medium">{ft(locale, "sales.date")}</th>
                    <th className="px-5 py-3 font-medium">{ft(locale, "inventory.product")}</th>
                    <th className="px-5 py-3 font-medium">{ft(locale, "inventory.reason")}</th>
                    <th className="px-5 py-3 text-right font-medium">{ft(locale, "inventory.quantity")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#453719]/50 text-[#e7dfce]">
                  {rows.map((movement) => (
                    <tr key={movement.id}>
                      <td className="whitespace-nowrap px-5 py-3">
                        {new Intl.DateTimeFormat(getIntlLocale(locale), { dateStyle: "medium", timeStyle: "short" })
                          .format(new Date(movement.created_at))}
                      </td>
                      <td className="px-5 py-3">{productNames.get(movement.product_id)?.name ?? "—"}</td>
                      <td className="px-5 py-3">{movement.notes || movement.movement_type}</td>
                      <td className="px-5 py-3 text-right">
                        {Math.abs(Number(movement.quantity)).toLocaleString(getIntlLocale(locale))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      ))}

      <section id="history" className="eden-panel overflow-hidden rounded-2xl">
        <div className="border-b border-[#453719]/60 px-5 py-4">
          <h2 className="text-lg font-semibold text-[#f2ecdc]">{ft(locale, "inventory.history")}</h2>
        </div>
        {movementResult.data.length === 0 ? (
          <p className="p-5 text-sm text-[#b7ad98]">{ft(locale, "inventory.noHistory")}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead className="text-xs uppercase tracking-wide text-[#a79b82]">
                <tr>
                  <th className="px-5 py-3 font-medium">{ft(locale, "sales.date")}</th>
                  <th className="px-5 py-3 font-medium">{ft(locale, "inventory.product")}</th>
                  <th className="px-5 py-3 font-medium">{ft(locale, "inventory.reason")}</th>
                  <th className="px-5 py-3 text-right font-medium">{ft(locale, "inventory.stock")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#453719]/50 text-[#e7dfce]">
                {movementResult.data.map((movement) => {
                  const product = productNames.get(movement.product_id);
                  return (
                    <tr key={movement.id}>
                      <td className="whitespace-nowrap px-5 py-3">
                        {new Intl.DateTimeFormat(getIntlLocale(locale), { dateStyle: "medium", timeStyle: "short" })
                          .format(new Date(movement.created_at))}
                      </td>
                      <td className="px-5 py-3">{product?.name ?? "—"}</td>
                      <td className="px-5 py-3">{movement.notes || movement.movement_type}</td>
                      <td className="px-5 py-3 text-right font-medium">
                        {Number(movement.quantity).toLocaleString(getIntlLocale(locale))}
                        {product?.unit ? ` ${product.unit}` : ""}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
