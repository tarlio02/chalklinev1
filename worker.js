/**
 * Chalkline AI proxy.
 *
 * This is the ONLY place your API keys live. They're set as private
 * environment secrets on Cloudflare (never in this file, never committed
 * to GitHub, never sent to the browser). The static site on GitHub Pages
 * calls this worker; this worker calls DeepInfra (the text model) and the
 * voice providers using the secrets.
 *
 * Routes:
 *   POST /deepinfra     -> forwards body to DeepInfra's chat/completions endpoint. Models are fixed here,
 *                          never chosen by the browser:
 *                            { purpose:"tutor_hard" } -> XiaomiMiMo/MiMo-V2.6-Pro (rare: hard tutor turns only)
 *                            anything else            -> deepseek-ai/DeepSeek-V4.1-Flash-1017 (incl. the tutor)
 *                          Tutor calls (purpose "tutor" or "tutor_hard") never think, for speed.
 *   POST /image         -> FLUX.2 [dev] picture on DeepInfra (shared picture library: the same prompt is served from storage)
 *   POST /kokoro-tts    -> Kokoro-82M voice on DeepInfra; { text } -> audio/mpeg, or { text, words:true } -> JSON with word timestamps
 *   POST /tts           -> forwards body to ElevenLabs text-to-speech (voice/speech ONLY)
 *   POST /azure-tts     -> forwards body to Azure Speech text-to-speech
 *   POST /azure-stt     -> forwards audio to Azure Speech speech-to-text
 *   POST /subscription/verify -> checks a Polar license key { key } and answers { active, activeUntil }
 *   POST /storage/get     -> { idToken, key } -> { key, value, shared:false } or null if unset
 *   POST /storage/set     -> { idToken, key, value } -> { key, value, shared:false }
 *   POST /storage/delete  -> { idToken, key } -> { key, deleted, shared:false }
 *   POST /storage/list    -> { idToken, prefix } -> { keys, prefix, shared:false }
 *   POST /subscription/status -> { idToken } -> { active, activeUntil, plan } for THIS Google account
 *                               (this is what makes a subscription follow the account across devices)
 *   POST /checkout/start  -> { idToken, email } -> { url } Polar checkout link tied to this account
 *   POST /polar/webhook   -> called by Polar's servers (signature-verified, no Origin check)
 *
 * AI ROUTES + AUTH (new):
 *   Every AI route (/deepinfra, /tts, /azure-tts, /azure-stt) can require a signed-in Google
 *   account, sent as   Authorization: Bearer <Google ID token>   (a header,
 *   NOT the body, because these bodies are forwarded verbatim to the AI
 *   providers). The worker then looks up that account's plan in KV and
 *   enforces the free-tier limits SERVER-SIDE.
 *
 *   Enforcement is controlled by the ENFORCE_AUTH variable so you can deploy
 *   safely in two steps:
 *     ENFORCE_AUTH unset / "off"  -> old behaviour, nothing is blocked
 *     ENFORCE_AUTH = "log"        -> checks run and are logged, nothing blocked
 *     ENFORCE_AUTH = "on"         -> unauthenticated / over-limit calls are rejected
 *   Set it with:  wrangler secret put ENFORCE_AUTH   (or under [vars] in wrangler.toml)
 *   Do NOT set it to "on" until index.html has been updated to send the
 *   Authorization header (see FRONTEND_PATCH.md), or the app will stop working.
 *
 * Setup (one-time):
 *   1. npm install -g wrangler
 *   2. wrangler login
 *   3. wrangler secret put DEEPINFRA_API_KEY     (paste your DeepInfra key; this powers the tutor and every other AI feature)
 *   3b. DEEPINFRA_MODEL (optional): the main model, tutor included. Defaults to deepseek-ai/DeepSeek-V4.1-Flash-1017.
 *   3b'. DEEPINFRA_HARD_MODEL (optional): model for hard tutor turns only. Defaults to XiaomiMiMo/MiMo-V2.6-Pro.
 *   3b''. DEEPINFRA_TUTOR_THINKING (optional): "off" (default, fastest: tutor calls answer without a thinking
 *       phase) or "on" (let the model think as it otherwise would).
 *   3c. DEEPINFRA_REASONING_EFFORT (optional): "none" (default, fastest), "low", "medium", "high",
 *       or "omit" to send no reasoning setting at all.
 *   7. wrangler secret put ELEVENLABS_API_KEY    (paste your ElevenLabs key, for voice/TTS only)
 *   8. wrangler secret put AZURE_SPEECH_KEY      (paste your Azure Speech KEY 1)
 *   9. wrangler secret put AZURE_SPEECH_REGION   (e.g. "eastus" — no quotes when prompted)
 *  13b. wrangler secret put POLAR_ORG_ID         (Polar dashboard -> Settings -> your Organization ID; needed for /subscription/verify)
 *  13c. wrangler secret put POLAR_WEBHOOK_SECRET (Polar dashboard -> Webhooks -> your endpoint's secret; needed for /polar/webhook)
 *  13d. wrangler secret put POLAR_CHECKOUT_URL   (your Polar checkout link; needed for /checkout/start)
 *  15. No Cloudflare KV needed any more: content storage, plans and the AI
 *      call counters all live in Supabase (see 15b and 15c). If a leftover
 *      binding named CHALKLINE_KV exists it is only used, if it is a real KV
 *      namespace, as a read-only fallback to migrate old content.
 *  15b. Subscription state (plans, license-key ownership, checkout refs,
 *      Polar-customer links, webhook idempotency) lives in Supabase instead
 *      of KV. In the Supabase SQL editor, run once:
 *        create table chalkline_kv (
 *          k text primary key,
 *          v text not null,
 *          expires_at timestamptz
 *        );
 *      Then set the service-role key as a worker secret (Supabase dashboard
 *      -> Project Settings -> API -> service_role key — NEVER put this in
 *      index.html, only here):
 *        wrangler secret put SUPABASE_SERVICE_ROLE_KEY
 *  15c. Account content storage (courses, lessons, summaries, quizzes, notes):
 *      in the Supabase SQL editor, run the "create table public.user_content"
 *      block shown above readAuthedBody() below. Uses the same
 *      SUPABASE_SERVICE_ROLE_KEY secret as 15b.
 *  16. wrangler deploy
 *  17. Copy the resulting https://<name>.<subdomain>.workers.dev URL
 *      into PROXY_URL in tutor.html and summary.html, and into
 *      CHALKLINE_STORAGE_BASE / VERIFY_URL in the shell.
 *
 * See PROXY_SETUP.md for full step-by-step instructions.
 */

// Restrict who can call this worker. Add every origin you deploy the
// static site to (GitHub Pages URL, a custom domain, localhost while
// testing). Requests from any other origin are rejected.
const ALLOWED_ORIGINS = [
  "https://tarlio02.github.io",
  "http://localhost:8000",
  "http://127.0.0.1:8000"
];

// The one text model the whole app uses. Fixed on the server so the browser
// can't ask for a different (more expensive) model. Override with the
// DEEPINFRA_MODEL worker variable if you ever want to switch.
const DEEPINFRA_DEFAULT_MODEL = "deepseek-ai/DeepSeek-V4.1-Flash-1017";
// The stronger model, used RARELY: only when the page marks a tutor turn as hard with
// { purpose: "tutor_hard" } (a retry after DeepSeek got the maths or the board commands wrong,
// or a proof/derivation). That is the only choice the browser gets. Override with DEEPINFRA_HARD_MODEL.
const DEEPINFRA_HARD_MODEL = "XiaomiMiMo/MiMo-V2.6-Pro";
// Ways to tell each model not to think, strongest first. The last one sends nothing extra.
const NO_THINK = {
  deepseek: [{ reasoning_effort: "none" }, {}],
  mimo: [
    { thinking: { type: "disabled" }, chat_template_kwargs: { enable_thinking: false }, reasoning_effort: "none" },
    { chat_template_kwargs: { enable_thinking: false }, reasoning_effort: "none" },
    { reasoning_effort: "none" },
    {},
  ],
};
const noThinkPick = { deepseek: 0, mimo: 0 };   // the first variant DeepInfra accepted (kept while this worker instance lives)

