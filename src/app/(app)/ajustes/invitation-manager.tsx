"use client";

import { useState } from "react";
import { t, type Locale } from "@/lib/translations";

export function InvitationManager({ locale }: { locale: Locale }) {
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState("empleado");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [generatedLink, setGeneratedLink] = useState("");
  const [copied, setCopied] = useState(false);

  const handleCreateInvitation = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");
    setGeneratedLink("");

    try {
      const response = await fetch("/api/create-invitation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          fullName,
          role,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Error creando invitación");
        return;
      }

      setGeneratedLink(data.invitation.link);
      setSuccess(`Invitación creada para ${email}`);
      setEmail("");
      setFullName("");
      setRole("empleado");
    } catch (err) {
      setError("Error creando invitación");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section className="eden-panel rounded-2xl p-5 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
        <div>
          <p className="eden-kicker">Invitar Trabajador</p>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#b7ad98]">
            Genera un link de invitación para que nuevos trabajadores se registren
          </p>
        </div>
      </div>

      {generatedLink && (
        <div className="mb-6 rounded-lg border border-[#91ad70]/40 bg-[#91ad70]/10 p-4">
          <p className="text-sm font-medium text-[#c1d9a5] mb-3">Link de invitación generado:</p>
          <div className="flex gap-2">
            <input
              type="text"
              value={generatedLink}
              readOnly
              className="eden-input text-xs"
            />
            <button
              onClick={copyToClipboard}
              className="eden-secondary-button rounded-lg px-4 py-2 text-sm whitespace-nowrap"
            >
              {copied ? "✓ Copiado" : "Copiar"}
            </button>
          </div>
        </div>
      )}

      <form onSubmit={handleCreateInvitation} className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium text-[#d7cebb]">
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            maxLength={254}
            placeholder="trabajador@example.com"
            className="eden-input mt-2"
          />
        </label>

        <label className="block text-sm font-medium text-[#d7cebb]">
          Nombre Completo
          <input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
            minLength={2}
            maxLength={120}
            placeholder="Nombre del trabajador"
            className="eden-input mt-2"
          />
        </label>

        <label className="block text-sm font-medium text-[#d7cebb]">
          Rol
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="eden-input mt-2"
          >
            <option value="empleado">Empleado</option>
            <option value="administrador">Administrador</option>
          </select>
        </label>

        {error && (
          <p
            role="alert"
            className="rounded-md border border-red-900/80 bg-red-950/40 px-3 py-2 text-sm text-red-300 sm:col-span-2"
          >
            {error}
          </p>
        )}

        {success && (
          <p
            role="status"
            className="rounded-md border border-[#91ad70]/40 bg-[#91ad70]/10 px-3 py-2 text-sm text-[#c1d9a5] sm:col-span-2"
          >
            {success}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="eden-primary-button w-full rounded-xl px-4 py-2.5 sm:col-span-2 disabled:opacity-50"
        >
          {loading ? "Generando..." : "Generar Invitación"}
        </button>
      </form>
    </section>
  );
}
