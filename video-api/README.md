# Secure video API setup

This Worker keeps the fal.ai key off the public GitHub Pages app. It uploads the selected image and song to fal.ai and queues a full-length OmniHuman v2 image-and-audio video.

## Required accounts and secrets

1. Create a Cloudflare account and an API token with permission to edit Workers Scripts.
2. Create a fal.ai API key. Video usage is billed by fal.ai; the app shows an estimate and asks for confirmation before every generation.
3. In the GitHub repository, open **Settings → Secrets and variables → Actions** and add:
   - `CLOUDFLARE_ACCOUNT_ID`
   - `CLOUDFLARE_API_TOKEN`
   - `FAL_KEY`
   - `BRM_VIDEO_ACCESS_CODE` (a long random password of your choice)
4. Open **Actions → Deploy private video API → Run workflow**.
5. After deployment, copy the Worker URL shown in the job log. In the app's **Hangfelolvasó → Énekes videó készítése képből** panel, enter that URL and the same `BRM_VIDEO_ACCESS_CODE`.

Never put `FAL_KEY` in the website or send it in chat. The Worker accepts requests only from the GitHub Pages origin, requires the access code, and limits image/audio upload sizes. Image and audio files are sent to fal.ai for processing. Only use images and songs you have permission to use.

The generated video is as long as the selected audio, up to 5 minutes. fal.ai pricing can change; confirm the current model price in the fal.ai dashboard before generating.
