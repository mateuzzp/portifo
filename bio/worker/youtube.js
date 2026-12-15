// Robô que responde comentários do YouTube/TikTok com os links da bio (via Zernio).
// Reconstruído a partir da versão publicada (v18) do Worker "mateuzzp".
var API = "https://zernio.com/api/v1";
var DESDE = "2026-10-09T00:00:00Z";
var PLATAFORMAS = ["youtube", "tiktok"];
var PALAVRAS = [
  { chave: "AGENTE", termos: ["agente", "agentes"], mensagem: "Opa! Aqui t\xE1 o link pra testar a secret\xE1ria de IA \u{1F916} \u{1F449} mateuzzp.com/agente" },
  { chave: "PROMPT", termos: ["prompt", "prompts"], mensagem: "Aqui t\xE1 o prompt que eu uso, \xE9 s\xF3 copiar e colar \u{1F449} mateuzzp.com/prompt" },
  { chave: "EDITAR", termos: ["editar", "edita", "editei", "edicao"], mensagem: "Aqui t\xE1 o passo a passo de como eu edito com IA \u{1F3AC} \u{1F449} mateuzzp.com/editar" }
];
var normaliza = (t) => String(t ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
function palavraDoComentario(texto) {
  const palavras = new Set(normaliza(texto).split(/[^a-z0-9]+/).filter(Boolean));
  return PALAVRAS.find((p) => p.termos.some((t) => palavras.has(t))) ?? null;
}
async function zernio(env, caminho, opcoes = {}) {
  const r = await fetch(API + caminho, { ...opcoes, headers: { Authorization: `Bearer ${env.ZERNIO_API_KEY}`, "Content-Type": "application/json", ...opcoes.headers } });
  if (!r.ok) throw new Error(`Zernio ${r.status} em ${caminho}: ${(await r.text()).slice(0, 200)}`);
  return r.json();
}
export async function rodarRoboYoutube(env) {
  const modo = env.YT_MODO === "ligado" ? "ligado" : "teste";
  const relatorio = { modo, videos: 0, respondidos: 0, simulados: 0, erros: [] };
  const videos = [];
  for (const plataforma of PLATAFORMAS) {
    try {
      const { data = [] } = await zernio(env, `/inbox/comments?platform=${plataforma}&since=${DESDE}&limit=100`);
      videos.push(...data);
    } catch (e) {
      relatorio.erros.push(String(e.message));
    }
  }
  for (const v of videos) {
    if (!v.commentCount) continue;
    relatorio.videos++;
    let comentarios = [];
    try {
      ({ comments: comentarios = [] } = await zernio(env, `/inbox/comments/${encodeURIComponent(v.id)}?accountId=${v.accountId}&limit=100`));
    } catch (e) {
      relatorio.erros.push(String(e.message));
      continue;
    }
    for (const c of comentarios) {
      if (c.from?.isOwner || !c.canReply) continue;
      const p = palavraDoComentario(c.message);
      if (!p) continue;
      const ja = await env.DB.prepare("SELECT status FROM yt_respostas WHERE comment_id = ?").bind(c.id).first();
      if (ja && (ja.status === "respondido" || modo === "teste")) continue;
      if (modo === "teste") {
        await env.DB.prepare("INSERT INTO yt_respostas (comment_id, video_id, palavra, comentario, status) VALUES (?, ?, ?, ?, 'simulado')").bind(c.id, v.id, p.chave, String(c.message).slice(0, 300)).run();
        relatorio.simulados++;
        continue;
      }
      try {
        await zernio(env, `/inbox/comments/${encodeURIComponent(v.id)}`, {
          method: "POST",
          headers: { "Idempotency-Key": `${v.platform}-${c.id}` },
          body: JSON.stringify({ accountId: v.accountId, commentId: c.id, message: p.mensagem })
        });
        await env.DB.prepare("INSERT INTO yt_respostas (comment_id, video_id, palavra, comentario, status) VALUES (?, ?, ?, ?, 'respondido') ON CONFLICT(comment_id) DO UPDATE SET status = 'respondido', criado_em = datetime('now')").bind(c.id, v.id, p.chave, String(c.message).slice(0, 300)).run();
        relatorio.respondidos++;
      } catch (e) {
        relatorio.erros.push(String(e.message));
      }
    }
  }
  return relatorio;
}
