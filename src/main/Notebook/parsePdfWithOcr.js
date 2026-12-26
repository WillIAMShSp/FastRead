// OCR a PDF file and return the extracted text.
// Uses `pdfjs-dist` to render each page to an image and `tesseract.js` for OCR.

const fs = require("fs");
const os = require("os");
const path = require("path");
const { createWorker } = require("tesseract.js");
const {
  openPdfDocument,
  renderPageToImage,
} = require("./pdfRenderer");

const TESSERACT_CACHE_DIR = path.join(os.tmpdir(), "fastread-tesseract");

/**
 * OCR a PDF file using Tesseract and return the extracted text.
 * @param {string} pdfPath Path to the PDF file.
 * @returns {Promise<string>} Extracted text.
 */
async function parsePdfWithOcr(pdfPath) {
  if (typeof pdfPath !== "string" || !pdfPath.trim()) {
    throw new Error("A PDF file path is required");
  }

  const { pdfDocument } = await openPdfDocument(pdfPath);
  let worker;

  try {
    if (!pdfDocument || !pdfDocument.numPages) {
      throw new Error("Invalid or empty PDF document");
    }

    fs.mkdirSync(TESSERACT_CACHE_DIR, { recursive: true });
    worker = await createWorker("eng", undefined, {
      cachePath: TESSERACT_CACHE_DIR,
    });
    let fullText = "";

    for (let i = 1; i <= pdfDocument.numPages; i++) {
      try {
        const page = await pdfDocument.getPage(i);
        try {
          const image = await renderPageToImage(page, { scale: 2 });
          const result = await worker.recognize(image.buffer);
          const pageText = result?.data?.text ?? result?.text ?? "";
          if (pageText) {
            fullText += pageText.trim() + "\n";
          }
        } finally {
          page.cleanup();
        }
      } catch (pageErr) {
        console.error(
          `Failed to process page ${i}:`,
          pageErr.message || pageErr,
        );
      }
    }

    return fullText.trim();
  } finally {
    if (worker) {
      await worker.terminate();
    }
    await pdfDocument.destroy();
  }
}

module.exports = parsePdfWithOcr;
