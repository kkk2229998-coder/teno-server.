export default {
  async fetch(req, env) {
    const c = {'access-control-allow-origin':'*','access-control-allow-headers':'content-type,x-teno-key','access-control-allow-methods':'POST,GET,OPTIONS'};
    if (req.method === 'OPTIONS') return new Response(null, {headers: c});
    const u = new URL(req.url);
    if (u.pathname === '/') return new Response('Teno server OK', {headers: c});
    if (u.pathname !== '/chat' || req.method !== 'POST') return new Response('not found', {status: 404, headers: c});
    const b = await req.json();
    const messages = [
      {role: 'system', content: String(b.system || 'Ты Teno AI. Отвечай по-русски, коротко и дружелюбно.').slice(0, 3000)},
      ...(b.messages || []).slice(-12).map(m => ({role: m.role === 'assistant' ? 'assistant' : 'user', content: String(m.content || '').slice(0, 4000)}))
    ];
    for (const model of ['@cf/meta/llama-3.1-8b-instruct', '@cf/meta/llama-3-8b-instruct']) {
      try {
        const r = await env.AI.run(model, {messages, max_tokens: 700});
        if (r && r.response) return new Response(JSON.stringify({reply: r.response}), {headers: {...c, 'content-type': 'application/json'}});
      } catch (e) {}
    }
    return new Response(JSON.stringify({error: 'fail'}), {status: 502, headers: {...c, 'content-type': 'application/json'}});
  }
};
