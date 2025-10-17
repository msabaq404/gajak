import { createMiddlewareClient } from '@supabase/auth-helpers-nextjs';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function middleware(req: NextRequest) {
  const res = NextResponse.next();

  // Create a Supabase client configured to use cookies
  const supabase = createMiddlewareClient({ req, res });

  // Refresh session if expired - required for Server Components
  await supabase.auth.getSession();

  // Check if the user is trying to access the admin area
  if (req.nextUrl.pathname.startsWith('/admin')) {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    // If there's no session, redirect to the profile/login page
    if (!session) {
      return NextResponse.redirect(new URL('/profile', req.url));
    }

    // Check if the user is a superadmin
    const { data: isSuperAdmin, error } = await supabase.rpc('is_current_user_superadmin');

    if (error || !isSuperAdmin) {
      // If there's an error or the user is not a superadmin, redirect away
      console.warn('Admin access denied:', error?.message || 'User is not a superadmin.');
      return NextResponse.redirect(new URL('/', req.url));
    }
  }

  return res;
}

// Ensure the middleware is only called for relevant paths.
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};
