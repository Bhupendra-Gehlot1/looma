/**
 * Management API paths, relative to VITE_API_BASE_URL (which already includes
 * looma-service's own path prefix).
 */

/** The signed-in person: `{ username, name, admin }`. A 401 means sign in. */
export const ME = '/admin/me';
