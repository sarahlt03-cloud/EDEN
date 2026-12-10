import { getLocale } from "@/lib/locale";
import { PasswordResetRequestForm } from "./form";

export default async function PasswordResetRequestPage() {
  const locale = await getLocale();
  return <PasswordResetRequestForm locale={locale} />;
}
