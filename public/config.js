// Main online di hosting statis: memakai Supabase Realtime milik Semenit Islam (sama seperti Tawaf 3D).
// Hapus baris ini kalau mau pakai server.js sendiri.
window.TANGSEL_ONLINE = location.hostname.endsWith('github.io') ? { config: 'https://semenitislam.github.io/config.js', lib: 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.2/dist/umd/supabase.js' } : null;
