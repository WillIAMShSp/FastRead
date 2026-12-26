const fs = require("fs");
const os = require("os");
const path = require("path");

const DEFAULT_NOTEBOOK_DIR = path.resolve(__dirname, "../../../res");

/**
 * Resolve a user supplied folder path to an absolute directory.
 * An empty path means the project's default `res` directory.
 */
function resolveNotebookDir(folderPath) {
  if (typeof folderPath !== "string" || !folderPath.trim()) {
    return DEFAULT_NOTEBOOK_DIR;
  }

  let value = folderPath.trim();
  if (value === "~") {
    value = os.homedir();
  } else if (value.startsWith("~/") || value.startsWith("~\\")) {
    value = path.join(os.homedir(), value.slice(2));
  }

  return path.resolve(value);
}

/**
 * Validate a notebook name and strip an optional `.json` suffix.
 */
function normalizeNotebookName(name) {
  if (typeof name !== "string") {
    throw new TypeError("Notebook name must be a string");
  }

  let normalized = name.trim();
  if (normalized.toLowerCase().endsWith(".json")) {
    normalized = normalized.slice(0, -5).trim();
  }

  if (!normalized) {
    throw new Error("Notebook name cannot be empty");
  }
  if (
    normalized === "." ||
    normalized === ".." ||
    normalized.includes("/") ||
    normalized.includes("\\") ||
    normalized.includes("\0")
  ) {
    throw new Error("Notebook name cannot contain path separators");
  }

  return normalized;
}

function getNotebookPath(name, folderPath) {
  const dir = resolveNotebookDir(folderPath);
  const fileName = `${normalizeNotebookName(name)}.json`;
  return { dir, filePath: path.join(dir, fileName) };
}

function createNotebook(name, folderPath) {
  const { dir, filePath } = getNotebookPath(name, folderPath);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(
    filePath,
    JSON.stringify({ data: null, sourcePdf: null }, null, 2),
  );
  return filePath;
}

function writeNotebookData(name, data, folderPath, sourcePdf) {
  const { dir, filePath } = getNotebookPath(name, folderPath);
  let existing = {};
  if (fs.existsSync(filePath)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(filePath, "utf8"));
      if (parsed && typeof parsed === "object") {
        existing = parsed;
      }
    } catch {
      existing = {};
    }
  }

  const content = {
    ...existing,
    data,
    sourcePdf:
      typeof sourcePdf === "string" && sourcePdf
        ? sourcePdf
        : existing.sourcePdf ?? null,
  };
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(content, null, 2));
  return filePath;
}

function getNotebooks(folderPath) {
  const dir = resolveNotebookDir(folderPath);
  if (!fs.existsSync(dir)) {
    return [];
  }

  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".json"))
    .map((entry) => ({ name: entry.name.slice(0, -5) }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

function readNotebook(name, folderPath) {
  const { filePath } = getNotebookPath(name, folderPath);
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function deleteNotebook(name, folderPath) {
  const { filePath } = getNotebookPath(name, folderPath);
  if (!fs.existsSync(filePath)) {
    throw new Error("Notebook not found");
  }
  fs.unlinkSync(filePath);
  return true;
}

module.exports = {
  DEFAULT_NOTEBOOK_DIR,
  resolveNotebookDir,
  normalizeNotebookName,
  getNotebookPath,
  createNotebook,
  writeNotebookData,
  getNotebooks,
  readNotebook,
  deleteNotebook,
};
