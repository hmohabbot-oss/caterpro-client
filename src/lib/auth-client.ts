import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

// Use same-origin proxy (/api/* -> backend) in the browser to avoid
// 3rd-party cookie blocking and Google OAuth state_mismatch on Vercel.
export const API_BASE_URL =
  typeof window !== "undefined"
    ? ""
    : (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(
      /\/$/,
      ""
    );

export const authClient = createAuthClient({
  baseURL:
    typeof window !== "undefined"
      ? window.location.origin
      : (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(
        /\/$/,
        ""
      ),
  plugins: [jwtClient()],
});