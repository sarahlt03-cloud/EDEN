"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

type InvitationData = { full_name: string; email: string };

export default function AcceptInvitationPage() {
  return (
    <Suspense fallback={null}>
      <AcceptInvitation />
    </Suspense>
  );
}

function AcceptInvitation() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [invitationData, setInvitationData] = useState<InvitationData | null>(null);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [username, setUsername] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!token) {
      setError("Token no encontrado");
      return;
    }
    let cancelled = false;
    fetch(`/api/get-invitation?token=${encodeURIComponent(token)}`)
      .then(async (response) => ({ ok: response.ok, data: await response.json() }))
      .then(({ ok, data }) => {
        if (cancelled) return;
        if (!ok) setError(data.error || "Invitación no válida");
        else setInvitationData(data.invitation);
      })
      .catch(() => {
        if (!cancelled) setError("Error cargando invitación");
      });
    return () => {
      cancelled = true;
    };
  }, [token]);

  // Aceptar invitación y registrar usuario
  const handleAcceptInvitation = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      // Validar contraseñas
      if (!password || !confirmPassword) {
        setError("Las contraseñas son requeridas");
        setLoading(false);
        return;
      }

      if (password !== confirmPassword) {
        setError("Las contraseñas no coinciden");
        setLoading(false);
        return;
      }

      if (password.length < 6) {
        setError("La contraseña debe tener al menos 6 caracteres");
        setLoading(false);
        return;
      }

      // Registrar usuario y aceptar invitación
      const response = await fetch("/api/accept-invitation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Error aceptando invitación");
        setLoading(false);
        return;
      }

      setUsername(data.user?.username ?? "");
      setSuccess(true);
    } catch (err) {
      setError("Error procesando invitación");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1a1a1a] to-[#0a0a0a] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-[#1a1a1a] border border-[#9f957f]/20 rounded-2xl p-8 shadow-xl">
          <h1 className="text-3xl font-bold text-[#d7cebb] mb-2">EDEN</h1>
          <p className="text-sm text-[#9f957f] mb-6">Sistema de Turnos</p>

          {error && (
            <div className="bg-red-900/20 border border-red-700/50 rounded-lg p-4 mb-6">
              <p className="text-red-300 text-sm">{error}</p>
            </div>
          )}

          {success && (
            <div className="bg-green-900/20 border border-green-700/50 rounded-lg p-4 mb-6">
              <p className="text-green-300 text-sm">¡Registrado exitosamente!</p>
              <p className="text-[#d7cebb] text-sm mt-3">
                Tu usuario para entrar es:
              </p>
              <p className="text-xl font-bold text-[#c1d9a5] mt-1">{username}</p>
              <p className="text-[#9f957f] text-xs mt-2">
                Apúntalo y entra con tu contraseña.
              </p>
              <Link
                href="/login"
                className="block text-center mt-4 bg-[#c1d9a5] text-black font-semibold py-2 rounded-lg hover:bg-[#d4e8b5] transition"
              >
                Ir a iniciar sesión
              </Link>
            </div>
          )}

          {invitationData && !success && (
            <>
              <div className="bg-[#0a0a0a] border border-[#9f957f]/20 rounded-lg p-4 mb-6">
                <p className="text-xs text-[#9f957f] mb-2">Bienvenido</p>
                <p className="text-lg font-semibold text-[#d7cebb]">
                  {invitationData.full_name}
                </p>
                <p className="text-sm text-[#9f957f]">{invitationData.email}</p>
              </div>

              <form onSubmit={handleAcceptInvitation} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-[#b7ad98] mb-2">
                    Contraseña
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Mínimo 6 caracteres"
                    className="w-full bg-[#0a0a0a] border border-[#9f957f]/30 rounded-lg px-4 py-2 text-[#d7cebb] placeholder-[#9f957f]/50 focus:outline-none focus:border-[#c1d9a5]/50"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#b7ad98] mb-2">
                    Confirmar Contraseña
                  </label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repite la contraseña"
                    className="w-full bg-[#0a0a0a] border border-[#9f957f]/30 rounded-lg px-4 py-2 text-[#d7cebb] placeholder-[#9f957f]/50 focus:outline-none focus:border-[#c1d9a5]/50"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#c1d9a5] text-black font-semibold py-2 rounded-lg hover:bg-[#d4e8b5] transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? "Registrando..." : "Registrarse"}
                </button>
              </form>
            </>
          )}

          <p className="text-center text-[#9f957f] text-sm mt-6">
            ¿Ya tienes cuenta?{" "}
            <Link href="/login" className="text-[#c1d9a5] hover:underline">
              Inicia sesión
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
