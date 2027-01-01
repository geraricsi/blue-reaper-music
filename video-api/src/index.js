const MODEL = 'bytedance/omnihuman/v2';
const MUSIC_MODEL = 'fal-ai/ace-step-1.5';
const TTS_MODEL = 'fal-ai/elevenlabs/tts/eleven-v3';
const FAL_QUEUE = 'https://queue.fal.run';
const FAL_STORAGE = 'https://rest.alpha.fal.ai';
const MAX_IMAGE_BYTES = 20 * 1024 * 1024;
const MAX_AUDIO_BYTES = 60 * 1024 * 1024;
const MAX_VIDEO_BYTES = 500 * 1024 * 1024;
const MAX_SONG_REQUEST_BYTES = 64 * 1024;
const VIDEO_PROMPT = 'The person sings naturally to the song and moves gently with its rhythm. Preserve the face, clothing, and overall appearance from the photo.';

function cors(origin, env) {
  if (!origin || origin !== env.ALLOWED_ORIGIN) return null;
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Authorization, Content-Type',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin'
  };
}

function json(data, status, headers) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...headers }
  });
}

async function falJson(url, init, key) {
  const response = await fetch(url, {
    ...init,
    headers: { Authorization: `Key ${key}`, ...(init.headers || {}) },
    redirect: 'error'
  });
  const text = await response.text();
  let data;
  try { data = JSON.parse(text); }
  catch { throw new Error(`A fal.ai szolgáltatás érvénytelen választ adott (${response.status}).`); }
  if (!response.ok) {
    const detail = typeof data.detail === 'string' ? data.detail : `HTTP ${response.status}`;
    throw new Error(`A fal.ai szolgáltatás hibát jelzett: ${detail.slice(0, 300)}`);
  }
  return data;
}

async function uploadMedia(file, key) {
  const init = await falJson(`${FAL_STORAGE}/storage/upload/initiate?storage_type=fal-cdn-v3`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ content_type: file.type, file_name: file.name || 'upload' })
  }, key);
  if (!init.upload_url || !init.file_url) throw new Error('A fájl feltöltési címét nem adta vissza a szolgáltató.');
  const uploadUrl = new URL(init.upload_url);
  const fileUrl = new URL(init.file_url);
  if (uploadUrl.protocol !== 'https:' || fileUrl.protocol !== 'https:') throw new Error('Nem biztonságos fájlfeltöltési címet adott a szolgáltató.');
  const uploaded = await fetch(uploadUrl.href, {
    method: 'PUT',
    headers: { 'Content-Type': file.type },
    body: file,
    redirect: 'error'
  });
  if (!uploaded.ok) throw new Error(`A médiafájl feltöltése sikertelen (${uploaded.status}).`);
  return fileUrl.href;
}

function queueUrl(raw, jobId, suffix) {
  const expectedPath = `/${MODEL}/requests/${encodeURIComponent(jobId)}${suffix}`;
  const url = new URL(raw);
  if (url.protocol !== 'https:' || url.hostname !== 'queue.fal.run' || url.username || url.password || url.port || url.pathname !== expectedPath || url.search || url.hash) {
    throw new Error('Érvénytelen videófeladat-azonosító.');
  }
  return url.href;
}

