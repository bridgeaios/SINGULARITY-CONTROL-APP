/**
 * Safely fetches JSON from an API endpoint, checking for res.ok and content-type.
 * This prevents the "Unexpected token '<', \"<!doctype \"... is not valid JSON" error
 * which occurs when an API request falls through to the SPA fallback (returning index.html).
 */
export async function fetchJson<T>(url: string, options?: RequestInit): Promise<T | null> {
  try {
    const res = await fetch(url, options);
    
    if (!res.ok) {
      console.warn(`Fetch failed for ${url}: ${res.status} ${res.statusText}`);
      return null;
    }

    const contentType = res.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      console.warn(`Expected JSON response from ${url} but received ${contentType}`);
      return null;
    }

    const data = await res.json();
    return data as T;
  } catch (err) {
    console.error(`Error fetching ${url}:`, err);
    return null;
  }
}
