# Secure song and video API setup

This Worker keeps the fal.ai key off the public GitHub Pages app. A single app request sends the lyrics, title, style, and one photo. The Worker generates a sung track with ACE-Step 1.5, then uploads the photo and generated audio to fal.ai and queues an OmniHuman v2 singing video. The app downloads the generated MP3 and streams the MP4 through the Worker for an in-app download button.

## Required accounts and secrets

1. Create a Cloudflare account and an API token with permission to edit Workers Scripts.
2. Create a fal.ai API key. Both music and video generation may be billed by fal.ai. The app asks for confirmation before every generation; check the current prices in your fal.ai dashboard.
3. In the GitHub repository, open **Settings → Secrets and variables → Actions** and add:
   - `CLOUDFLARE_ACCOUNT_ID`
   - `CLOUDFLARE_API_TOKEN`
   - `FAL_KEY`
   - `BRM_VIDEO_ACCESS_CODE` (a long random password of your choice)
4. Open **Actions → Deploy private song and video API → Run workflow**.
5. After deployment, copy the Worker URL shown in the job log. In **Dalírás → Egyszeri API-beállítás**, enter that URL and the same `BRM_VIDEO_ACCESS_CODE`.

Never put `FAL_KEY` in the website or send it in chat. The Worker accepts requests only from the GitHub Pages origin, requires the access code, and limits image/audio upload sizes. Lyrics, title, style, image, and generated audio are sent to fal.ai for processing after consent. Only use images and lyrics you have permission to use.

The app generates a 3-minute song and uses its audio for the video. fal.ai pricing and model availability can change; confirm both model prices in the fal.ai dashboard before generating.
