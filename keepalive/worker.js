// Masta Chess keepalive: Cloudflare Worker yang panggil Supabase sekali sehari.
// Project Supabase percuma pause kalau seminggu takde aktiviti. Worker ni pastikan sentiasa ada satu panggilan
// setiap hari, walaupun takde pengguna buka app (contoh cuti sekolah).
// Deploy: cd keepalive && npx wrangler deploy
const ping = (env) => fetch(`${env.SB_URL}/rest/v1/rpc/public_settings`, {
  method: 'POST', headers: { apikey: env.SB_KEY, 'Content-Type': 'application/json' }, body: '{}',
});

export default {
  async scheduled(event, env, ctx) {
    ctx.waitUntil(ping(env).then((r) => { if (!r.ok) console.log('Supabase jawab', r.status); }));
  },
  // Buka URL worker untuk semak sendiri: "ok 200" bermaksud Supabase jalan.
  async fetch(req, env) {
    const r = await ping(env).catch(() => null);
    return new Response(r ? `ok ${r.status}` : 'tak dapat sambung ke Supabase', { status: r && r.ok ? 200 : 502 });
  },
};
