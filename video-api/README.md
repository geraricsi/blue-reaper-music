# Secure song and video API setup

This Worker keeps the fal.ai key off the public GitHub Pages app. Song generation and video generation are separate requests: the song endpoint generates and returns a sung track, while the video endpoint accepts a photo and an audio track selected from the local library, then queues an OmniHuman v2 singing video. The app downloads the generated MP3 and streams the MP4 through the Worker for an in-app download button.

## Required accounts and secrets

1. Create a Cloudflare account and an API token with permission to edit Workers Scripts.
2. Create a fal.ai API key. Both music and video generation may be billed by fal.ai. The app asks for confirmation before every generation; check the current prices in your fal.ai dashboard.
3. In the GitHub repository, open **Settings → Secrets and variables → Actions** and add:
   - `CLOUDFLARE_ACCOUNT_ID`
   - `CLOUDFLARE_API_TOKEN`
   - `FAL_KEY`
4. Open **Actions → Deploy private song and video API → Run workflow**.
5. Copy the deployed Worker URL shown in the job log and set it as `window.BRM_API_URL` in `config.js`. Push the change so GitHub Pages serves the public URL.

Never put `FAL_KEY` in the website or send it in chat. The Worker accepts requests only from the configured GitHub Pages origin and limits image/audio upload sizes. Lyrics, title, style, image, generated audio, and the intro text are sent to fal.ai for processing after consent. Only use images and lyrics you have permission to use.

The song and video can each be generated independently. Videos accept library audio from 4 seconds to 5 minutes. fal.ai pricing and model availability can change; confirm model prices in the fal.ai dashboard before generating.
