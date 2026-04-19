const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const apiBaseUrl = apiUrl.replace(/\/api\/?$/, "");

export function getProxiedImageUrl(sourceUrl, fallbackUrl) {
  if (!sourceUrl) {
    return fallbackUrl;
  }

  return `${apiBaseUrl}/api/media/image?src=${encodeURIComponent(sourceUrl)}`;
}
