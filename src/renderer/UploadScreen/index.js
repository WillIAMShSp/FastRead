import React from "react";
import {
  Alert,
  Box,
  Typography,
  Button,
  TextField,
  CircularProgress,
} from "@mui/material";

export default function UploadScreen({ setScreen, notebook, setNotebook }) {
  const [file, setFile] = React.useState(null);
  const [error, setError] = React.useState(null);
  const [status, setStatus] = React.useState(null);
  const [processing, setProcessing] = React.useState(false);

  const notebookName = notebook?.name;
  const folderPath = notebook?.folderPath ?? "";

  const handleFileChange = (event) => {
    const selected = event.target.files?.[0];
    if (!selected) {
      setFile(null);
      setError(null);
      return;
    }
    const isPdf =
      selected.type === "application/pdf" ||
      selected.name.toLowerCase().endsWith(".pdf");
    if (!isPdf) {
      setError("Please select a PDF file");
      setFile(null);
      return;
    }
    setError(null);
    setStatus(null);
    setFile(selected);
  };

  const handleUpload = async () => {
    if (!file) {
      setError("Please select a PDF file");
      return;
    }
    if (!notebookName) {
      setError("No notebook is selected");
      return;
    }

    setError(null);
    setProcessing(true);
    setStatus("Running OCR…");
    try {
      const filePath =
        window.filesystem.getPathForFile?.(file) ?? file.path;
      if (!filePath) {
        throw new Error("Could not resolve the selected file path");
      }

      const text = await window.ocr.parsePdf(filePath);
      setStatus("OCR completed – writing to notebook…");
      await window.filesystem.writeNotebookData(
        notebookName,
        text,
        folderPath,
        filePath,
      );
      setNotebook?.((previous) => ({
        ...(previous || {}),
        name: notebookName,
        folderPath,
        data: text,
        pdfPath: filePath,
      }));
      setStatus("Upload complete.");
      setScreen("reader");
    } catch (err) {
      console.error("OCR failed", err);
      setError("OCR failed – see console for details.");
    } finally {
      setProcessing(false);
    }
  };

  return (
    <Box sx={{ p: 4, textAlign: "center" }}>
      <Typography variant="h4" gutterBottom>
        Upload PDF to {notebookName || "your notebook"}
      </Typography>
      <TextField
        type="file"
        accept="application/pdf"
        onChange={handleFileChange}
        error={!!error}
        helperText={error}
        fullWidth
        disabled={processing}
        slotProps={{ inputLabel: { shrink: true } }}
        inputProps={{ style: { display: "block" } }}
      />
      <Box sx={{ mt: 2 }}>
        <Button
          variant="contained"
          onClick={handleUpload}
          disabled={!file || processing}
          sx={{ mt: 2 }}
        >
          {processing ? "Processing…" : "Upload"}
        </Button>
      </Box>
      {processing && <CircularProgress size={24} sx={{ mt: 2 }} />}
      {status && !error && (
        <Alert severity={status === "Upload complete." ? "success" : "info"} sx={{ mt: 2 }}>
          {status}
        </Alert>
      )}
      {error && (
        <Alert severity="error" sx={{ mt: 2 }}>
          {error}
        </Alert>
      )}
      <Box sx={{ mt: 2 }}>
        <Button variant="text" onClick={() => setScreen("main")}>
          Back to Main Menu
        </Button>
      </Box>
    </Box>
  );
}
