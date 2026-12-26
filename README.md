# FastRead

FastRead is an Electron desktop app for speed-reading PDFs. It extracts text from a PDF with OCR, shows a page-thumbnail preview in a side panel, and presents the extracted text one word at a time in RSVP (Rapid Serial Visual Presentation) mode.

## About This Project

This project was built as a hands-on sandbox experience to practice orchestrating AI towards a useful, usable, and polished goal, as well as testing the capabilities of Local AI agents with limited compute.

## Features

- Create, open, and delete notebooks stored as JSON files
- Choose a notebook folder, or use the default `res/` folder
- Upload a PDF and extract its text with Tesseract OCR
- Side panel with PDF page previews rendered by PDF.js
- RSVP reader with:
  - Play / pause / restart
  - Adjustable speed from 100–900 WPM
  - Centered red pivot character to reduce eye movement
  - Progress bar and word counter
- Notebooks remember the original PDF path so previews work when the notebook is reopened

## Requirements

- Node.js (Electron 45 requires a recent Node version)
- npm
- Network access on first OCR use (Tesseract downloads `eng.traineddata`, then caches it in the system temp directory)

## Setup

```bash
npm install
```

## Running in development

Start the webpack dev server:

```bash
npm start
```

In another terminal, launch Electron:

```bash
npm run electron
```

The dev server runs on `http://localhost:5555`.

## Production build

```bash
npm run build
npx electron .
```

The build output is written to `dist/`.

## Notebook format

Notebooks are saved as `<name>.json` in the chosen folder:

```json
{
  "data": "Extracted PDF text...",
  "sourcePdf": "/absolute/path/to/original.pdf"
}
```

`sourcePdf` points to the original PDF used for the side-panel preview. Deleting a notebook removes only its JSON file, not the original PDF.

## Project structure

```text
src/
├── Components/          MUI dialogs for input, folders, notebooks, confirmation
├── main/
│   ├── main.js          Electron main process and IPC handlers
│   ├── preload.js       Context-bridge APIs exposed to the renderer
│   └── Notebook/        Storage, PDF rendering, and OCR helpers
└── renderer/
    ├── App.js           Screen routing
    ├── MainMenu/        Create/open/delete notebooks
    ├── UploadScreen/    PDF selection and OCR upload
    └── ReaderScreen/    RSVP reader and side preview
```

## License

MIT
