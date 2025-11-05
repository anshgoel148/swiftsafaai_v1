// API Base Detection
// Precedence:
// 1) URL ?api=... (e.g., https://frontend.repl.co/?api=https://backend.repl.co)
// 2) window.__API_BASE  (allow setting via <script>window.__API_BASE='...'</script>)
// 3) import.meta.env.VITE_API_BASE
// 4) default 'http://localhost:3001'

declare global {
  interface Window {
    __API_BASE?: string;
  }
}

export function getAPIBase(): string {
  // 1. Check URL params
  const urlParams = new URLSearchParams(window.location.search);
  const apiParam = urlParams.get('api');
  if (apiParam) return apiParam;

  // 2. Check window variable
  if (window.__API_BASE) return window.__API_BASE;

  // 3. Check environment variable
  if (import.meta.env.VITE_API_BASE) return import.meta.env.VITE_API_BASE;

  // 4. Default - backend runs on same port as frontend in this setup
  return window.location.origin;
}

export async function checkHealth(apiBase: string): Promise<boolean> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 2000);

  try {
    const response = await fetch(`${apiBase}/healthz`, {
      signal: controller.signal,
    });
    clearTimeout(timeout);
    return response.ok;
  } catch (error) {
    clearTimeout(timeout);
    return false;
  }
}

export async function fetchWithTimeout(
  url: string,
  options: RequestInit = {},
  timeoutMs: number = 5000
): Promise<Response> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    clearTimeout(timeout);
    return response;
  } catch (error) {
    clearTimeout(timeout);
    throw error;
  }
}
