/**
 * Management API paths, relative to VITE_API_GATEWAY_HOST (which already includes
 * looma-service's own path prefix).
 */

/** The signed-in person: `{ username, name, admin }`. A 401 means sign in. */
export const ME = '/admin/me';
