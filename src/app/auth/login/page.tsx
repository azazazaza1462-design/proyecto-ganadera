'use client';

import { useState, Suspense } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get('callbackUrl') ?? '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setCargando(true);

    const res = await signIn('credentials', {
      email,
      password,
      redirect: false,
    });

    setCargando(false);

    if (res?.error) {
      setError('Email o contraseña incorrectos');
      return;
    }
    router.push(callbackUrl);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <label htmlFor="email" className="block text-sm font-medium mb-1">
          Email
        </label>
        <input
          id="email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="input"
          placeholder="admin@rancho.com"
        />
      </div>

      <div>
        <label htmlFor="password" className="block text-sm font-medium mb-1">
          Contraseña
        </label>
        <input
          id="password"
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="input"
          placeholder="••••••••"
        />
      </div>

      {error && (
        <div className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </div>
      )}

      <button type="submit" disabled={cargando} className="btn-primary w-full">
        {cargando ? 'Entrando…' : 'Entrar'}
      </button>

      <div className="rounded-md bg-muted/60 p-3 text-xs space-y-1 text-muted-foreground">
        <p className="font-semibold text-foreground">Cuentas de prueba:</p>
        <p>👑 admin@rancho.com / admin123</p>
        <p>🤠 empleado@rancho.com / empleado123</p>
        <p>🩺 veterinario@rancho.com / vet123</p>
      </div>
    </form>
  );
}

export default function LoginPage() {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden p-4">
      <div className="absolute inset-0 bg-[url('/hero-rancho.svg')] bg-cover bg-center" />
      <div className="absolute inset-0 bg-rancho-carbon/70 backdrop-blur-sm" />
      <div className="relative w-full max-w-md rounded-2xl border border-border bg-card/95 p-8 shadow-2xl backdrop-blur">
        <Link href="/" className="mb-6 flex flex-col items-center text-center">
          <Image src="/logo.svg" alt="" width={64} height={64} className="drop-shadow" />
          <h1 className="mt-3 font-serif text-2xl font-bold">Rancho App</h1>
          <p className="text-sm text-muted-foreground">Acceso interno</p>
        </Link>
        <Suspense fallback={<p className="text-sm text-muted-foreground">Cargando…</p>}>
          <LoginForm />
        </Suspense>
        <Link href="/" className="mt-6 block text-center text-xs text-muted-foreground hover:underline">
          ← Volver al sitio público
        </Link>
      </div>
    </div>
  );
}
