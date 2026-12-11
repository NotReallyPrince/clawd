// A local translator that lets Claude Code (which speaks Anthropic's Messages API) chat through any OpenAI-compatible
// API: the CLI is pointed at http://127.0.0.1:<port>/<accountId> (ANTHROPIC_BASE_URL), and each /v1/messages request
// is turned into a /chat/completions call to that account's provider, with the answer (streamed or not) turned back
// into Messages events. Plain Node, no dependencies. Only this machine can reach it, and only with `token`.
const http = require("http");
const crypto = require("crypto");

const rand = () => crypto.randomBytes(12).toString("hex");

// ---- Messages request → chat/completions request ----

const resultText = (b) => typeof b.content === "string" ? b.content
  : (b.content || []).map((x) => (x.type === "text" ? x.text : x.type === "image" ? "[image]" : "")).join("\n");

function toOpenAI(body, acct) {
  const messages = [];
  const system = typeof body.system === "string" ? body.system : (body.system || []).map((b) => b.text || "").join("\n\n");
  if (system) messages.push({ role: "system", content: system });
  for (const m of body.messages || []) {
    const blocks = typeof m.content === "string" ? [{ type: "text", text: m.content }] : m.content || [];
    if (m.role === "user") {
      const parts = [];
      for (const b of blocks) {
        // tool results first, right after the assistant's tool_calls, as OpenAI requires
        if (b.type === "tool_result") messages.push({ role: "tool", tool_call_id: b.tool_use_id, content: (b.is_error ? "Error: " : "") + resultText(b) });
        else if (b.type === "text" && b.text) parts.push({ type: "text", text: b.text });
        else if (b.type === "image" && b.source?.type === "base64") parts.push({ type: "image_url", image_url: { url: `data:${b.source.media_type};base64,${b.source.data}` } });
      }
      if (parts.length) messages.push({ role: "user", content: parts.every((p) => p.type === "text") ? parts.map((p) => p.text).join("\n") : parts });
    } else {
      const text = blocks.filter((b) => b.type === "text").map((b) => b.text).join("");
      const calls = blocks.filter((b) => b.type === "tool_use")
        .map((b) => ({ id: b.id, type: "function", function: { name: b.name, arguments: JSON.stringify(b.input || {}) } }));
      const msg = { role: "assistant", content: text || null };
      if (calls.length) msg.tool_calls = calls;
      const last = messages[messages.length - 1];
      if (last?.role === "assistant" && !last.tool_calls) { // two in a row: some APIs refuse that, so they become one
        last.content = [last.content, msg.content].filter(Boolean).join("\n") || null;
        if (calls.length) last.tool_calls = calls;
      } else if (text || calls.length) messages.push(msg);
    }
  }
  // a model the account lists is used as asked; the CLI's own picks (claude-haiku-… for titles) go to the default
  const out = { model: acct.models?.includes(body.model) ? body.model : acct.model, messages, stream: !!body.stream };
  if (body.stream) out.stream_options = { include_usage: true };
  if (body.temperature != null) out.temperature = body.temperature;
  if (body.stop_sequences?.length) out.stop = body.stop_sequences;
  // ponytail: max_tokens isn't sent: Claude Code asks for 32k+, which many providers refuse; their default applies
  const tools = (body.tools || []).filter((t) => t.input_schema); // server tools (web search) have no schema: Anthropic-only
  if (tools.length) {
    out.tools = tools.map((t) => ({ type: "function", function: { name: t.name, description: t.description || "", parameters: t.input_schema } }));
    const c = body.tool_choice;
    if (c?.type === "any") out.tool_choice = "required";
    else if (c?.type === "tool") out.tool_choice = { type: "function", function: { name: c.name } };
    else if (c?.type === "none") out.tool_choice = "none";
  }
  return out;
}

const STOP = { length: "max_tokens", tool_calls: "tool_use", function_call: "tool_use", content_filter: "refusal" };

// ---- chat/completions answer → Messages ----

function fromOpenAI(j, model) {
  const msg = j.choices?.[0]?.message || {}, content = [];
  if (msg.content) content.push({ type: "text", text: msg.content });
  for (const tc of msg.tool_calls || []) {
    let input = {};
    try { input = JSON.parse(tc.function?.arguments || "{}"); } catch {}
    content.push({ type: "tool_use", id: tc.id || "toolu_" + rand(), name: tc.function?.name || "", input });
  }
  const reason = j.choices?.[0]?.finish_reason;
  return {
    id: "msg_" + rand(), type: "message", role: "assistant", model, content,
    stop_reason: content.some((b) => b.type === "tool_use") ? "tool_use" : STOP[reason] || "end_turn", stop_sequence: null,
    usage: { input_tokens: j.usage?.prompt_tokens || 0, output_tokens: j.usage?.completion_tokens || 0 },
  };
}

async function* sseData(body) {
  const dec = new TextDecoder();
  let buf = "";
  for await (const chunk of body) {
    buf += dec.decode(chunk, { stream: true });
    let i;
    while ((i = buf.indexOf("\n")) >= 0) {
      const line = buf.slice(0, i).trim();
      buf = buf.slice(i + 1);
      if (line.startsWith("data:")) yield line.slice(5).trim();
    }
  }
}

