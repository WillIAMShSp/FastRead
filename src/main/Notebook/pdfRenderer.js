const fs = require("fs");
const path = require("path");
// pdfjs-dist renders text using Path2D from @napi-rs/canvas; using the
// node-canvas context here produces blank pages.
const { createCanvas } = require("@napi-rs/canvas");

let pdfjsLibPromise;

async function loadPdfJs() {
  // pdfjs-dist v4 ships ES modules only, so load its legacy build dynamically.
  if (!pdfjsLibPromise) {
    pdfjsLibPromise = import("pdfjs-dist/legacy/build/pdf.mjs");
  }
  return pdfjsLibPromise;
}

async function openPdfDocument(pdfPath) {
  if (typeof pdfPath !== "string" || !pdfPath.trim()) {
    throw new Error("A PDF file path is required");
  }

  const pdfjsLib = await loadPdfJs();
  const data = new Uint8Array(await fs.promises.readFile(pdfPath));
  const pdfjsRoot = path.dirname(require.resolve("pdfjs-dist/package.json"));
  const loadingTask = pdfjsLib.getDocument({
    data,
    standardFontDataUrl: path.join(pdfjsRoot, "standard_fonts") + path.sep,
    cMapUrl: path.join(pdfjsRoot, "cmaps") + path.sep,
    cMapPacked: true,
  });

  const pdfDocument = await loadingTask.promise;
  return { pdfDocument };
}

/**
 * Convert a single PDF page to a PNG image buffer.
 * @param {object} page - PDFJS page object.
 * @param {{ scale?: number, maxWidth?: number }} options
 * @returns {Promise<{ buffer: Buffer, width: number, height: number }>}
 */
async function renderPageToImage(page, { scale = 2, maxWidth } = {}) {
  const baseViewport = page.getViewport({ scale: 1 });
  const actualScale = maxWidth ? maxWidth / baseViewport.width : scale;
  const viewport = page.getViewport({ scale: actualScale });
  const width = Math.max(1, Math.ceil(viewport.width));
  const height = Math.max(1, Math.ceil(viewport.height));
  const canvas = createCanvas(width, height);
  const context = canvas.getContext("2d");

  await page.render({
    canvasContext: context,
    viewport,
  }).promise;

  return {
    buffer: canvas.toBuffer("image/png"),
    width,
    height,
  };
}

/**
 * Render PDF page thumbnails for a side-panel preview.
 */
async function renderPdfPreview(pdfPath, maxWidth = 240, maxPages = 25) {
  const { pdfDocument } = await openPdfDocument(pdfPath);

  try {
    const totalPages = pdfDocument.numPages;
    if (!totalPages) {
      throw new Error("Invalid or empty PDF document");
    }

    const pageLimit = Math.min(totalPages, maxPages);
    const pages = [];

    for (let pageNumber = 1; pageNumber <= pageLimit; pageNumber++) {
      const page = await pdfDocument.getPage(pageNumber);
      try {
        const image = await renderPageToImage(page, { maxWidth });
        pages.push({
          pageNumber,
          width: image.width,
          height: image.height,
          dataUrl: `data:image/png;base64,${image.buffer.toString("base64")}`,
        });
      } finally {
        page.cleanup();
      }
    }

    return {
      pages,
      totalPages,
      truncated: totalPages > pageLimit,
    };
  } finally {
    await pdfDocument.destroy();
  }
}

module.exports = {
  openPdfDocument,
  renderPageToImage,
  renderPdfPreview,
};
