import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  LinearProgress,
  Slider,
  Typography,
} from "@mui/material";

function getPivotIndex(word) {
  const length = word.length;
  if (length <= 1) return 0;
  if (length <= 5) return 1;
  if (length <= 9) return 2;
  if (length <= 13) return 3;
  return 4;
}

export default function ReaderScreen({ notebook, setScreen }) {
  const [previewPages, setPreviewPages] = useState([]);
  const [previewTotal, setPreviewTotal] = useState(0);
  const [previewTruncated, setPreviewTruncated] = useState(false);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState(null);

  const [wordIndex, setWordIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [wpm, setWpm] = useState(300);

  const pdfPath = notebook?.pdfPath ?? notebook?.data?.sourcePdf;
  const rawText =
    typeof notebook?.data === "string" ? notebook.data : notebook?.data?.data;
  const text = typeof rawText === "string" ? rawText : "";
  const words = useMemo(
    () => (text.trim() ? text.trim().split(/\s+/) : []),
    [text],
  );
  const currentWord = words[wordIndex] ?? "";
  const pivotIndex = getPivotIndex(currentWord);
  const beforePivot = currentWord.slice(0, pivotIndex);
  const pivotChar = currentWord.charAt(pivotIndex);
  const afterPivot = currentWord.slice(pivotIndex + 1);

  useEffect(() => {
    setWordIndex(0);
    setIsPlaying(false);
  }, [text]);

  useEffect(() => {
    if (!isPlaying || words.length === 0) return undefined;

    if (wordIndex >= words.length - 1) {
      setIsPlaying(false);
      return undefined;
    }

    const timeoutId = setTimeout(() => {
      setWordIndex((index) => index + 1);
    }, 60000 / wpm);

    return () => clearTimeout(timeoutId);
  }, [isPlaying, wordIndex, wpm, words.length]);

  const togglePlay = () => {
    if (words.length === 0) return;
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }
    if (wordIndex >= words.length - 1) {
      setWordIndex(0);
    }
    setIsPlaying(true);
  };

  const restart = () => {
    setWordIndex(0);
    setIsPlaying(false);
  };

  useEffect(() => {
    let cancelled = false;

    if (!pdfPath) {
      setPreviewPages([]);
      setPreviewTotal(0);
      setPreviewTruncated(false);
      setPreviewLoading(false);
      setPreviewError(null);
      return () => {
        cancelled = true;
      };
    }

    setPreviewPages([]);
    setPreviewTotal(0);
    setPreviewTruncated(false);
    setPreviewLoading(true);
    setPreviewError(null);

    if (!window.pdf?.renderPreview) {
      setPreviewLoading(false);
      setPreviewError("PDF preview is not available.");
      return () => {
        cancelled = true;
      };
    }

    window.pdf
      .renderPreview(pdfPath, 240)
      .then((result) => {
        if (cancelled) return;
        setPreviewPages(result?.pages ?? []);
        setPreviewTotal(result?.totalPages ?? result?.pages?.length ?? 0);
        setPreviewTruncated(Boolean(result?.truncated));
      })
      .catch((err) => {
        if (cancelled) return;
        console.error("Failed to render PDF preview", err);
        setPreviewError(
          "Could not render the PDF preview. The source file may be unavailable.",
        );
      })
      .finally(() => {
        if (!cancelled) setPreviewLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [pdfPath]);

  return (
    <Box
      sx={{
        display: "flex",
        width: "100vw",
        height: "100vh",
        overflow: "hidden",
      }}
    >
      {/* Main reading area */}
      <Box
        component="main"
        sx={{
          flex: 1,
          minWidth: 0,
          display: "flex",
          flexDirection: "column",
          gap: 2,
          p: 3,
          overflow: "hidden",
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 2,
            flexShrink: 0,
          }}
        >
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="h4" component="h1" noWrap>
              {notebook?.name || "Untitled Notebook"}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              RSVP reading
            </Typography>
          </Box>
          <Button
            variant="outlined"
            onClick={() => setScreen("main")}
            sx={{ flexShrink: 0 }}
          >
            Main Menu
          </Button>
        </Box>

        <Box
          sx={{
            flex: 1,
            minHeight: 0,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            gap: 2,
            p: 3,
            bgcolor: "grey.50",
            borderRadius: 2,
            border: "1px solid",
            borderColor: "divider",
          }}
        >
          {words.length === 0 ? (
            <Typography color="text.secondary">
              No extracted text is available for this notebook.
            </Typography>
          ) : (
            <>
              <Box
                sx={{
                  flex: 1,
                  width: "100%",
                  minHeight: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  overflow: "hidden",
                }}
              >
                <Box
                  sx={{
                    width: "100%",
                    display: "grid",
                    gridTemplateColumns: "minmax(0, 1fr) auto minmax(0, 1fr)",
                    alignItems: "center",
                    fontFamily: "monospace",
                    fontSize: { xs: 40, md: 64 },
                    fontWeight: 500,
                    lineHeight: 1.1,
                    letterSpacing: 0.5,
                    whiteSpace: "nowrap",
                  }}
                >
                  <Box component="span" sx={{ textAlign: "right" }}>
                    {beforePivot}
                  </Box>
                  <Box
                    component="span"
                    sx={{ color: "error.main", fontWeight: 700 }}
                  >
                    {pivotChar}
                  </Box>
                  <Box component="span" sx={{ textAlign: "left" }}>
                    {afterPivot}
                  </Box>
                </Box>
              </Box>

              <Box
                sx={{
                  width: "100%",
                  maxWidth: 620,
                  display: "flex",
                  flexDirection: "column",
                  gap: 1.5,
                }}
              >
                <LinearProgress
                  variant="determinate"
                  value={((wordIndex + 1) / words.length) * 100}
                  sx={{ borderRadius: 1, height: 6 }}
                />
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: 2,
                  }}
                >
                  <Typography variant="caption" color="text.secondary">
                    Word {wordIndex + 1} of {words.length}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {wpm} WPM
                  </Typography>
                </Box>

                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 1,
                    flexWrap: "wrap",
                  }}
                >
                  <Button
                    variant="contained"
                    onClick={togglePlay}
                    sx={{ minWidth: 100 }}
                  >
                    {isPlaying ? "Pause" : "Play"}
                  </Button>
                  <Button variant="outlined" onClick={restart}>
                    Restart
                  </Button>
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                      ml: 2,
                    }}
                  >
                    <Typography variant="body2" color="text.secondary">
                      Speed
                    </Typography>
                    <Slider
                      value={wpm}
                      onChange={(event, value) => setWpm(value)}
                      min={100}
                      max={900}
                      step={25}
                      size="small"
                      aria-label="Reading speed in words per minute"
                      sx={{ width: 140 }}
                    />
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ minWidth: 64 }}
                    >
                      {wpm} WPM
                    </Typography>
                  </Box>
                </Box>
              </Box>
            </>
          )}
        </Box>
      </Box>

      {/* Side document preview */}
      <Box
        component="aside"
        aria-label="Document preview"
        sx={{
          width: 280,
          flexShrink: 0,
          display: "flex",
          flexDirection: "column",
          minHeight: 0,
          borderLeft: "1px solid",
          borderColor: "divider",
          bgcolor: "grey.100",
        }}
      >
        <Box
          sx={{
            p: 2,
            flexShrink: 0,
            borderBottom: "1px solid",
            borderColor: "divider",
          }}
        >
          <Typography variant="subtitle1" fontWeight={600}>
            Document Preview
          </Typography>
          {previewTotal > 0 && (
            <Typography variant="caption" color="text.secondary">
              {previewTruncated
                ? `Showing ${previewPages.length} of ${previewTotal} pages`
                : `${previewTotal} ${previewTotal === 1 ? "page" : "pages"}`}
            </Typography>
          )}
        </Box>

        <Box
          sx={{
            flex: 1,
            minHeight: 0,
            overflowY: "auto",
            p: 2,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 2,
          }}
        >
          {previewLoading && (
            <Box sx={{ py: 3, textAlign: "center" }}>
              <CircularProgress size={24} />
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                Rendering preview…
              </Typography>
            </Box>
          )}

          {!previewLoading && previewError && (
            <Alert severity="warning" sx={{ width: "100%" }}>
              {previewError}
            </Alert>
          )}

          {!previewLoading && !previewError && !pdfPath && (
            <Typography variant="body2" color="text.secondary">
              No PDF source is attached to this notebook.
            </Typography>
          )}

          {!previewLoading &&
            !previewError &&
            previewPages.map((page) => (
              <Box key={page.pageNumber} sx={{ width: "100%" }}>
                <Box
                  component="img"
                  src={page.dataUrl}
                  alt={`Page ${page.pageNumber} preview`}
                  sx={{
                    display: "block",
                    width: "100%",
                    height: "auto",
                    bgcolor: "white",
                    boxShadow: 1,
                    borderRadius: 0.5,
                  }}
                />
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ display: "block", mt: 0.5, textAlign: "center" }}
                >
                  Page {page.pageNumber}
                </Typography>
              </Box>
            ))}
        </Box>
      </Box>
    </Box>
  );
}