function corsHeaders(origin) {
  const allowed = ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];
  return {
    "Access-Control-Allow-Origin": allowed,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Expose-Headers": "X-Voice-Provider",
  };
}

// Passes a streamed (server-sent events) reply from DeepInfra straight through to the page, chunk by chunk.
function streamOut(resp, headers) {
  return new Response(resp.body, { status: resp.status, headers: { ...headers, "Content-Type": "text/event-stream; charset=utf-8", "Cache-Control": "no-cache, no-transform", "X-Accel-Buffering": "no" } });
}

export default {
  async fetch(request, env, ctx) {
    const origin = request.headers.get("Origin") || "";
    const headers = corsHeaders(origin);

    if (request.method === "OPTIONS") {
      return new Response(null, { headers });
    }
    if (request.method !== "POST") {
      return new Response("Method not allowed", { status: 405, headers });
    }

    // Polar's servers call this directly (no browser, so no Origin header).
    // It is authenticated by its cryptographic signature instead of by origin,
    // so it must be handled BEFORE the origin allow-list below.
    if (new URL(request.url).pathname === "/polar/webhook") {
      try {
        return await polarWebhook(request, env);
      } catch (err) {
        // Always answer 2xx-or-5xx deliberately; never leak internals.
        console.log("[webhook] unexpected error:", err && err.message);
        return new Response("error", { status: 500 });
      }
    }

    // Only your own site may use this proxy. Browsers on other websites (and
    // casual scripts that don't fake an Origin header) can no longer spend
    // your AI credits. This is a first line of defence, not real
    // authentication — a determined person can still forge the header.
    if (!ALLOWED_ORIGINS.includes(origin)) {
      return json({ error: { message: "Origin not allowed." } }, 403, headers);
    }

    const url = new URL(request.url);

    try {
      // Subscriber check (Polar license key). Handled before the generic body
      // read below because it parses its own JSON.
      if (url.pathname === "/subscription/verify") {
        return await verifySubscription(request, env, headers);
      }
      if (url.pathname === "/subscription/status") {
        return await subscriptionStatus(request, env, headers);
      }
      if (url.pathname === "/checkout/start") {
        return await checkoutStart(request, env, headers);
      }

      // Account-backed content storage (lessons, summaries, quizzes, notes).
      // Each request carries the person's Google ID token; we verify it
      // ourselves with Google rather than trusting whatever the browser
      // claims, so one signed-in person can never read or write another's
      // saved content. Handled before the generic body read below because
      // each parses its own JSON.
      if (url.pathname === "/storage/get") return await storageGet(request, env, headers);
      if (url.pathname === "/storage/set") return await storageSet(request, env, headers);
      if (url.pathname === "/storage/delete") return await storageDelete(request, env, headers);
      if (url.pathname === "/storage/list") return await storageList(request, env, headers);


      // ---- Server-side gate for every AI route --------------------------
      // Runs BEFORE any provider is called, so an unauthenticated or
      // over-limit caller never spends your credits. Storage / subscription
      // routes above have already returned, so they are unaffected.
      if (AI_ROUTES.has(url.pathname)) {
        const gate = await gateAiRequest(request, env, url.pathname, headers);
        if (gate.response) return gate.response;
      }

      // Azure STT reads raw audio bytes, not JSON — handle it before the
      // generic `await request.text()` below consumes the body as text.
      if (url.pathname === "/azure-stt") {
        if (!env.AZURE_SPEECH_KEY || !env.AZURE_SPEECH_REGION) {
          return json({ error: { message: "AZURE_SPEECH_KEY / AZURE_SPEECH_REGION is not set on the worker." } }, 500, headers);
        }
        const audioBuffer = await request.arrayBuffer();
        const contentType = request.headers.get("Content-Type") || "audio/wav; codecs=audio/pcm; samplerate=16000";

        const sttResp = await fetch(
          `https://${env.AZURE_SPEECH_REGION}.stt.speech.microsoft.com/speech/recognition/conversation/cognitiveservices/v1?language=en-US&format=simple`,
          {
            method: "POST",
            headers: {
              "Ocp-Apim-Subscription-Key": env.AZURE_SPEECH_KEY,
              "Content-Type": contentType,
              "Accept": "application/json",
            },
            body: audioBuffer,
          }
        );
        const text = await sttResp.text();
        return new Response(text, { status: sttResp.status, headers: { ...headers, "Content-Type": "application/json" } });
      }

      const body = await request.text();

      // DeepInfra — the ONE text model behind the whole app (tutor, assistant,
      // summaries, quizzes, chapter notes, study cards, planner). DeepInfra
      // speaks plain OpenAI-compatible chat/completions, so the frontend sends
      // { messages, max_tokens, ... } and the model id is fixed HERE (never
      // taken from the browser), so nobody can point your key at a pricier model.
      if (url.pathname === "/deepinfra") {
        if (!env.DEEPINFRA_API_KEY) {
          return json({ error: { message: "DEEPINFRA_API_KEY is not set on the worker." } }, 500, headers);
        }
        let parsedBody;
        try{
          parsedBody = JSON.parse(body);
        } catch(e){
          return json({ error: { message: "Invalid JSON body sent to /deepinfra." } }, 400, headers);
        }
        const purpose = parsedBody && parsedBody.purpose;
        const isHard = purpose === "tutor_hard";
        const isTutor = purpose === "tutor" || isHard;
        const model = isHard
          ? (env.DEEPINFRA_HARD_MODEL || DEEPINFRA_HARD_MODEL)
          : (env.DEEPINFRA_MODEL || DEEPINFRA_DEFAULT_MODEL);
        const payload = { ...parsedBody, model };
        delete payload.purpose;   // ours, not DeepInfra's
        // Only send DeepInfra the fields it knows; an unknown one (older pages send "vision": true) can make it reject the
        // whole request, which is what stopped the picture labels from being placed.
        delete payload.vision;
        // DeepSeek V4.1 can "think" before it answers. That is slow for a live
        // whiteboard tutor and the thinking tokens eat into max_tokens, so it is
        // switched off by default. To turn thinking on, set the worker variable
        // DEEPINFRA_REASONING_EFFORT to "low", "medium" or "high"; set it to
        // "omit" to send no reasoning setting at all.
        if (payload.reasoning_effort === undefined) {
          const effort = String(env.DEEPINFRA_REASONING_EFFORT || "none").toLowerCase();
          if (effort !== "omit") payload.reasoning_effort = effort;
        }
        const callDeepInfra = (p) => fetch("https://api.deepinfra.com/v1/openai/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${env.DEEPINFRA_API_KEY}`,
          },
          body: JSON.stringify(p),
        });

        // TUTOR: thinking is switched OFF for every tutor call (DeepSeek and the rare MiMo turns),
        // whatever the page asked for, so the whiteboard answers fast. The depth of the explanation
        // comes from the tutor's own instructions, and the whole max_tokens budget goes to the answer.
        // Set DEEPINFRA_TUTOR_THINKING to "on" to let them think again.
        // DeepInfra doesn't document which switch MiMo listens to, so the worker tries the known
        // ones (Xiaomi's own `thinking`, the chat-template flag, reasoning_effort) and drops any
        // DeepInfra rejects, remembering what worked so later calls go straight through.
        if (isTutor && String(env.DEEPINFRA_TUTOR_THINKING || "off").toLowerCase() !== "on") {
          delete payload.reasoning_effort;
          delete payload.thinking;
          delete payload.chat_template_kwargs;
          const fam = /mimo/i.test(model) ? "mimo" : "deepseek";
          const variants = NO_THINK[fam];
          let resp, text = "";
          for (let i = Math.min(noThinkPick[fam], variants.length - 1); i < variants.length; i++) {
            resp = await callDeepInfra({ ...payload, ...variants[i] });
            if ((resp.status === 400 || resp.status === 422) && i < variants.length - 1) {
              text = await resp.text();
              console.log("[tutor] DeepInfra refused no-thinking variant", fam, i, text.slice(0, 200));
              continue;
            }
            if (resp.ok) noThinkPick[fam] = i;
            break;
          }
          // STREAMING: the whiteboard asks for { stream: true } so it can start teaching the first step while the rest of
          // the reply is still being written. The words are passed straight through as they arrive.
          if (payload.stream && resp.ok && resp.body) return streamOut(resp, headers);
          text = await resp.text();
          return new Response(text, { status: resp.status, headers: { ...headers, "Content-Type": "application/json" } });
        }

        const resp = await callDeepInfra(payload);
        if (payload.stream && resp.ok && resp.body) return streamOut(resp, headers);
        const text = await resp.text();
        return new Response(text, { status: resp.status, headers: { ...headers, "Content-Type": "application/json" } });
      }

      // VOICE: Kokoro-82M on DeepInfra (same DEEPINFRA_API_KEY). Body: { "text": "...", "words": true? }.
      // Returns audio/mpeg; with "words": true it returns JSON { audio, words: [{ text, start, end }], output_format }
      // instead, so the whiteboard can light up each word exactly when it is spoken. Older pages never send
      // "words", so they keep getting plain audio.
      if (url.pathname === "/kokoro-tts") {
        if (!env.DEEPINFRA_API_KEY) {
          return json({ error: { message: "DEEPINFRA_API_KEY is not set on the worker." } }, 500, headers);
        }
        let text = "", wantWords = false;
        try { const pb = JSON.parse(body); text = String(pb.text || "").trim().slice(0, 2000); wantWords = pb.words === true; } catch (e) {}
        if (!text) return json({ error: { message: "No text sent to /kokoro-tts." } }, 400, headers);

        const resp = await fetch("https://api.deepinfra.com/v1/inference/hexgrad/Kokoro-82M", {
          method: "POST",
          headers: { "Content-Type": "application/json", "Authorization": `Bearer ${env.DEEPINFRA_API_KEY}` },
          body: JSON.stringify({ text, preset_voice: String(env.KOKORO_VOICE || "af_heart,af_bella").split(",").map((v) => v.trim()).filter(Boolean), output_format: "mp3", speed: 0.94 }),
        });
        const raw = await resp.text();
        let data = null;
        try { data = JSON.parse(raw); } catch (e) {}
        if (!resp.ok || !data || !data.audio) {
          return json({ error: { message: "Kokoro: " + raw.slice(0, 300) } }, resp.ok ? 502 : resp.status, headers);
        }
        if (wantWords) {
          const words = Array.isArray(data.words)
            ? data.words.map((w) => ({ text: String(w.text ?? ""), start: Number(w.start), end: Number(w.end) }))
                .filter((w) => Number.isFinite(w.start) && Number.isFinite(w.end) && w.end >= w.start)
            : [];
          return json({ audio: String(data.audio), words, output_format: "mp3" }, 200, { ...headers, "X-Voice-Provider": "kokoro" });
        }
        const audio = b64ToBytes(String(data.audio).replace(/^data:[^,]*,/, ""));
        return new Response(audio, { status: 200, headers: { ...headers, "Content-Type": "audio/mpeg", "X-Voice-Provider": "kokoro" } });
      }

      // IMAGES: FLUX.2 [dev] on DeepInfra (about $0.01 a picture; set the worker variable DEEPINFRA_IMAGE_MODEL to use another,
      // e.g. black-forest-labs/FLUX-2-max). Body: { "prompt": "..." }. Returns { image: dataURL }.
      // SHARED PICTURE LIBRARY: every picture is kept (180 days) under a hash of model + prompt, so when any student asks for
      // exactly the same picture again it comes back at once and costs nothing.
      if (url.pathname === "/image") {
        if (!env.DEEPINFRA_API_KEY) {
          return json({ error: { message: "DEEPINFRA_API_KEY is not set on the worker." } }, 500, headers);
        }
        let prompt = "";
        try { prompt = String(JSON.parse(body).prompt || "").trim().slice(0, 2400); } catch (e) {}
        if (!prompt) return json({ error: { message: "No prompt sent to /image." } }, 400, headers);
        const imgModel = env.DEEPINFRA_IMAGE_MODEL || "black-forest-labs/FLUX-2-dev";
        const cacheKey = "imgcache::" + await sha256Hex(imgModel + "|1024x1024|" + prompt);
        if (env.SUPABASE_SERVICE_ROLE_KEY) {
          try { const hit = await sbGet(env, cacheKey); if (hit) return json({ image: hit, cached: true }, 200, { ...headers, "X-Image-Cache": "hit" }); } catch (e) { /* the library is best-effort */ }
        }

        const resp = await fetch("https://api.deepinfra.com/v1/openai/images/generations", {
          method: "POST",
          headers: { "Content-Type": "application/json", "Authorization": `Bearer ${env.DEEPINFRA_API_KEY}` },
          body: JSON.stringify({ model: imgModel, prompt, size: "1024x1024", n: 1 }),
        });
        const raw = await resp.text();
        let item = null;
        try { item = JSON.parse(raw).data[0]; } catch (e) {}
        let b64 = item && item.b64_json;
        if (!b64 && item && item.url) {
          if (item.url.startsWith("data:")) b64 = item.url.split(",")[1];
          else {
            const file = await fetch(item.url);
            if (file.ok) b64 = bytesToB64(await file.arrayBuffer());
          }
        }
        if (!resp.ok || !b64) {
          return json({ error: { message: "Image: " + raw.slice(0, 300) } }, resp.ok ? 502 : resp.status, headers);
        }
        const type = b64.startsWith("iVBOR") ? "image/png" : b64.startsWith("UklGR") ? "image/webp" : "image/jpeg";
        const dataUrl = `data:${type};base64,${b64}`;
        if (env.SUPABASE_SERVICE_ROLE_KEY && dataUrl.length < 4000000) {
          const save = sbPut(env, cacheKey, dataUrl, 180 * 24 * 60 * 60).catch(() => {});
          if (ctx && ctx.waitUntil) ctx.waitUntil(save); else await save;
        }
        return json({ image: dataUrl }, 200, headers);
      }

      // Cloudflare Workers AI — used for VOICE (text-to-speech) ONLY.
      // Not a chat/text model route; the routes above still handle all
      // text generation for the tutor and summary features.
      // Default ElevenLabs voice — a custom/cloned voice, since ElevenLabs'
      // free tier blocks API access to premade library voices.
      const ELEVENLABS_VOICE_ID = "hpp4J3VqNfWAUOO0d1Us";

      if (url.pathname === "/tts") {
        let parsedBody;
        try{
          parsedBody = JSON.parse(body);
        } catch(e){
          return json({ error: { message: "Invalid JSON body sent to /tts." } }, 400, headers);
        }
        const spokenText = parsedBody.text || parsedBody.prompt || "";

        if (!env.ELEVENLABS_API_KEY) {
          return json({ error: { message: "ELEVENLABS_API_KEY is not set on the worker." } }, 500, headers);
        }
        try{
          const elResp = await fetch(
            `https://api.elevenlabs.io/v1/text-to-speech/${ELEVENLABS_VOICE_ID}`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                "xi-api-key": env.ELEVENLABS_API_KEY,
                "Accept": "audio/mpeg",
              },
              body: JSON.stringify({
                text: spokenText,
                model_id: "eleven_turbo_v2_5",
              }),
            }
          );
          if (elResp.ok) {
            const audio = await elResp.arrayBuffer();
            return new Response(audio, {
              status: 200,
              headers: { ...headers, "Content-Type": "audio/mpeg", "X-Voice-Provider": "elevenlabs" },
            });
          }
          const elErrorText = await elResp.text();
          let elErrorObj;
          try{ elErrorObj = JSON.parse(elErrorText); } catch(e){ elErrorObj = { raw: elErrorText }; }
          return json({ elevenLabsError: elErrorObj }, elResp.status, headers);
        } catch(e){
          return json({ elevenLabsError: { message: "Request error — " + e.message } }, 502, headers);
        }
      }

      // Azure Speech text-to-speech. Body: { "text": "...", "voice": "en-US-AriaNeural" (optional) }
      // Returns raw audio/mpeg bytes, same shape as /tts above, so the
      // frontend can treat them interchangeably (X-Voice-Provider tells
      // it which one answered).
      if (url.pathname === "/azure-tts") {
        if (!env.AZURE_SPEECH_KEY || !env.AZURE_SPEECH_REGION) {
          return json({ error: { message: "AZURE_SPEECH_KEY / AZURE_SPEECH_REGION is not set on the worker." } }, 500, headers);
        }
        let parsedBody;
        try{
          parsedBody = JSON.parse(body);
        } catch(e){
          return json({ error: { message: "Invalid JSON body sent to /azure-tts." } }, 400, headers);
        }
        const spokenText = (parsedBody.text || parsedBody.prompt || "").toString();
        const voice = parsedBody.voice || "en-US-AriaNeural";

        // Azure returns an opaque "Bad Request" for empty/whitespace-only
        // SSML content, which is impossible to debug from the client side.
        // Fail fast here with a clear message instead.
        if (!spokenText.trim()) {
          return json({ error: { message: "No text provided to /azure-tts (empty or whitespace-only)." } }, 400, headers);
        }

        const escapedText = spokenText
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;")
          .replace(/'/g, "&apos;");

        const ssml =
          `<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'>` +
          `<voice xml:lang='en-US' name='${voice}'>${escapedText}</voice>` +
          `</speak>`;

        try{
          const azResp = await fetch(
            `https://${env.AZURE_SPEECH_REGION}.tts.speech.microsoft.com/cognitiveservices/v1`,
            {
              method: "POST",
              headers: {
                "Ocp-Apim-Subscription-Key": env.AZURE_SPEECH_KEY,
                "Content-Type": "application/ssml+xml",
                "X-Microsoft-OutputFormat": "audio-24khz-48kbitrate-mono-mp3",
              },
              body: ssml,
            }
          );
          if (azResp.ok) {
            const audio = await azResp.arrayBuffer();
            return new Response(audio, {
              status: 200,
              headers: { ...headers, "Content-Type": "audio/mpeg", "X-Voice-Provider": "azure" },
            });
          }
          const azErrorText = await azResp.text();
          return json({
            azureError: { message: azErrorText || azResp.statusText },
            debug: {
              region: env.AZURE_SPEECH_REGION,
              regionLength: env.AZURE_SPEECH_REGION.length,
              voice: voice,
              textLength: spokenText.length,
              ssmlSent: ssml,
            },
          }, azResp.status, headers);
        } catch(e){
          return json({ azureError: { message: "Request error — " + e.message } }, 502, headers);
        }
      }

      return json({ error: { message: "Unknown route. Use /deepinfra, /tts, /azure-tts, /azure-stt, /subscription/verify, or /storage/get|set|delete|list." } }, 404, headers);
    } catch (err) {
      return json({ error: { message: "Proxy error: " + err.message } }, 502, headers);
    }
  },
};

