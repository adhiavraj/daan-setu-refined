import NextAuth from "next-auth";
import authConfig from "./auth.config";
import {
  DEFAULT_LOGIN_REDIRECT,
  apiAuthPrefix,
  authRoutes,
  publicRoutes,
} from "./routes";

const { auth } = NextAuth(authConfig);

export default auth((req) => {
  const { nextUrl } = req;
  const isLoggedIn = !!req.auth; // Checks if the JWT cookie exists

  const isApiAuthRoute = nextUrl.pathname.startsWith(apiAuthPrefix);
  const isPublicRoute =
    publicRoutes.includes(nextUrl.pathname) ||
    (nextUrl.pathname.startsWith("/ngo/") && !nextUrl.pathname.includes("/donate"));
  const isAuthRoute = authRoutes.includes(nextUrl.pathname);

  // 1. Always allow NextAuth API routes to pass through
  if (isApiAuthRoute) {
    return;
  }

  // 2. If the user is on the /login or /register page
  if (isAuthRoute) {
    if (isLoggedIn) {
      // If they are already logged in, block them from the login page and send them to the dashboard
      return Response.redirect(new URL(DEFAULT_LOGIN_REDIRECT, nextUrl));
    }
    return; // Otherwise, let them see the login/register page
  }

  // 3. If the user is NOT logged in, and trying to access a protected route (like /dashboard)
  if (!isLoggedIn && !isPublicRoute) {
    // Send them back to the login page
    return Response.redirect(new URL("/login", nextUrl));
  }

  return;
});

// This matcher tells Next.js which routes the middleware should run on.
// We run it on everything except static files and images.
export const config = {
  matcher: ["/((?!.+\\.[\\w]+$|_next).*)", "/", "/(api|trpc)(.*)"],
};