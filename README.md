<div align="center">

# Classical CV Traffic Sign Recognition — Web Workbench

**A minimalist, high-contrast telemetry workbench for real-time 7-class traffic sign classification, backed by an 8-stage physics-based classical computer vision API.**

[![Live on Vercel](https://img.shields.io/badge/Live%20Web%20App-Vercel-000000?logo=vercel&logoColor=white)](https://gtsrd-project.vercel.app/)
[![Backend Repo](https://img.shields.io/badge/Backend%20Repo-Classical__CV__Sign__Detection-181717?logo=github&logoColor=white)](https://github.com/seif-a096/Classical_CV_Sign_Detection)
[![Streamlit Dashboard](https://img.shields.io/badge/Streamlit-Dashboard-FF4B4B?logo=streamlit&logoColor=white)](https://classical-cv-tsr.streamlit.app)

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6.0-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4.0-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

[Live Demo](https://gtsrd-project.vercel.app/) · [Architecture](#architecture--request-flow) · [Features](#features) · [Supported Classes](#supported-classes-7) · [Local Setup](#local-development) · [Author](#author)

</div>

---

## Overview

This repository contains the production web frontend for [**Classical_CV_Sign_Detection**](https://github.com/seif-a096/Classical_CV_Sign_Detection). It provides a responsive browser interface for uploading, pasting, or selecting cropped traffic sign images, validating inputs client-side, proxying requests securely through a Vercel serverless function (so `API_KEY` is never exposed to the browser), and visualizing both calibrated ensemble probabilities and the 8-stage restoration pipeline trace.

---

## Architecture & Request Flow

```mermaid
flowchart LR
    A["Browser UI<br/>Drop / Paste / Sample"] --> B["Client Validation<br/>MIME, <= 2 MB, >= 16px, Aspect <= 3.5:1"]
    B --> C["Canvas Preprocess<br/>Resize <= 512px"]
    C --> D["Vercel Serverless Proxy<br/>POST /api/predict"]
    D -->|"Injects X-API-Key"| E["Railway FastAPI Backend<br/>POST /predict?include_trace=true&include_probabilities=true"]
    E --> F["8-Stage SignCleaningPipeline<br/>+ 7-View HGB/LR/Digit01 Ensemble"]
    F -->|"JSON Telemetry"| G["Workbench UI<br/>Top-3 Probabilities & 8-Stage Trace"]
```

---

## Features

- **Secure Server-Side Proxy (`/api/predict`)**: Both Vercel (`api/predict.ts`) and Vite's local dev middleware (`vite.config.ts`) forward `multipart/form-data` payloads to the Railway inference service while injecting the `X-API-Key` header server-side.
- **Client-Side Input Validation**:
  - Enforces `JPG`, `PNG`, or `WEBP` formats and a `2.00 MB` size ceiling.
  - Verifies minimum resolution (`16×16` px) and rejects extreme uncropped aspect ratios (`> 3.5:1`) with clear user guidance to upload tightly cropped sign frames.
  - Downscales oversized inputs (`> 512` px) on an offscreen `<canvas>` before upload.
- **7-Class Visual Banner & Real Dataset Presets**: Displays crisp SVG icons for all 7 supported classes and provides 4 real dataset test frames (`Speed Limit 20`, `Priority at Intersection`, `Go Straight`, `Stop`) wired directly to the live API.
- **8-Stage Restoration Trace**: Visualizes `stages_triggered` returned by the backend (`glare`, `occlusion`, `rain`, `white_balance`, `gamma`, `contrast`, `sharpen`, `resize`) alongside calibrated Top-3 ensemble probabilities and inference latency (`inference_ms`).
- **Tactile Theme & Audio Feedback**: Dark/light theme switch with optional Web Audio API lamp click feedback and reduced-motion support.

---

## Supported Classes (7)

| ID | Class Name | Description |
| :- | :--- | :--- |
| `00` | **Speed Limit 20** | Red ring, white face, `20` |
| `01` | **Speed Limit 30** | Red ring, white face, `30` |
| `02` | **No Heavy Trucks** | Red ring with truck pictogram |
| `03` | **Priority at Intersection** | Red-bordered warning triangle |
| `04` | **Go Straight** | Blue disc with white upward arrow |
| `05` | **Stop** | Red octagon |
| `06` | **Uneven Road** | Triangular road-surface warning |

---

## Project Structure

```text
GTSR_front_end/
├── api/
│   └── predict.ts                         # Vercel serverless proxy -> Railway FastAPI
├── public/
│   ├── logo.svg                           # App favicon & header mark
│   └── samples/                           # Real cropped PNG test frames
├── src/
│   ├── components/workbench/
│   │   ├── AmbientDotMatrix.tsx           # Background scanning dot matrix
│   │   ├── AttentionViewer.tsx            # Original frame & 8-stage pipeline trace viewer
│   │   ├── ConfidenceBars.tsx             # Top-3 calibrated ensemble probability bars
│   │   ├── HeaderBar.tsx                  # Status, proxy indicator, sound & theme controls
│   │   ├── ImageDropzone.tsx              # Drag-and-drop / paste input with crop guide
│   │   ├── LampThemeSwitch.tsx            # Tactile dark/light toggle
│   │   ├── PredictionPanel.tsx            # Predicted class, ID, confidence & latency
│   │   ├── SampleSelector.tsx             # 4 real cropped PNG presets
│   │   ├── SoundPermissionModal.tsx       # Optional Web Audio unlock prompt
│   │   └── SupportedClassesBanner.tsx     # 7-class SVG legend & active class highlight
│   ├── data/samples.ts                    # Sample preset definitions
│   ├── hooks/useInference.ts              # Abortable inference state machine
│   ├── lib/                               # Class-name utilities & lamp audio synthesizer
│   ├── services/inferenceApi.ts           # Validation, canvas preprocessing & response parser
│   ├── types/inference.ts                 # TypeScript contracts for backend telemetry
│   └── App.tsx                            # Workbench layout
├── .env.example                           # Environment variable template
├── vercel.json                            # Vercel build & SPA rewrite config
└── vite.config.ts                         # Vite config with local /api/predict proxy
```

---

## Local Development

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env` and set `API_KEY` (must match the Railway backend's `API_KEY`):
   ```env
   API_KEY=your_backend_api_key
   INFERENCE_API_URL=https://classicalcvsigndetection-production.up.railway.app/predict?include_trace=true&include_probabilities=true
   ```

3. **Run the dev server:**
   ```bash
   npm run dev
   ```

4. **Type-check & build for production:**
   ```bash
   npm run typecheck && npm run build
   ```

### Vercel Deployment

Set `API_KEY` (or `INFERENCE_API_KEY`) in **Vercel Project Settings → Environment Variables**. `INFERENCE_API_URL` is optional and defaults to the Railway production `/predict` endpoint with `include_trace=true&include_probabilities=true`.

---

## Author

<table align="center">
  <tr>
    <td align="center" width="220">
      <a href="https://github.com/seif-a096">
        <img src="https://github.com/seif-a096.png?size=120" width="90" alt="Seif Atef"/>
      </a><br/>
      <b>Seif Atef</b><br/>
      <a href="https://github.com/seif-a096">@seif-a096</a>
    </td>
  </tr>
</table>
