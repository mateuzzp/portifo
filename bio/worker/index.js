import { rodarRoboYoutube } from "./youtube.js";

var json = (dados, status = 200) => new Response(JSON.stringify(dados), { status, headers: { "content-type": "application/json; charset=utf-8" } });
var limpa = (v, max = 120) => String(v ?? "").trim().slice(0, max);
export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === "/api/lead" && req.method === "POST") {
      let d;
      try {
        d = await req.json();
      } catch {
        return json({ ok: false, erro: "Formul\xE1rio inv\xE1lido." }, 400);
      }
      if (d.site) return json({ ok: true });
      const nome = limpa(d.nome, 80);
      const whatsapp = limpa(d.whatsapp, 30).replace(/[^\d+]/g, "");
      if (nome.length < 2) return json({ ok: false, erro: "Coloca teu nome." }, 400);
      if (whatsapp.replace(/\D/g, "").length < 10) return json({ ok: false, erro: "Confere o WhatsApp com DDD." }, 400);
      if (!d.consentimento) return json({ ok: false, erro: "Marca a caixinha pra eu poder te chamar." }, 400);
      await env.DB.prepare("INSERT INTO leads (origem, nome, whatsapp, negocio, tipo, cidade, mensagens_dia, consentimento) VALUES (?, ?, ?, ?, ?, ?, ?, 1)").bind(limpa(d.origem, 30) || "agente", nome, whatsapp, limpa(d.negocio, 80), limpa(d.tipo, 30), limpa(d.cidade, 60), limpa(d.mensagens_dia, 20)).run();
      return json({ ok: true });
    }
    // O portfólio (Worker "mateuzzp-portfolio", basePath /portfolio) é servido pelo mesmo domínio.
    if (url.pathname === "/portfolio" || url.pathname.startsWith("/portfolio/")) {
      return env.PORTFOLIO.fetch(req);
    }
    return env.ASSETS.fetch(req);
  },
  async scheduled(evento, env, ctx) {
    ctx.waitUntil(rodarRoboYoutube(env).then((r) => console.log("rob\xF4 youtube", JSON.stringify(r))));
  }
};
