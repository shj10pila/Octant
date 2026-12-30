const MAX_GZ = 400_000;
const MAX_JSON = 4_000_000;
const CORS = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "POST, PATCH, DELETE, OPTIONS",
  "access-control-allow-headers": "content-type, authorization",
  "access-control-max-age": "86400"
};

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", ...CORS } });

const fail = (status, error) => json({ error }, status);

async function readCapped(stream, max) {
  const reader = stream.getReader();
  const parts = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > max) {
      await reader.cancel();
      return null;
    }
    parts.push(value);
  }
  const out = new Uint8Array(size);
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.byteLength;
  }
  return out;
}

const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
const sha = async s => hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));

function newId() {
  const abc = "23456789abcdefghjkmnpqrstuvwxyz";
  const b = crypto.getRandomValues(new Uint8Array(10));
  return [...b].map(x => abc[x % abc.length]).join("");
}

const num = (v, lo, hi) => typeof v === "number" && Number.isFinite(v) && v >= lo && v <= hi;
const str = (v, max) => typeof v === "string" && v.length > 0 && v.length <= max;
const nums = (o, keys, lo, hi) => o && typeof o === "object" && keys.every(k => num(o[k], lo, hi));

function validRun(r) {
  if (!r || typeof r !== "object") return "body";
  if (!str(r.v, 24) || !str(r.game, 24) || !str(r.browser, 16) || !str(r.disp, 16)) return "strings";
  if (!num(r.sens, 0, 1e6) || !num(r.vfov, 1, 179) || !num(r.ax, 0, 100) || !num(r.ay, 0, 100)) return "setup";
  const vals = ["out", "yx", "lr", "ud", "rot"];
  if (!nums(r.prev, vals, -1e5, 1e5) || !nums(r.rec, vals, -1e5, 1e5)) return "values";
  if (!nums(r.kf, ["R", "L", "D", "U"], 0, 10) || !num(r.dRot, -90, 90)) return "fix";
  if (!Array.isArray(r.trials) || r.trials.length < 20 || r.trials.length > 220) return "trials";
  for (const t of r.trials) {
    if (!Array.isArray(t) || t.length !== 12) return "trial";
    for (let i = 0; i < 11; i++) if (!num(t[i], -1e6, 1e6)) return "trial";
    const p = t[11];
    if (!Array.isArray(p) || p.length > 3000 || p.length % 3) return "path";
    for (const x of p) if (!Number.isInteger(x) || Math.abs(x) > 1e6) return "path";
  }
  return null;
}

function validAb(a) {
  if (!a || typeof a !== "object") return false;
  if (!num(a.p, 0, 1) || !num(a.obs, -10, 10)) return false;
  for (const side of ["fix", "off"]) if (!nums(a[side], ["mt", "hit"], 0, 1e5)) return false;
  return JSON.stringify(a).length < 4000;
}

function validError(r) {
  if (!r || typeof r !== "object") return false;
  if (!str(r.v, 24) || !str(r.browser, 24) || !str(r.os, 24)) return false;
  if (!str(r.type, 16) || !/^[a-z]+$/.test(r.type)) return false;
  return !!r.detail && typeof r.detail === "object" && !Array.isArray(r.detail);
}

async function owned(env, id, request) {
  const auth = request.headers.get("authorization") || "";
  const key = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  if (!/^[0-9a-f]{32}$/.test(key) || !/^[2-9a-z]{10}$/.test(id)) return false;
  const row = await env.DB.prepare("SELECT key_hash FROM runs WHERE id = ?").bind(id).first();
  if (!row) return false;
  const a = new TextEncoder().encode(row.key_hash);
  const b = new TextEncoder().encode(await sha(key));
  return a.byteLength === b.byteLength && crypto.subtle.timingSafeEqual(a, b);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });

    const ip = request.headers.get("cf-connecting-ip") || "local";
    if (env.LIMIT && !(await env.LIMIT.limit({ key: ip })).success) return fail(429, "slow down");

    if (request.method === "POST" && url.pathname === "/v1/runs") {
      if (!request.body) return fail(400, "empty");
      const gz = await readCapped(request.body, MAX_GZ);
      if (!gz) return fail(413, "too large");
      let run;
      try {
        const text = await readCapped(new Blob([gz]).stream().pipeThrough(new DecompressionStream("gzip")), MAX_JSON);
        if (!text) return fail(413, "too large");
        run = JSON.parse(new TextDecoder().decode(text));
      } catch {
        return fail(400, "not gzip json");
      }
      const bad = validRun(run);
      if (bad) return fail(422, "invalid " + bad);
      const { trials, ...summary } = run;
      const id = newId();
      const key = hex(crypto.getRandomValues(new Uint8Array(16)));
      const day = new Date().toISOString().slice(0, 10);
      await env.DB.prepare(
        "INSERT INTO runs (id, day, version, game, summary, trials, key_hash) VALUES (?, ?, ?, ?, ?, ?, ?)"
      ).bind(id, day, run.v, run.game, JSON.stringify(summary), gz, await sha(key)).run();
      console.log(JSON.stringify({ event: "run_saved", id, game: run.game, trials: trials.length, bytes: gz.byteLength }));
      return json({ id, key }, 201);
    }

    if (request.method === "POST" && url.pathname === "/v1/errors") {
      if (!request.body) return fail(400, "empty");
      const body = await readCapped(request.body, 4000);
      if (!body) return fail(413, "too large");
      let r;
      try {
        r = JSON.parse(new TextDecoder().decode(body));
      } catch {
        return fail(400, "not json");
      }
      if (!validError(r)) return fail(422, "invalid error report");
      const day = new Date().toISOString().slice(0, 10);
      await env.DB.prepare("INSERT INTO errors (day, version, type, browser, os, detail) VALUES (?, ?, ?, ?, ?, ?)")
        .bind(day, r.v, r.type, r.browser, r.os, JSON.stringify(r.detail)).run();
      console.log(JSON.stringify({ event: "error_saved", type: r.type, version: r.v }));
      return json({ saved: true }, 201);
    }

    const m = url.pathname.match(/^\/v1\/runs\/([^/]+)$/);
    if (m && (request.method === "PATCH" || request.method === "DELETE")) {
      if (!(await owned(env, m[1], request))) return fail(404, "not found");
      if (request.method === "DELETE") {
        await env.DB.prepare("DELETE FROM runs WHERE id = ?").bind(m[1]).run();
        console.log(JSON.stringify({ event: "run_deleted", id: m[1] }));
        return json({ deleted: m[1] });
      }
      const body = await readCapped(request.body, 8000);
      let ab;
      try {
        ab = JSON.parse(new TextDecoder().decode(body));
      } catch {
        return fail(400, "not json");
      }
      if (!validAb(ab)) return fail(422, "invalid blind check");
      await env.DB.prepare("UPDATE runs SET ab = ? WHERE id = ?").bind(JSON.stringify(ab), m[1]).run();
      return json({ updated: m[1] });
    }

    return fail(404, "not found");
  }
};
