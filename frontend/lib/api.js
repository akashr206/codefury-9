import { getSession } from "next-auth/react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

/**
 * A centralized wrapper for making API requests to the backend.
 * It automatically attaches the Authorization token (from NextAuth session) if available.
 * 
 * Note: This implementation uses `getSession` from `next-auth/react` which is 
 * optimal for Client Components. For Server Components, you may need to pass
 * the token manually or use `getServerSession`.
 */
export const apiFetch = async (endpoint, options = {}) => {
  const session = await getSession();
  const token = session?.backendJwt;

  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const config = {
    ...options,
    headers,
  };

  const formattedEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;

  return fetch(`${API_URL}${formattedEndpoint}`, config);
};
