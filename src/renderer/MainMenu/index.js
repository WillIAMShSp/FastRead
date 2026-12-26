import React, { useCallback, useRef, useState } from "react";
import useTextInputModal from "../../Components/TextInputDialog";
import FolderDialog from "../../Components/FolderDialog";
import NotebookDialog from "../../Components/NotebookDialog";
import ConfirmDialog from "../../Components/ConfirmDialog";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Box from "@mui/material/Box";
import Alert from "@mui/material/Alert";

export default function MainMenu({ setScreen, setNotebook }) {
  const { confirm, TextInputDialog } = useTextInputModal();
  const [folderOpen, setFolderOpen] = useState(false);
  const [folderPath, setFolderPath] = useState("");
  const [notebooksOpen, setNotebooksOpen] = useState(false);
  const [notebooks, setNotebooks] = useState([]);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [error, setError] = useState(null);
  const pendingFolderRef = useRef(null);
  const openFolderRef = useRef("");

  const askForFolder = useCallback((initialValue) => {
    return new Promise((resolve) => {
      if (pendingFolderRef.current) {
        const previousResolve = pendingFolderRef.current;
        pendingFolderRef.current = null;
        previousResolve(null);
      }
      pendingFolderRef.current = resolve;
      setFolderPath(initialValue || "");
      setFolderOpen(true);
    });
  }, []);

  const finishFolderDialog = (value) => {
    setFolderOpen(false);
    const resolve = pendingFolderRef.current;
    pendingFolderRef.current = null;
    if (resolve) resolve(value);
  };

  const handleCreate = async () => {
    const name = await confirm("Please insert the name of your new notebook");
    if (!name) {
      return;
    }

    const chosenFolder = await askForFolder(folderPath);
    if (chosenFolder === null) {
      return;
    }

    setError(null);
    try {
      await window.filesystem.createNotebook(name, chosenFolder);
      setFolderPath(chosenFolder);
      setNotebook({ name, folderPath: chosenFolder });
      setScreen("upload");
    } catch (err) {
      console.error("Failed to create notebook", err);
      setError(err?.message || "Failed to create notebook");
    }
  };

  const handleOpenNotebook = async () => {
    const chosenFolder = await askForFolder(folderPath);
    if (chosenFolder === null) {
      return;
    }

    setError(null);
    try {
      const foundNotebooks =
        await window.filesystem.getNotebooks(chosenFolder);
      if (!foundNotebooks || foundNotebooks.length === 0) {
        setError("No notebooks were found in that folder.");
        return;
      }
      setFolderPath(chosenFolder);
      openFolderRef.current = chosenFolder;
      setNotebooks(foundNotebooks);
      setNotebooksOpen(true);
    } catch (err) {
      console.error("Failed to list notebooks", err);
      setError(err?.message || "Failed to list notebooks");
    }
  };

  const handleNotebookSelect = async (name) => {
    setNotebooksOpen(false);
    setError(null);
    try {
      const folder = openFolderRef.current;
      const saved = await window.filesystem.readNotebook(name, folder);
      setNotebook({
        name,
        folderPath: folder,
        data: saved?.data,
        pdfPath: saved?.sourcePdf,
      });
      setScreen("reader");
    } catch (err) {
      console.error("Failed to open notebook", err);
      setError(err?.message || "Failed to open notebook");
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setError(null);
    try {
      await window.filesystem.deleteNotebook(
        deleteTarget,
        openFolderRef.current,
      );
      const remaining = notebooks.filter(
        (notebook) => notebook.name !== deleteTarget,
      );
      setNotebooks(remaining);
      if (remaining.length === 0) {
        setNotebooksOpen(false);
      }
      setDeleteTarget(null);
    } catch (err) {
      console.error("Failed to delete notebook", err);
      setError(err?.message || "Failed to delete notebook");
      setDeleteTarget(null);
    }
  };

  return (
    <Container
      sx={{
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        gap: 2,
      }}
    >
      <Box sx={{ mb: 2 }}>
        <Typography variant="h2" component="h1" align="center" gutterBottom>
          FastRead
        </Typography>
      </Box>
      {error && (
        <Alert severity="error" onClose={() => setError(null)}>
          {error}
        </Alert>
      )}
      <Button
        variant="contained"
        color="primary"
        size="large"
        onClick={handleCreate}
        sx={{ minWidth: 200 }}
      >
        Create Notebook
      </Button>
      <Button
        variant="outlined"
        color="secondary"
        size="large"
        onClick={handleOpenNotebook}
        sx={{ minWidth: 200 }}
      >
        Open Notebook
      </Button>
      <FolderDialog
        open={folderOpen}
        value={folderPath}
        onSubmit={finishFolderDialog}
        onClose={() => finishFolderDialog(null)}
      />
      <NotebookDialog
        open={notebooksOpen}
        notebooks={notebooks}
        onSelect={handleNotebookSelect}
        onDelete={setDeleteTarget}
        onClose={() => setNotebooksOpen(false)}
      />
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete notebook?"
        message={`Delete "${deleteTarget ?? ""}"? This cannot be undone.`}
        confirmLabel="Delete"
        onConfirm={handleConfirmDelete}
        onClose={() => setDeleteTarget(null)}
      />
      {TextInputDialog}
    </Container>
  );
}
