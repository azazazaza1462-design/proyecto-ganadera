import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { auth } from '@/lib/auth';
import { rolPuedeAccederRuta } from '@/lib/permissions';

const RUTAS_ADMIN_PREFIX = [
  '/dashboard',
  '/animales',
  '/razas',
  '/lineas-geneticas',
  '/embriones',
  '/eventos',
  '/tratamientos',
  '/ventas',
  '/reportes',
  '/usuarios',
  '/configuracion',
  '/pesajes',
];

function esRutaAdmin(pathname: string): boolean {
  return RUTAS_ADMIN_PREFIX.some(
    (p) => pathname === p || pathname.startsWith(p + '/')
  );
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (!esRutaAdmin(pathname)) return NextResponse.next();

  const session = await auth();

  if (!session?.user) {
    const loginUrl = new URL('/auth/login', req.url);
    loginUrl.searchParams.set('callbackUrl', pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (!rolPuedeAccederRuta(session.user.rol, pathname)) {
    return NextResponse.redirect(new URL('/dashboard', req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match todas las rutas excepto:
     * - api (excepto rutas que tú quieras proteger en su handler)
     * - _next/static, _next/image
     * - favicon.ico, robots.txt, sitemap.xml
     * - archivos estáticos en /uploads
     */
    '/((?!api|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|uploads).*)',
  ],
};