async function sha256Hex(text) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(d)).map((b) => b.toString(16).padStart(2, "0")).join("");
}
function json(obj, status, headers) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { ...headers, "Content-Type": "application/json" },
  });
}

// Checks a customer's Polar license key. Polar's customer-portal validate
// endpoint is public (no secret needed) but is scoped to your organization,
// so a key from anyone else's shop simply comes back as not found.
// Answers { active: boolean, activeUntil?: ms timestamp, message?: string }.
//  - 200 + active:false  -> the key is wrong, revoked or expired (the app removes the plan)
//  - 502                 -> Polar couldn't be reached (the app keeps the cached plan for a few days)
//
// NEW: if the request also carries a valid Google `idToken` and the key is
// active, the plan is saved against that Google account in KV, so the
// subscription follows the person to every device (see /subscription/status).
async function verifySubscription(request, env, headers) {
  if (!env.POLAR_ORG_ID) {
    return json({ active: false, message: "Subscriptions aren't set up on the server yet." }, 500, headers);
  }
  let key = "";
  let idToken = "";
  try {
    const body = await request.json();
    key = String((body && body.key) || "").trim();
    idToken = String((body && body.idToken) || "");
  } catch (e) { /* falls through to the empty-key check */ }
  if (!key || key.length > 200) {
    return json({ active: false, message: "Enter a valid license key." }, 400, headers);
  }

  const result = await checkPolarKey(key, env);
  if (result.kind === "unreachable") {
    return json({ active: false, message: "Couldn't reach the payment service. Try again in a moment." }, 502, headers);
  }
  if (result.kind === "error") {
    return json({ active: false, message: result.message }, 502, headers);
  }
  if (result.kind === "invalid") {
    return json({ active: false, message: "That key isn't valid. Check it and try again." }, 200, headers);
  }
  if (result.kind === "inactive") {
    return json({ active: false, message: result.message }, 200, headers);
  }

  // Key is genuinely active. Tie it to the signed-in Google account (if any).
  let saved = false;
  if (idToken && env.SUPABASE_SERVICE_ROLE_KEY) {
    const sub = await verifyGoogleIdToken(idToken);
    if (sub) {
      // A license key belongs to ONE account: refuse to let a second Google
      // account claim a key that's already bound to someone else, otherwise
      // one purchase could be shared with everyone.
      const owner = await sbGet(env, KEY_OWNER_PREFIX + key);
      if (owner && owner !== sub) {
        return json({
          active: false,
          message: "That key is already linked to a different account.",
        }, 200, headers);
      }
      await sbPut(env, KEY_OWNER_PREFIX + key, sub);
      await sbPut(env, PLAN_PREFIX + sub, JSON.stringify({
        key,
        activeUntil: result.activeUntil,
        checkedAt: Date.now(),
      }));
      saved = true;
    }
  }
  return json({ active: true, activeUntil: result.activeUntil, savedToAccount: saved }, 200, headers);
}

