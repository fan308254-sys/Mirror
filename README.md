# Smart Mirror

A mobile-friendly mirror PWA with front-camera preview, mirror mode, automatic ring-light effect, manual brightness, and camera-frame based dark/normal/bright detection.

## Run locally

```bash
npm install
npm run dev -- --host 0.0.0.0
```

Open the HTTPS deployment or `http://localhost:5173`. Camera permissions are required. Most browsers block camera access on insecure non-localhost pages.

## Production

```bash
npm install
npm run build
npm run preview -- --host 0.0.0.0
```

The generated `dist/` folder can be deployed to any static hosting provider. The app is a PWA and can be installed from a supported mobile browser.

## Features

- Front camera mirror preview
- Mirror on/off
- Auto ring-light effect
- Manual ring-light brightness from 0–100%
- Dark / Normal / Bright detection
- Natural / Warm ring-light appearance
- Responsive mobile UI
- PWA manifest and service worker
- Camera processing stays in the browser; frames are not uploaded by this app

## Important

The light detector estimates scene brightness from the camera preview. It is not the phone's dedicated ambient-light sensor, so thresholds can vary between devices and rooms.