async function streamBack(res, upstream, model) {
  res.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-cache", connection: "keep-alive" });
  const ev = (type, data) => res.write(`event: ${type}\ndata: ${JSON.stringify({ type, ...data })}\n\n`);
  ev("message_start", { message: { id: "msg_" + rand(), type: "message", role: "assistant", model, content: [], stop_reason: null, stop_sequence: null, usage: { input_tokens: 0, output_tokens: 0 } } });
  let idx = -1, open = null, stop = "end_turn", sawTool = false, usage = { input_tokens: 0, output_tokens: 0 };
  const close = () => { if (open) { ev("content_block_stop", { index: idx }); open = null; } };
  for await (const data of sseData(upstream.body)) {
    if (data === "[DONE]") break;
    let j;
    try { j = JSON.parse(data); } catch { continue; }
    if (j.usage) usage = { input_tokens: j.usage.prompt_tokens || 0, output_tokens: j.usage.completion_tokens || 0 };
    const ch = j.choices?.[0];
    if (!ch) continue;
    const d = ch.delta || {};
    if (d.content) {
      if (open?.kind !== "text") { close(); idx++; open = { kind: "text" }; ev("content_block_start", { index: idx, content_block: { type: "text", text: "" } }); }
      ev("content_block_delta", { index: idx, delta: { type: "text_delta", text: d.content } });
    }
    for (const tc of d.tool_calls || []) {
      const k = tc.index ?? 0;
      if (open?.kind !== "tool" || open.k !== k) { // a new call: its id and name come in its first chunk
        close(); idx++; open = { kind: "tool", k }; sawTool = true;
        ev("content_block_start", { index: idx, content_block: { type: "tool_use", id: tc.id || "toolu_" + rand(), name: tc.function?.name || "", input: {} } });
      }
      if (tc.function?.arguments) ev("content_block_delta", { index: idx, delta: { type: "input_json_delta", partial_json: tc.function.arguments } });
    }
    if (ch.finish_reason) stop = STOP[ch.finish_reason] || "end_turn";
  }
  close();
  if (sawTool) stop = "tool_use"; // some providers say "stop" after a tool call
  ev("message_delta", { delta: { stop_reason: stop, stop_sequence: null }, usage });
  ev("message_stop", {});
  res.end();
}

// ---- the server ----

// getAccount(id) → { baseUrl, key, models, model } for an API account, or null.
function createProxy(getAccount) {
  const token = "clawd-" + rand();
  let server = null, port = 0, starting = null;
  const fail = (res, status, message, type = "api_error") => {
    res.writeHead(status, { "content-type": "application/json" });
    res.end(JSON.stringify({ type: "error", error: { type, message } }));
  };
  const handle = async (req, res) => {
    const auth = req.headers["x-api-key"] || (req.headers.authorization || "").replace(/^Bearer\s+/i, "");
    if (auth !== token) return fail(res, 401, "Not Clawd's token.", "authentication_error");
    const m = /^\/([\w-]+)\/v1\/messages(\/count_tokens)?(\?|$)/.exec(req.url || "");
    if (req.method !== "POST" || !m) return fail(res, 404, `Clawd's translator only serves /v1/messages (asked for ${req.method} ${req.url}).`, "not_found_error");
    const acct = getAccount(m[1]);
    if (!acct) return fail(res, 404, "This API account was removed from Clawd.", "not_found_error");
    let body;
    try { const chunks = []; for await (const c of req) chunks.push(c); body = JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}"); }
    catch { return fail(res, 400, "The request wasn't JSON.", "invalid_request_error"); }
    if (m[2]) { // count_tokens: OpenAI APIs have none; about 4 characters a token
      res.writeHead(200, { "content-type": "application/json" });
      return res.end(JSON.stringify({ input_tokens: Math.ceil(JSON.stringify([body.system, body.messages, body.tools]).length / 4) }));
    }
    const out = toOpenAI(body, acct);
    let up;
    try {
      up = await fetch(acct.baseUrl.replace(/\/+$/, "") + "/chat/completions", {
        method: "POST", headers: { "content-type": "application/json", authorization: `Bearer ${acct.key}` }, body: JSON.stringify(out),
      });
    } catch (e) { return fail(res, 502, `Couldn't reach ${acct.baseUrl}: ${e.message}`); }
    if (!up.ok) {
      const text = (await up.text().catch(() => "")).slice(0, 800);
      let said = text;
      try { const j = JSON.parse(text); said = j.error?.message || j.message || text; } catch {}
      return fail(res, up.status, `${acct.baseUrl} answered ${up.status}: ${said}`, up.status === 401 || up.status === 403 ? "authentication_error" : up.status === 429 ? "rate_limit_error" : "api_error");
    }
    if (out.stream) return streamBack(res, up, out.model);
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify(fromOpenAI(await up.json(), out.model)));
  };
  return {
    token,
    get port() { return port; },
    url: (id) => `http://127.0.0.1:${port}/${id}`,
    start() {
      if (server) return starting;
      server = http.createServer((req, res) => handle(req, res).catch((e) => { try { fail(res, 500, e.message); } catch {} }));
      return (starting = new Promise((resolve) => server.listen(0, "127.0.0.1", () => { port = server.address().port; resolve(port); })));
    },
    stop() { server?.close(); server = null; },
  };
}

// The provider's models (GET {baseUrl}/models), sorted; throws with the provider's reason.
async function fetchModels(baseUrl, key) {
  const r = await fetch(baseUrl.replace(/\/+$/, "") + "/models", { headers: { authorization: `Bearer ${key}` }, signal: AbortSignal.timeout(15000) });
  if (!r.ok) throw new Error(`${r.status} ${(await r.text().catch(() => "")).slice(0, 200)}`);
  const j = await r.json();
  return (j.data || j.models || []).map((m) => m.id || m.name).filter(Boolean).sort();
}

module.exports = { createProxy, fetchModels, toOpenAI, fromOpenAI };