// Talks to Polar. Returns one of:
//   { kind:"active", activeUntil }   { kind:"inactive", message }
//   { kind:"invalid" }               { kind:"unreachable" }   { kind:"error", message }
async function checkPolarKey(key, env) {
  let resp;
  try {
    resp = await fetch("https://api.polar.sh/v1/customer-portal/license-keys/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key, organization_id: env.POLAR_ORG_ID }),
    });
  } catch (e) {
    return { kind: "unreachable" };
  }
  if (resp.status === 404 || resp.status === 422) return { kind: "invalid" };
  if (!resp.ok) return { kind: "error", message: "The payment service had a problem. Try again in a moment." };

  let data;
  try { data = await resp.json(); }
  catch (e) { return { kind: "error", message: "Unexpected reply from the payment service." }; }

  const expiresAt = data.expires_at ? Date.parse(data.expires_at) : null;
  const notExpired = !expiresAt || expiresAt > Date.now();
  if (data.status === "granted" && notExpired) {
    // No expiry on the key means "active while granted"; the app re-checks
    // periodically, so this is only how long it trusts the answer offline.
    return { kind: "active", activeUntil: expiresAt || Date.now() + 35 * 24 * 60 * 60 * 1000 };
  }
  return {
    kind: "inactive",
    message: data.status === "revoked" ? "That subscription has ended." : "That key isn't active.",
  };
}

