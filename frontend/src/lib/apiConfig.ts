/**
 * API Configuration
 * Centralized configuration for API hostname and base URLs
 */

// Get API hostname from environment variable (set at build time)
// Empty string or "/" means use relative URLs (for Docker/production with nginx)
// In Docker, the frontend builds at container startup with VITE_API_URL from environment
const getApiHostname = (): string => {
  // Get build-time environment variable (set during container startup build)
  const envUrl = (import.meta as any).env?.VITE_API_URL;
  if (envUrl !== undefined && envUrl !== "") {
    return envUrl;
  }
  // Default for local development
  return "http://localhost:3000";
};

const apiHostname = getApiHostname();
export const API_HOSTNAME = apiHostname === "" || apiHostname === "/" ? "" : apiHostname;

/**
 * Get the full API URL for a given route
 * @param route - The API route (e.g., "/api/getBooks" or "/img/...")
 * @returns Full URL (e.g., "http://localhost:3000/api/getBooks")
 */
export function getApiUrl(route: string): string {
  // Ensure route starts with /
  const normalizedRoute = route.startsWith("/") ? route : `/${route}`;
  return `${API_HOSTNAME}${normalizedRoute}`;
}

/**
 * Get the image URL for a given image path
 * @param path - The image path (e.g., "/img/books/...")
 * @returns Full URL (e.g., "http://localhost:3000/img/books/...")
 */
export function getImageUrl(path: string): string {
  // Ensure path starts with /img
  const normalizedPath = path.startsWith("/img") ? path : `/img${path.startsWith("/") ? path : `/${path}`}`;
  return `${API_HOSTNAME}${normalizedPath}`;
}

