export { default } from "next-auth/middleware";

// Any route matched here requires a logged-in session.
// Role-specific permissions are enforced in the API routes and UI.
export const config = {
  matcher: ["/dashboard/:path*", "/api/requests/:path*"],
};
