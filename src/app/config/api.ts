export function getApiBaseUrl(): string {
  if (typeof window === 'undefined') {
    return 'http://localhost:5000/api';
  }
  const { protocol, hostname, port } = window.location;
  // When running on the Angular dev server (port 4200), route API calls
  // to port 5000 on the *same* hostname so phones/tablets on LAN work automatically.
  if (port === '4200') {
    return `${protocol}//${hostname}:5000/api`;
  }
  // When served directly by Express in production (or behind a reverse proxy),
  // use relative /api so any domain or port works seamlessly.
  return '/api';
}