/* =====================================================================
   POLAR WEBHOOK  (automatic activation — no license key to paste)

   Flow:
     1. Signed-in user clicks Upgrade  -> browser calls POST /checkout/start
        with their Google idToken. The worker verifies it, mints a random
        single-use `ref`, remembers  ref -> googleSub  in KV, and returns the
        Polar checkout URL with  ?reference_id=<ref>&customer_email=<email>.
     2. User pays on Polar.
     3. Polar POSTs signed events to /polar/webhook. We verify the signature,
        work out which Google account bought, and write plan::<sub> in KV.
     4. The app's next /subscription/status call (tab focus / sign-in) sees it.

   The `ref` is random and server-issued (NOT the Google id), so nobody can
   forge "activate subscription for account X" by editing a URL.
   ===================================================================== */
const REF_PREFIX = "checkoutref::";       // checkoutref::<ref>   -> { sub, email, t }
const CUSTOMER_PREFIX = "polarcust::";    // polarcust::<polarCustomerId> -> sub
const SEEN_PREFIX = "webhookseen::";      // webhookseen::<webhook-id>    -> "1" (idempotency)
const WEBHOOK_TOLERANCE_SEC = 5 * 60;     // reject deliveries whose timestamp is >5 min off
const REF_TTL_SEC = 7 * 24 * 60 * 60;     // a checkout ref is valid for 7 days

