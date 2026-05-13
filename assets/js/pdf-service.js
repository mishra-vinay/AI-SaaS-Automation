(function () {
  const MAX_TEXT_CHARS = 42000;

  function delay(ms) {
    return new Promise((resolve) => window.setTimeout(resolve, ms));
  }

  function cleanText(text) {
    return String(text || "")
      .replace(/\u0000/g, " ")
      .replace(/[\t\f\v]+/g, " ")
      .replace(/\r\n/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .split("\n")
      .map((line) => line.replace(/\s{2,}/g, " ").trim())
      .filter(Boolean)
      .join("\n")
      .trim();
  }

  function validatePdf(file, maxSizeMb = 20) {
    if (!file) throw new Error("Choose a PDF document before starting analysis.");
    const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
    if (!isPdf) throw new Error("Only PDF files are supported in this workspace.");
    if (file.size <= 0) throw new Error("This PDF appears to be empty. Upload a readable document.");
    if (file.size > maxSizeMb * 1024 * 1024) {
      throw new Error(`PDF files must be ${maxSizeMb}MB or smaller for the static edition.`);
    }
  }

  async function waitForPdfJs() {
    for (let attempt = 0; attempt < 24; attempt += 1) {
      if (window.pdfjsLib) return window.pdfjsLib;
      await delay(100);
    }
    throw new Error("The browser PDF extraction engine did not load. Check your internet connection and refresh.");
  }

  async function extractText(file, options = {}) {
    validatePdf(file, options.maxSizeMb || 20);
    const pdfjsLib = await waitForPdfJs();
    pdfjsLib.GlobalWorkerOptions.workerSrc =
      "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

    const buffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: buffer, useWorkerFetch: true }).promise;
    const pages = [];

    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
      const page = await pdf.getPage(pageNumber);
      const content = await page.getTextContent({ normalizeWhitespace: true, disableCombineTextItems: false });
      const pageText = content.items
        .map((item) => item.str)
        .join(" ")
        .replace(/\s+/g, " ")
        .trim();
      if (pageText) pages.push(pageText);
    }

    const cleaned = cleanText(pages.join("\n\n"));
    const readableCharacters = cleaned.replace(/\s/g, "").length;
    const truncated = cleaned.length > MAX_TEXT_CHARS;
    const text = truncated ? cleaned.slice(0, MAX_TEXT_CHARS) : cleaned;

    return {
      text,
      pageCount: pdf.numPages,
      charCount: cleaned.length,
      truncated,
      scanned: readableCharacters < 60,
      extractionEngine: "pdf.js-browser",
    };
  }

  window.PdfService = {
    validatePdf,
    extractText,
    cleanText,
  };
})();
