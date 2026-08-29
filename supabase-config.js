/**
 * supabase-config.js - Supabase Data Layer Bridge
 * Ensures window.BizmaticSupabase and window.BizmaticBackend are available
 */
if (typeof window !== 'undefined' && !window.BizmaticSupabase && !window.BizmaticBackend) {
  const script = document.createElement('script');
  script.src = 'db-config.js';
  document.head.appendChild(script);
}