function b64ToBytes(b64) {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
function bytesToB64(buf) {
  let s = "";
  const b = new Uint8Array(buf);
  for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
  return btoa(s);
}
// Constant-time string comparison (avoids leaking how many leading chars matched).
function timingSafeEqualStr(a, b) {
  const ea = new TextEncoder().encode(a), eb = new TextEncoder().encode(b);
  let diff = ea.length ^ eb.length;
  const n = Math.max(ea.length, eb.length);
  for (let i = 0; i < n; i++) diff |= (ea[i] || 0) ^ (eb[i] || 0);
  return diff === 0;
}
async function hmacB64(keyBytes, message) {
  const key = await crypto.subtle.importKey("raw", keyBytes, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return bytesToB64(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(message)));
}

// Verifies a Standard Webhooks signature the way Polar documents it.
// Polar has TWO secret generations (docs, "Handle & monitor webhook deliveries"):
//   - secrets created BEFORE 8 Sep 2026 00:00 UTC ("Polar HMAC"):
//       key = UTF-8 bytes of the full "whsec_..." string
//   - secrets created ON/AFTER that instant (true Standard Webhooks):
//       key = base64-DECODED part after "whsec_"
// We don't know which one you have, so we try both (Polar's own SDKs do the same).
// Returns true only if a candidate signature matches AND the timestamp is fresh.
async function verifyPolarSignature(rawBody, headers, secret) {
  const id = headers.get("webhook-id");
  const ts = headers.get("webhook-timestamp");
  const sigHeader = headers.get("webhook-signature");
  if (!id || !ts || !sigHeader || !secret) return false;

  const tsNum = Number(ts);
  if (!Number.isFinite(tsNum)) return false;
  if (Math.abs(Date.now() / 1000 - tsNum) > WEBHOOK_TOLERANCE_SEC) return false;   // stale / replayed

  const signed = `${id}.${ts}.${rawBody}`;

  const candidateKeys = [];
  candidateKeys.push(new TextEncoder().encode(secret));                    // legacy "Polar HMAC"
  if (secret.startsWith("whsec_")) {
    try { candidateKeys.push(b64ToBytes(secret.slice(6))); } catch (e) { /* not valid base64 */ }
  } else {
    try { candidateKeys.push(b64ToBytes(secret)); } catch (e) { /* ignore */ }
  }

  // Header may hold several space-separated "v1,<sig>" entries (key rotation).
  const provided = sigHeader.split(" ").map((p) => p.trim()).filter(Boolean)
    .map((p) => (p.startsWith("v1,") ? p.slice(3) : null)).filter(Boolean);
  if (!provided.length) return false;

  for (const keyBytes of candidateKeys) {
    const expected = await hmacB64(keyBytes, signed);
    for (const p of provided) if (timingSafeEqualStr(expected, p)) return true;
  }
  return false;
}

// POST /checkout/start  { idToken }  ->  { url }
// Called by the app when a signed-in person clicks Upgrade.
async function checkoutStart(request, env, headers) {
  const { error, sub, body } = await readAuthedBodyLite(request, env, headers);
  if (error) return error;
  if (!env.POLAR_CHECKOUT_URL) {
    return json({ error: { message: "Checkout isn't configured on the server yet." } }, 500, headers);
  }
  const email = String((body && body.email) || "").trim().slice(0, 254);

  // Random, unguessable, single-use reference. Not derived from the Google id.
  const refBytes = crypto.getRandomValues(new Uint8Array(24));
  const ref = Array.from(refBytes, (b) => b.toString(16).padStart(2, "0")).join("");
  await sbPut(env, REF_PREFIX + ref, JSON.stringify({ sub, email, t: Date.now() }), REF_TTL_SEC);

  const u = new URL(env.POLAR_CHECKOUT_URL);
  u.searchParams.set("reference_id", ref);
  if (email) u.searchParams.set("customer_email", email);
  return json({ url: u.toString() }, 200, headers);
}

// Pulls every place a reference id might appear in a Polar payload.
function extractRefs(data) {
  const refs = new Set();
  const take = (o) => { if (o && typeof o === "object" && typeof o.reference_id === "string") refs.add(o.reference_id); };
  take(data && data.metadata);
  take(data && data.checkout && data.checkout.metadata);
  take(data && data.subscription && data.subscription.metadata);
  take(data && data.order && data.order.metadata);
  take(data && data.customer && data.customer.metadata);
  return [...refs];
}
function extractCustomerId(data) {
  return (data && (data.customer_id || (data.customer && data.customer.id))) || null;
}
function extractEmail(data) {
  return String((data && ((data.customer && data.customer.email) || data.customer_email)) || "").trim().toLowerCase();
}

// Decide which Google account a Polar event belongs to. Returns { sub, how } or null.
async function resolveAccount(data, env) {
  // 1. A customer we've already linked (renewals / cancellations / revocations).
  const custId = extractCustomerId(data);
  if (custId) {
    const linked = await sbGet(env, CUSTOMER_PREFIX + custId);
    if (linked) return { sub: linked, how: "customer", custId };
  }
  // 2. The server-issued checkout ref carried through the checkout.
  for (const ref of extractRefs(data)) {
    const raw = await sbGet(env, REF_PREFIX + ref);
    if (!raw) continue;
    try {
      const rec = JSON.parse(raw);
      if (rec && rec.sub) return { sub: String(rec.sub), how: "ref", ref, custId };
    } catch (e) { /* ignore corrupt record */ }
  }
  return null;
}

async function grantPlan(env, sub, info) {
  await sbPut(env, PLAN_PREFIX + sub, JSON.stringify({
    source: "polar-webhook",
    subscriptionId: info.subscriptionId || null,
    activeUntil: info.activeUntil,
    checkedAt: Date.now(),
  }));
}

// Entry point for POST /polar/webhook
async function polarWebhook(request, env) {
  if (!env.POLAR_WEBHOOK_SECRET) {
    // Fail CLOSED: an endpoint that accepts unsigned webhooks would let anyone mint subscriptions.
    console.log("[webhook] POLAR_WEBHOOK_SECRET not set — refusing");
    return new Response("not configured", { status: 503 });
  }
  if (!env.SUPABASE_SERVICE_ROLE_KEY) return new Response("supabase service role key not set", { status: 503 });

  const rawBody = await request.text();                       // RAW text: never re-serialise before verifying
  if (rawBody.length > 512 * 1024) return new Response("too large", { status: 413 });

  const ok = await verifyPolarSignature(rawBody, request.headers, env.POLAR_WEBHOOK_SECRET);
  if (!ok) return new Response("invalid signature", { status: 403 });

  let evt;
  try { evt = JSON.parse(rawBody); } catch (e) { return new Response("bad json", { status: 400 }); }
  const type = String((evt && evt.type) || "");
  const data = (evt && evt.data) || {};

  // Idempotency: Polar retries; process each delivery once.
  const webhookId = request.headers.get("webhook-id");
  if (await sbGet(env, SEEN_PREFIX + webhookId)) return new Response("duplicate", { status: 200 });

  const resolved = await resolveAccount(data, env);

  // Events that GRANT access.
  const GRANT = new Set(["subscription.created", "subscription.active", "subscription.updated", "order.paid"]);
  // Events that END access. NOTE: subscription.canceled means "will cancel at period end" — the
  // customer has paid through the period, so we do NOT revoke on it (Polar's docs say the same).
  const REVOKE = new Set(["subscription.revoked"]);

  if (GRANT.has(type) && resolved) {
    const status = String(data.status || "");
    const isActiveish = status === "active" || status === "trialing" || type === "order.paid";
    if (isActiveish) {
      const periodEnd = data.current_period_end ? Date.parse(data.current_period_end) : null;
      // No period end (e.g. one-off order): trust for 35 days; renewals extend it.
      const activeUntil = periodEnd || Date.now() + 35 * 24 * 60 * 60 * 1000;
      await grantPlan(env, resolved.sub, { subscriptionId: data.id, activeUntil });
      // Remember the Polar customer so later events (renewal, revocation) that carry no ref still resolve.
      if (resolved.custId) await sbPut(env, CUSTOMER_PREFIX + resolved.custId, resolved.sub);
      // Consume the single-use ref.
      if (resolved.how === "ref") await sbDelete(env, REF_PREFIX + resolved.ref);
      console.log("[webhook] granted plan", type, resolved.how);
    }
  } else if (REVOKE.has(type) && resolved) {
    await sbDelete(env, PLAN_PREFIX + resolved.sub);
    console.log("[webhook] revoked plan", type);
  } else if (GRANT.has(type) && !resolved) {
    // Paid but we can't tell who. Not an error to Polar (a 4xx/5xx would make it retry
    // and eventually disable the endpoint); log it so it can be fixed by hand, and the
    // customer can still use the license-key fallback.
    console.log("[webhook] UNMATCHED", type, "customer=", extractCustomerId(data), "email=", extractEmail(data));
  }

  await sbPut(env, SEEN_PREFIX + webhookId, "1", 24 * 60 * 60);
  return new Response("ok", { status: 202 });
}

/* =====================================================================
   PLAN LOOKUP (per Google account) + SERVER-SIDE ENFORCEMENT
   Plans live in a Supabase table (see sbGet/sbPut/sbDelete below) under
   the key  plan::<google sub>. This is entirely separate from the
   /storage/* routes, which use the separate user_content table for lesson content —
   so a user cannot overwrite their own plan through storage either way.
   ===================================================================== */
const PLAN_PREFIX = "plan::";
const KEY_OWNER_PREFIX = "keyowner::";
const USAGE_PREFIX = "usage::";
const PLAN_RECHECK_MS = 12 * 60 * 60 * 1000;      // re-validate with Polar at most every 12h
const PLAN_GRACE_MS = 3 * 24 * 60 * 60 * 1000;    // keep working if Polar is unreachable

// Free-tier limits, enforced on the server. Keep these in step with
// PLAN_CONFIG in index.html.
// MASTER SWITCH for every usage limit below (daily/minute AI calls, pictures, voice).
// false = no limits at all (sign-in is still required). Set to true to turn them all back on.
const LIMITS_ENABLED = false;

const FREE_LIMITS = {
  AI_CALLS_PER_DAY: 60,     // generic AI calls (chat turns, summaries, TTS chunks...) per rolling day
  AI_CALLS_PER_MINUTE: 20,  // burst protection for everyone, including subscribers
  SUBSCRIBER_CALLS_PER_DAY: 1500, // runaway-cost ceiling even for paying users
  SUMMARY_ALLOWED: false,   // summaries are Pro-only (FREE_SUMMARIES: 0 in the app)
};

const AI_ROUTES = new Set([
  "/deepinfra", "/tts", "/azure-tts", "/azure-stt", "/kokoro-tts", "/image",
]);

// Returns the account's plan from Supabase, re-checking Polar when it's stale.
// Result: { subscriber: boolean, activeUntil?: number }
async function getPlanForSub(sub, env) {
  if (!env.SUPABASE_SERVICE_ROLE_KEY) return { subscriber: false };
  const raw = await sbGet(env, PLAN_PREFIX + sub);
  if (!raw) return { subscriber: false };

  let plan;
  try { plan = JSON.parse(raw); } catch (e) { return { subscriber: false }; }
  if (!plan || !plan.activeUntil) return { subscriber: false };

  // Two kinds of plan live here:
  //   - license-key plans (have `plan.key`): we re-validate the key with Polar
  //     every 12h so a cancelled/revoked key stops working on its own.
  //   - webhook plans (no key, source "polar-webhook"): Polar PUSHES renewals
  //     (which extend activeUntil) and revocations (which delete the plan), so
  //     there is nothing to poll. Access simply ends at activeUntil + grace
  //     if renewals ever stop arriving.
  if (plan.key && Date.now() - (plan.checkedAt || 0) > PLAN_RECHECK_MS && env.POLAR_ORG_ID) {
    const r = await checkPolarKey(plan.key, env);
    if (r.kind === "active") {
      plan = { ...plan, activeUntil: r.activeUntil, checkedAt: Date.now() };
      await sbPut(env, PLAN_PREFIX + sub, JSON.stringify(plan));
    } else if (r.kind === "inactive" || r.kind === "invalid") {
      await sbDelete(env, PLAN_PREFIX + sub);   // lapsed or cancelled
      return { subscriber: false };
    }
    // unreachable / error: fall through and trust the cached plan for the grace period
  }
  const ok = !!(plan.activeUntil && Date.now() < plan.activeUntil + PLAN_GRACE_MS);
  return ok ? { subscriber: true, activeUntil: plan.activeUntil } : { subscriber: false };
}

// POST /subscription/status  { idToken }  ->  { active, activeUntil }
// This is what a NEW device calls right after Google sign-in, so the
// subscription is picked up automatically with no license key to re-enter.
async function subscriptionStatus(request, env, headers) {
  const { error, sub } = await readAuthedBodyLite(request, env, headers);
  if (error) return error;
  const plan = await getPlanForSub(sub, env);
  return json({ active: plan.subscriber, activeUntil: plan.activeUntil || null }, 200, headers);
}

function bearerToken(request) {
  const h = request.headers.get("Authorization") || "";
  const m = /^Bearer\s+(.+)$/i.exec(h);
  return m ? m[1].trim() : "";
}

// Simple fixed-window counters in KV. KV is eventually consistent and has a
// low free write quota, so this is a cost-control guard rail, not a precise
// billing meter — good enough to stop abuse and to enforce a daily allowance.
async function bumpCounter(env, name, windowSeconds) {
  const bucket = Math.floor(Date.now() / (windowSeconds * 1000));
  const k = USAGE_PREFIX + name;   // one row per counter; the bucket lives in the value so old windows don't pile up
  const raw = await sbGet(env, k);                     // stored as "<bucket>:<count>"
  let count = 0;
  if (raw) {
    const parts = String(raw).split(":");
    if (parseInt(parts[0], 10) === bucket) count = parseInt(parts[1], 10) || 0;
  }
  count += 1;
  await sbPut(env, k, bucket + ":" + count, Math.max(60, windowSeconds * 2));
  return count;
}

// The gate. Returns { response } to short-circuit, or {} to let the call through.
async function gateAiRequest(request, env, path, headers) {
  const mode = String(env.ENFORCE_AUTH || "off").toLowerCase();
  if (mode !== "on" && mode !== "log") return {};          // feature switched off
  const enforcing = mode === "on";

  const deny = (status, message, extra) => {
    if (!enforcing) { console.log("[gate:log] would block", path, status, message); return {}; }
    return { response: json({ error: { message, ...(extra || {}) } }, status, headers) };
  };

  if (!env.SUPABASE_SERVICE_ROLE_KEY) {
    // Plans and the per-minute/per-day counters both live in Supabase.
    // Fail closed only when enforcing.
    return deny(500, "SUPABASE_SERVICE_ROLE_KEY is not set on the worker.");
  }

  const sub = await verifyGoogleIdToken(bearerToken(request));
  if (!sub) {
    return deny(401, "Sign-in required or expired — please sign in again.", { code: "auth_required" });
  }

  // Limits are switched off for now (see LIMITS_ENABLED): signed-in users pass straight through.
  if (!LIMITS_ENABLED) return {};

  const plan = await getPlanForSub(sub, env);

  // Voice has its own counters, so speaking a lesson doesn't use up the AI allowance.
  if (path === "/kokoro-tts") {
    if (await bumpCounter(env, sub + "::vm", 60) > 40) {
      return deny(429, "Voice is going too fast. Wait a few seconds.", { code: "rate_limited" });
    }
    if (await bumpCounter(env, sub + "::vd", 24 * 60 * 60) > (plan.subscriber ? 3000 : 300)) {
      return deny(429, "Daily voice limit reached.", { code: "daily_cap" });
    }
    return {};
  }

  // Pictures cost more, so they have their own tighter counters.
  if (path === "/image") {
    if (await bumpCounter(env, sub + "::im", 60) > 6) {
      return deny(429, "Too many pictures at once. Wait a minute.", { code: "rate_limited" });
    }
    if (await bumpCounter(env, sub + "::id", 24 * 60 * 60) > (plan.subscriber ? 100 : 10)) {
      return deny(429, "Daily picture limit reached.", { code: "daily_cap" });
    }
    return {};
  }

  // Burst limit: applies to everyone, so a script can't hammer the paid APIs.
  const perMinute = await bumpCounter(env, sub + "::m", 60);
  if (perMinute > FREE_LIMITS.AI_CALLS_PER_MINUTE) {
    return deny(429, "You're going a bit fast — wait a few seconds and try again.", { code: "rate_limited" });
  }

  const perDay = await bumpCounter(env, sub + "::d", 24 * 60 * 60);

  if (plan.subscriber) {
    if (perDay > FREE_LIMITS.SUBSCRIBER_CALLS_PER_DAY) {
      return deny(429, "Daily usage limit reached. It resets within 24 hours.", { code: "daily_cap" });
    }
    return {};
  }

  // ---- Free tier ----
  if (perDay > FREE_LIMITS.AI_CALLS_PER_DAY) {
    return deny(402, "You've used today's free allowance. Subscribe for unlimited access.", { code: "free_limit" });
  }
  return {};
}

/* =====================================================================
   ACCOUNT-BACKED STORAGE (Supabase Postgres — table user_content)
   Every key is namespaced by the caller's verified Google `sub`, so one
   person's lessons/summaries/quizzes/notes are never visible to another
   even though everyone shares the same table.
   ===================================================================== */
const GOOGLE_CLIENT_ID = "676487295279-j4qka36obo55unl3vds7ja2v24uoq6dm.apps.googleusercontent.com";
const MAX_STORAGE_KEY_LEN = 200;
const MAX_STORAGE_VALUE_BYTES = 5 * 1024 * 1024; // 5MB per value

// The frontend now signs in through Supabase (supabaseClient.auth.signInWithIdToken),
// so every "idToken" this worker receives is actually a SUPABASE access token, not a
// raw Google ID token. Supabase's own JWT is what proves who's asking; we verify it by
// asking Supabase itself (via its /auth/v1/user endpoint) rather than Google's
// tokeninfo endpoint, then recover the underlying Google account id from the user's
// metadata so it still lines up with existing "plan::<googleSub>" records.
const SUPABASE_URL = "https://wxpvuutxemfubwvatmjy.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_3M3ZN-JrPl5iDn_ar7oyVA_X2fxx9CZ"; // safe to ship — same key used client-side

// Verifies a Supabase access token with Supabase itself and returns the
// underlying Google account id (sub), or null if the token is missing,
// invalid/expired, or the account has no recoverable Google sub.
async function verifyGoogleIdToken(idToken) {
  if (!idToken || typeof idToken !== "string" || idToken.length > 4096) return null;
  let resp;
  try {
    resp = await fetch(SUPABASE_URL + "/auth/v1/user", {
      headers: {
        "Authorization": "Bearer " + idToken,
        "apikey": SUPABASE_ANON_KEY,
      },
    });
  } catch (e) {
    return null;
  }
  if (!resp.ok) return null; // invalid / expired token
  let data;
  try { data = await resp.json(); } catch (e) { return null; }

  // The Google account id lives in the Supabase user's metadata (set when the
  // Google credential was exchanged via signInWithIdToken).
  const meta = data && (data.user_metadata || {});
  const googleIdentity = Array.isArray(data && data.identities) &&
    data.identities.find((i) => i.provider === "google");
  const raw = meta.sub || meta.provider_id || (googleIdentity && googleIdentity.id);
  if (!raw) return null;

  // Google account ids are purely numeric. Enforce that, because `sub` is
  // used as a KV key prefix ("<sub>::<key>") and plans live at "plan::<sub>".
  // A non-numeric sub such as "plan" could otherwise make those namespaces
  // overlap and let one account touch another's plan data.
  const sub = String(raw);
  if (!/^[0-9]{5,32}$/.test(sub)) return null;
  return sub;
}

/* =====================================================================
   SUPABASE-BACKED KEY/VALUE STORE (subscription state only)
   Plans, license-key ownership, checkout refs, the Polar-customer→sub
   link, and webhook idempotency markers all live in ONE Supabase table
   so this worker never needs Cloudflare KV to answer "is this account
   subscribed?" — lesson content (/storage/*) now lives in the user_content table below.
   Requires a table (run once in the Supabase SQL editor):

     create table chalkline_kv (
       k text primary key,
       v text not null,
       expires_at timestamptz
     );

   And a worker secret with a role that can bypass Row Level Security:
     wrangler secret put SUPABASE_SERVICE_ROLE_KEY
   (Supabase dashboard -> Project Settings -> API -> service_role key.
   NEVER put this key in index.html — it must only ever live here.)
   ===================================================================== */
function sbHeaders(env) {
  return {
    "apikey": env.SUPABASE_SERVICE_ROLE_KEY,
    "Authorization": "Bearer " + env.SUPABASE_SERVICE_ROLE_KEY,
    "Content-Type": "application/json",
  };
}
async function sbGet(env, key) {
  const url = SUPABASE_URL + "/rest/v1/chalkline_kv?k=eq." + encodeURIComponent(key) + "&select=v,expires_at";
  const resp = await fetch(url, { headers: sbHeaders(env) });
  if (!resp.ok) throw new Error("Supabase KV get failed: " + resp.status + " " + (await resp.text()));
  const rows = await resp.json();
  const row = rows[0];
  if (!row) return null;
  if (row.expires_at && Date.parse(row.expires_at) < Date.now()) {
    sbDelete(env, key).catch(() => {}); // lazy cleanup, best-effort
    return null;
  }
  return row.v;
}
async function sbPut(env, key, value, ttlSeconds) {
  const body = [{
    k: key,
    v: value,
    expires_at: ttlSeconds ? new Date(Date.now() + ttlSeconds * 1000).toISOString() : null,
  }];
  const resp = await fetch(SUPABASE_URL + "/rest/v1/chalkline_kv", {
    method: "POST",
    headers: { ...sbHeaders(env), Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify(body),
  });
  if (!resp.ok) throw new Error("Supabase KV put failed: " + resp.status + " " + (await resp.text()));
}
async function sbDelete(env, key) {
  const resp = await fetch(SUPABASE_URL + "/rest/v1/chalkline_kv?k=eq." + encodeURIComponent(key), {
    method: "DELETE",
    headers: sbHeaders(env),
  });
  if (!resp.ok) throw new Error("Supabase KV delete failed: " + resp.status + " " + (await resp.text()));
}

// Like readAuthedBody, but for routes that only need identity — not
// Cloudflare KV — so they aren't blocked by an unrelated KV binding
// problem. Used by /subscription/status and /checkout/start.
async function readAuthedBodyLite(request, env, headers) {
  let body;
  try { body = await request.json(); } catch (e) { return { error: json({ error: { message: "Invalid JSON body." } }, 400, headers) }; }
  const sub = await verifyGoogleIdToken(body && body.idToken);
  if (!sub) return { error: json({ error: { message: "Sign-in required or expired — please sign in again." } }, 401, headers) };
  return { sub, body };
}

async function readAuthedBody(request, env, headers) {
  let body;
  try { body = await request.json(); } catch (e) { return { error: json({ error: { message: "Invalid JSON body." } }, 400, headers) }; }
  const sub = await verifyGoogleIdToken(body && body.idToken);
  if (!sub) return { error: json({ error: { message: "Sign-in required or expired — please sign in again." } }, 401, headers) };
  if (!env.SUPABASE_SERVICE_ROLE_KEY) return { error: json({ error: { message: "SUPABASE_SERVICE_ROLE_KEY is not set on the worker." } }, 500, headers) };
  return { sub, body };
}

/* ---------------------------------------------------------------------
   user_content table (run once in the Supabase SQL editor):

     create table public.user_content (
       sub        text        not null,
       key        text        not null,
       value      text        not null,
       updated_at timestamptz not null default now(),
       primary key (sub, key)
     );
     alter table public.user_content enable row level security;
     -- No policies on purpose: the public anon key can't read or write this
     -- table at all. Only this worker (service_role, which bypasses RLS) can,
     -- and it always scopes every query to the caller's verified account.

   Postgres is strongly consistent, so a save on one device is visible to the
   very next read on any other device (Cloudflare KV was only eventually
   consistent, which could serve stale data for up to a minute).
   --------------------------------------------------------------------- */
const SB_CONTENT = SUPABASE_URL + "/rest/v1/user_content";
const enc = encodeURIComponent;

async function sbContentGet(env, sub, key) {
  const url = SB_CONTENT + "?sub=eq." + enc(sub) + "&key=eq." + enc(key) + "&select=value&limit=1";
  const resp = await fetch(url, { headers: sbHeaders(env) });
  if (!resp.ok) throw new Error("Supabase content get failed: " + resp.status + " " + (await resp.text()));
  const rows = await resp.json();
  return rows.length ? rows[0].value : null;
}

async function sbContentPut(env, sub, key, value) {
  const resp = await fetch(SB_CONTENT + "?on_conflict=sub,key", {
    method: "POST",
    headers: { ...sbHeaders(env), Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify([{ sub, key, value, updated_at: new Date().toISOString() }]),
  });
  if (!resp.ok) throw new Error("Supabase content put failed: " + resp.status + " " + (await resp.text()));
}

// Returns true if a row was actually deleted.
async function sbContentDelete(env, sub, key) {
  const url = SB_CONTENT + "?sub=eq." + enc(sub) + "&key=eq." + enc(key) + "&select=key";
  const resp = await fetch(url, {
    method: "DELETE",
    headers: { ...sbHeaders(env), Prefer: "return=representation" },
  });
  if (!resp.ok) throw new Error("Supabase content delete failed: " + resp.status + " " + (await resp.text()));
  const rows = await resp.json();
  return rows.length > 0;
}

// All of this account's keys that start with `prefix`. Filtered here rather
// than with LIKE so "_" and "%" in a prefix can't act as wildcards.
async function sbContentList(env, sub, prefix) {
  const out = [];
  const PAGE = 1000;
  for (let offset = 0; ; offset += PAGE) {
    const url = SB_CONTENT + "?sub=eq." + enc(sub) + "&select=key&order=key.asc&limit=" + PAGE + "&offset=" + offset;
    const resp = await fetch(url, { headers: sbHeaders(env) });
    if (!resp.ok) throw new Error("Supabase content list failed: " + resp.status + " " + (await resp.text()));
    const rows = await resp.json();
    for (const r of rows) if (r.key.startsWith(prefix)) out.push(r.key);
    if (rows.length < PAGE) break;
  }
  return out;
}

/* ---------------------------------------------------------------------
   LEGACY KV FALLBACK (temporary): content saved before the move to Supabase
   still sits in Cloudflare KV under "<sub>::<key>". While the CHALKLINE_KV
   binding exists, reads fall back to it and copy what they find into
   Supabase, so each account migrates itself the first time it syncs.
   Once everyone has synced, you can delete kvKeyFor / kvLegacy* and the
   calls to them below.
   --------------------------------------------------------------------- */
function kvKeyFor(sub, key) { return sub + "::" + key; }

async function kvLegacyGet(env, sub, key) {
  if (!env.CHALKLINE_KV) return null;
  try { return await env.CHALKLINE_KV.get(kvKeyFor(sub, key)); } catch (e) { return null; }
}
async function kvLegacyList(env, sub, prefix) {
  if (!env.CHALKLINE_KV) return [];
  const fullPrefix = kvKeyFor(sub, prefix);
  const strip = sub.length + 2;
  const keys = [];
  try {
    let cursor;
    do {
      const r = await env.CHALKLINE_KV.list({ prefix: fullPrefix, cursor });
      for (const k of r.keys) keys.push(k.name.slice(strip));
      cursor = r.list_complete ? undefined : r.cursor;
    } while (cursor);
  } catch (e) { /* legacy data is best-effort */ }
  return keys;
}
async function kvLegacyDelete(env, sub, key) {
  if (!env.CHALKLINE_KV) return;
  try { await env.CHALKLINE_KV.delete(kvKeyFor(sub, key)); } catch (e) {}
}

async function storageGet(request, env, headers) {
  const { error, sub, body } = await readAuthedBody(request, env, headers);
  if (error) return error;
  const key = String(body.key || "");
  if (!key || key.length > MAX_STORAGE_KEY_LEN) return json({ error: { message: "Invalid key." } }, 400, headers);
  let value = await sbContentGet(env, sub, key);
  if (value === null) {
    value = await kvLegacyGet(env, sub, key);
    if (value !== null) sbContentPut(env, sub, key, value).catch(() => {}); // migrate on read
  }
  if (value === null) return json(null, 200, headers);
  return json({ key, value, shared: false }, 200, headers);
}

async function storageSet(request, env, headers) {
  const { error, sub, body } = await readAuthedBody(request, env, headers);
  if (error) return error;
  const key = String(body.key || "");
  const value = body.value == null ? "" : String(body.value);
  if (!key || key.length > MAX_STORAGE_KEY_LEN) return json({ error: { message: "Invalid key." } }, 400, headers);
  if (value.length > MAX_STORAGE_VALUE_BYTES) return json({ error: { message: "Value too large." } }, 400, headers);
  await sbContentPut(env, sub, key, value);
  return json({ key, value, shared: false }, 200, headers);
}

async function storageDelete(request, env, headers) {
  const { error, sub, body } = await readAuthedBody(request, env, headers);
  if (error) return error;
  const key = String(body.key || "");
  if (!key || key.length > MAX_STORAGE_KEY_LEN) return json({ error: { message: "Invalid key." } }, 400, headers);
  const existedInSb = await sbContentDelete(env, sub, key);
  const existedInKv = (await kvLegacyGet(env, sub, key)) !== null;
  if (existedInKv) await kvLegacyDelete(env, sub, key); // so a deleted item can't come back from the old store
  return json({ key, deleted: existedInSb || existedInKv, shared: false }, 200, headers);
}

async function storageList(request, env, headers) {
  const { error, sub, body } = await readAuthedBody(request, env, headers);
  if (error) return error;
  const prefix = String(body.prefix || "");
  const [sbKeys, kvKeys] = await Promise.all([
    sbContentList(env, sub, prefix),
    kvLegacyList(env, sub, prefix),
  ]);
  const keys = Array.from(new Set(sbKeys.concat(kvKeys))).sort();
  return json({ keys, prefix, shared: false }, 200, headers);
}
