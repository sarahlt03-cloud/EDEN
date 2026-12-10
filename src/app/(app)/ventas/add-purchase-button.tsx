"use client";

export function AddPurchaseButton({ locale }: { locale: string }) {
  const handleClick = () => {
    const purchaseForm = document.querySelector('[data-purchase-form-trigger]');
    if (purchaseForm instanceof HTMLDetailsElement) {
      purchaseForm.open = true;
      purchaseForm.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  };

  return (
    <button onClick={handleClick} className="eden-primary-button whitespace-nowrap rounded-xl px-6 py-3 font-semibold">
      + Agregar Compra
    </button>
  );
}
