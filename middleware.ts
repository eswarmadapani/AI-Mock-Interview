import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';

const isProtectedRoute = createRouteMatcher([
    '/dashboard(.*)',
    '/interview(.*)',
    '/forum(.*)',
]);

const publishableKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || '';
const secretKey = process.env.CLERK_SECRET_KEY || '';

function isRealClerkPublishableKey(key) {
    if (!/^pk_(test|live)_[A-Za-z0-9+/=_-]{20,}$/.test(key)) return false;
    try {
        const encoded = key.split('_').slice(2).join('_');
        const decoded = atob(encoded.replace(/-/g, '+').replace(/_/g, '/'));
        return (
            decoded.endsWith('$') &&
            decoded.includes('.') &&
            !decoded.includes('dummy') &&
            !decoded.includes('example')
        );
    } catch {
        return false;
    }
}

const hasValidClerkKeys =
    isRealClerkPublishableKey(publishableKey) &&
    /^sk_(test|live)_[A-Za-z0-9+/=_-]{20,}$/.test(secretKey) &&
    !secretKey.includes('replace_me') &&
    !secretKey.includes('dummy');

const clerkHandler = clerkMiddleware(async (auth, req) => {
    if (isProtectedRoute(req)) await auth.protect();
});

export default function middleware(req, event) {
    if (!hasValidClerkKeys) {
        const { pathname } = req.nextUrl;
        const needsClerk =
            isProtectedRoute(req) ||
            pathname.startsWith('/sign-in') ||
            pathname.startsWith('/sign-up');

        if (needsClerk) {
            const url = req.nextUrl.clone();
            url.pathname = '/';
            url.search = '?setup=clerk';
            return NextResponse.redirect(url);
        }

        return NextResponse.next();
    }

    return clerkHandler(req, event);
}

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    // Always run for API routes
    '/(api|trpc)(.*)',
  ],
};
