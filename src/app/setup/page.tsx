'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function SetupPage() {
  const router = useRouter();
  const [status, setStatus] = useState<string>('Iniciando setup...');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const setup = async () => {
      try {
        setStatus('Creando perfil de usuario...');
        const response = await fetch('/api/setup/create-profile', { method: 'POST' });
        const data = await response.json();

        if (!response.ok) {
          setError(`Error: ${data.error}`);
          setStatus('Setup fallido');
          return;
        }

        setStatus('✅ Setup completado. Redirigiendo...');
        setTimeout(() => {
          router.push('/login');
        }, 2000);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Error desconocido');
        setStatus('Setup fallido');
      }
    };

    setup();
  }, [router]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-gray-900 text-white p-4">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4">Configuración Inicial de EDEN</h1>
        <div className="bg-gray-800 rounded-lg p-8 max-w-md">
          <p className="text-lg mb-4">{status}</p>
          {error && (
            <div className="bg-red-900/50 text-red-200 p-4 rounded mt-4">
              <p className="font-mono text-sm">{error}</p>
            </div>
          )}
          <div className="flex justify-center gap-2 mt-6">
            <div className="w-3 h-3 bg-blue-500 rounded-full animate-bounce"></div>
            <div className="w-3 h-3 bg-blue-500 rounded-full animate-bounce delay-100"></div>
            <div className="w-3 h-3 bg-blue-500 rounded-full animate-bounce delay-200"></div>
          </div>
        </div>
      </div>
    </main>
  );
}