export default {
  async fetch(request, env) {
    const corsHeaders = cors(request.headers.get('Origin'), env);
    if (!corsHeaders) return new Response('Origin not allowed', { status: 403 });
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsHeaders });
    if (!['GET', 'POST'].includes(request.method)) return json({ error: 'Nem támogatott HTTP metódus.' }, 405, corsHeaders);

    if (!env.FAL_KEY) return json({ error: 'A szerver AI-modell kulcsa nincs beállítva.' }, 503, corsHeaders);

    const url = new URL(request.url);
    if (url.pathname === '/api/intro' && request.method === 'GET') {
      try {
        const text = 'Üdvözöllek a Blue Reaper Musicban. Írd meg a dalodat, válaszd ki a stílust, és hallgasd az énekelt zenédet. Ez a Blue Reaper hangja.';
        const result = await falJson(`https://fal.run/${TTS_MODEL}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text,
            voice: 'Aria',
            language_code: 'hu',
            stability: 0.45,
            apply_text_normalization: 'on'
          })
        }, env.FAL_KEY);
        const introUrl = new URL(result.audio?.url || '');
        if (introUrl.protocol !== 'https:' || !/(^|\.)fal\.media$/i.test(introUrl.hostname) || introUrl.username || introUrl.password || introUrl.port) {
          throw new Error('A belépőhang nem biztonságos címet adott.');
        }
        const introResponse = await fetch(introUrl.href, { redirect: 'error' });
        if (!introResponse.ok) throw new Error(`A belépőhang letöltése sikertelen (${introResponse.status}).`);
        const contentType = introResponse.headers.get('Content-Type') || '';
        if (!/^audio\/(?:mpeg|mp3)/i.test(contentType)) throw new Error('A belépőhang nem MP3-fájlként érkezett.');
        const intro = await introResponse.arrayBuffer();
        if (intro.byteLength > 20 * 1024 * 1024) throw new Error('A belépőhang túl nagy.');
        return new Response(intro, {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'audio/mpeg', 'Cache-Control': 'public, max-age=86400' }
        });
      } catch (error) {
        return json({ error: error instanceof Error ? error.message : 'Nem sikerült elkészíteni a belépőhangot.' }, 502, corsHeaders);
      }
    }
    if (url.pathname === '/api/song' && request.method === 'POST') {
      try {
        const requestBytes = Number(request.headers.get('Content-Length') || 0);
        if (requestBytes > MAX_SONG_REQUEST_BYTES) return json({ error: 'A dal adatai túl nagyok.' }, 413, corsHeaders);
        const rawBody = await request.text();
        if (new TextEncoder().encode(rawBody).byteLength > MAX_SONG_REQUEST_BYTES) return json({ error: 'A dal adatai túl nagyok.' }, 413, corsHeaders);
        let body;
        try { body = JSON.parse(rawBody); }
        catch { return json({ error: 'A dal adatai nem érvényes JSON-formátumúak.' }, 400, corsHeaders); }
        if (!body || typeof body !== 'object' || Array.isArray(body)) return json({ error: 'A dal adatai nem megfelelő formátumúak.' }, 400, corsHeaders);
        const title = String(body.title || '').trim();
        const lyrics = String(body.lyrics || '').trim();
        const style = String(body.style || '').trim();
        if (!title || !lyrics || !style) return json({ error: 'A dalcím, dalszöveg és stílus megadása kötelező.' }, 400, corsHeaders);
        if (title.length > 100 || lyrics.length > 12000 || style.length > 500) return json({ error: 'Túllépted a dalcím, dalszöveg vagy stílus megengedett hosszát.' }, 400, corsHeaders);
        if (body.consent !== true) return json({ error: 'A külső AI-feldolgozás jóváhagyása szükséges.' }, 400, corsHeaders);

        const submitted = await falJson(`${FAL_QUEUE}/${MUSIC_MODEL}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: `${style}, song title: ${title}`,
            lyrics,
            duration: 180,
            num_outputs: 1,
            thinking: false
          })
        }, env.FAL_KEY);
        if (!/^[A-Za-z0-9_-]{1,120}$/.test(String(submitted.request_id || ''))) throw new Error('A zenei modell nem adott vissza feladatazonosítót.');
        return json({ jobId: submitted.request_id }, 202, corsHeaders);
      } catch (error) {
        return json({ error: error instanceof Error ? error.message : 'Nem sikerült elindítani a dalgenerálást.' }, 502, corsHeaders);
      }
    }

    if (url.pathname === '/api/song/status' && request.method === 'GET') {
      try {
        const jobId = url.searchParams.get('jobId') || '';
        if (!/^[A-Za-z0-9_-]{1,120}$/.test(jobId)) return json({ error: 'Érvénytelen dalfeladat-azonosító.' }, 400, corsHeaders);
        const state = await falJson(`${FAL_QUEUE}/${MUSIC_MODEL}/requests/${encodeURIComponent(jobId)}/status`, { method: 'GET' }, env.FAL_KEY);
        if (state.status === 'FAILED' || state.status === 'CANCELLED') return json({ status: 'FAILED', error: String(state.error || 'A zenei modell nem tudta elkészíteni a dalt.').slice(0, 300) }, 200, corsHeaders);
        return json({ status: state.status }, 200, corsHeaders);
      } catch (error) {
        return json({ error: error instanceof Error ? error.message : 'Nem sikerült lekérdezni a dal állapotát.' }, 502, corsHeaders);
      }
    }

    if (url.pathname === '/api/song/audio' && request.method === 'GET') {
      try {
        const jobId = url.searchParams.get('jobId') || '';
        if (!/^[A-Za-z0-9_-]{1,120}$/.test(jobId)) return json({ error: 'Érvénytelen dalfeladat-azonosító.' }, 400, corsHeaders);
        const state = await falJson(`${FAL_QUEUE}/${MUSIC_MODEL}/requests/${encodeURIComponent(jobId)}/status`, { method: 'GET' }, env.FAL_KEY);
        if (state.status !== 'COMPLETED') return json({ error: 'A dal még nem készült el.' }, 409, corsHeaders);
        const result = await falJson(`${FAL_QUEUE}/${MUSIC_MODEL}/requests/${encodeURIComponent(jobId)}`, { method: 'GET' }, env.FAL_KEY);
        const file = result.audios?.[0]?.audio || result.audio;
        if (!file?.url) throw new Error('A zenei modell nem adott vissza hangfájlt.');
        const audioUrl = new URL(file.url);
        if (audioUrl.protocol !== 'https:' || !/(^|\.)fal\.media$/i.test(audioUrl.hostname) || audioUrl.username || audioUrl.password || audioUrl.port) {
          throw new Error('A zenei modell nem biztonságos hangfájl-címet adott.');
        }
        const audioResponse = await fetch(audioUrl.href, { redirect: 'error' });
        if (!audioResponse.ok) throw new Error(`A generált hang letöltése sikertelen (${audioResponse.status}).`);
        const contentLength = Number(audioResponse.headers.get('Content-Length') || 0);
        if (contentLength > MAX_AUDIO_BYTES) return json({ error: 'A generált hangfájl túl nagy.' }, 413, corsHeaders);
        const contentType = file.content_type || audioResponse.headers.get('Content-Type') || '';
        if (!contentType.startsWith('audio/')) throw new Error('A zenei modell érvénytelen hangfájl-formátumot adott.');
        const audio = await audioResponse.arrayBuffer();
        if (audio.byteLength > MAX_AUDIO_BYTES) return json({ error: 'A generált hangfájl túl nagy.' }, 413, corsHeaders);
        return new Response(audio, {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': contentType, 'Cache-Control': 'no-store' }
        });
      } catch (error) {
        return json({ error: error instanceof Error ? error.message : 'Nem sikerült letölteni a generált dalt.' }, 502, corsHeaders);
      }
    }

    if (url.pathname === '/api/video' && request.method === 'POST') {
      try {
        const requestBytes = Number(request.headers.get('Content-Length') || 0);
        if (requestBytes > MAX_IMAGE_BYTES + MAX_AUDIO_BYTES + 1024 * 1024) return json({ error: 'A feltöltés túl nagy.' }, 413, corsHeaders);
        const form = await request.formData();
        const image = form.get('image');
        const audio = form.get('audio');
        const duration = Number(form.get('durationSeconds'));
        if (!(image instanceof File) || !(audio instanceof File)) return json({ error: 'Kép és hangfájl megadása kötelező.' }, 400, corsHeaders);
        if (!['image/jpeg', 'image/png', 'image/webp'].includes(image.type)) return json({ error: 'A kép formátuma legyen JPG, PNG vagy WebP.' }, 415, corsHeaders);
        if (!audio.type.startsWith('audio/')) return json({ error: 'A hangfájl formátuma nem támogatott.' }, 415, corsHeaders);
        if (image.size > MAX_IMAGE_BYTES || audio.size > MAX_AUDIO_BYTES) return json({ error: 'A kép legfeljebb 20 MB, a dal legfeljebb 60 MB lehet.' }, 413, corsHeaders);
        if (!Number.isInteger(duration) || duration < 4 || duration > 300) return json({ error: 'A dal hossza 4 másodperc és 5 perc közé essen.' }, 400, corsHeaders);
        if (form.get('consent') !== 'true') return json({ error: 'A kép- és hanghasználati jogosultság megerősítése szükséges.' }, 400, corsHeaders);

        const [imageUrl, audioUrl] = await Promise.all([uploadMedia(image, env.FAL_KEY), uploadMedia(audio, env.FAL_KEY)]);
        const submitted = await falJson(`${FAL_QUEUE}/${MODEL}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ image_url: imageUrl, audio_url: audioUrl, prompt: VIDEO_PROMPT, resolution: '720p' })
        }, env.FAL_KEY);
        if (!submitted.request_id || !submitted.status_url || !submitted.response_url) throw new Error('A videómodell nem adott vissza feladat-azonosítót.');
        queueUrl(submitted.status_url, submitted.request_id, '/status');
        queueUrl(submitted.response_url, submitted.request_id, '');
        return json({
          jobId: submitted.request_id,
          statusUrl: submitted.status_url,
          responseUrl: submitted.response_url
        }, 202, corsHeaders);
      } catch (error) {
        return json({ error: error instanceof Error ? error.message : 'Nem sikerült elindítani a videógenerálást.' }, 502, corsHeaders);
      }
    }

    if (url.pathname === '/api/video/status' && request.method === 'GET') {
      try {
        const jobId = url.searchParams.get('jobId') || '';
        if (!/^[A-Za-z0-9_-]{1,120}$/.test(jobId)) return json({ error: 'Érvénytelen videófeladat-azonosító.' }, 400, corsHeaders);
        const statusUrl = queueUrl(url.searchParams.get('statusUrl') || '', jobId, '/status');
        const responseUrl = queueUrl(url.searchParams.get('responseUrl') || '', jobId, '');
        const state = await falJson(statusUrl, { method: 'GET' }, env.FAL_KEY);
        if (state.status === 'FAILED' || state.status === 'CANCELLED') return json({ status: 'FAILED', error: String(state.error || 'A videómodell nem tudta elkészíteni a videót.').slice(0, 300) }, 200, corsHeaders);
        if (state.status !== 'COMPLETED') return json({ status: state.status, queuePosition: state.queue_position ?? null }, 200, corsHeaders);
        const result = await falJson(responseUrl, { method: 'GET' }, env.FAL_KEY);
        if (!result.video?.url) throw new Error('A videómodell nem adott vissza videót.');
        const videoUrl = new URL(result.video.url);
        if (videoUrl.protocol !== 'https:' || !/(^|\.)fal\.media$/i.test(videoUrl.hostname) || videoUrl.username || videoUrl.password || videoUrl.port) throw new Error('A videómodell nem biztonságos kimeneti címet adott.');
        return json({ status: 'COMPLETED', videoUrl: videoUrl.href }, 200, corsHeaders);
      } catch (error) {
        return json({ error: error instanceof Error ? error.message : 'Nem sikerült lekérdezni a videó állapotát.' }, 502, corsHeaders);
      }
    }

    if (url.pathname === '/api/video/download' && request.method === 'GET') {
      try {
        const jobId = url.searchParams.get('jobId') || '';
        if (!/^[A-Za-z0-9_-]{1,120}$/.test(jobId)) return json({ error: 'Érvénytelen videófeladat-azonosító.' }, 400, corsHeaders);
        const result = await falJson(`${FAL_QUEUE}/${MODEL}/requests/${encodeURIComponent(jobId)}`, { method: 'GET' }, env.FAL_KEY);
        if (!result.video?.url) throw new Error('A videómodell nem adott vissza videót.');
        const videoUrl = new URL(result.video.url);
        if (videoUrl.protocol !== 'https:' || !/(^|\.)fal\.media$/i.test(videoUrl.hostname) || videoUrl.username || videoUrl.password || videoUrl.port) {
          throw new Error('A videómodell nem biztonságos videófájl-címet adott.');
        }
        const videoResponse = await fetch(videoUrl.href, { redirect: 'error' });
        if (!videoResponse.ok) throw new Error(`A videófájl letöltése sikertelen (${videoResponse.status}).`);
        const contentLength = Number(videoResponse.headers.get('Content-Length') || 0);
        if (contentLength > MAX_VIDEO_BYTES) return json({ error: 'A videófájl meghaladja a 500 MB-os letöltési korlátot.' }, 413, corsHeaders);
        const contentType = videoResponse.headers.get('Content-Type') || '';
        if (!videoResponse.body || !/^video\/mp4(?:;|$)/i.test(contentType)) throw new Error('A videószolgáltatás nem MP4-fájlt adott vissza.');
        let streamedBytes = 0;
        const limitedBody = videoResponse.body.pipeThrough(new TransformStream({
          transform(chunk, controller) {
            streamedBytes += chunk.byteLength;
            if (streamedBytes > MAX_VIDEO_BYTES) throw new Error('A videófájl meghaladja az 500 MB-os letöltési korlátot.');
            controller.enqueue(chunk);
          }
        }));
        return new Response(limitedBody, {
          status: 200,
          headers: {
            ...corsHeaders,
            'Content-Type': contentType,
            'Content-Disposition': 'attachment; filename="blue-reaper-video.mp4"',
            'Cache-Control': 'no-store',
            ...(contentLength ? { 'Content-Length': String(contentLength) } : {})
          }
        });
      } catch (error) {
        return json({ error: error instanceof Error ? error.message : 'Nem sikerült letölteni a videót.' }, 502, corsHeaders);
      }
    }

    return json({ error: 'Az API útvonal nem található.' }, 404, corsHeaders);
  }
};
