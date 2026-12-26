import React, { useCallback, useRef, useState } from "react";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";

/**
 * Hook that shows a Material UI text input dialog and resolves the promise
 * returned by `confirm` with the entered value (or `null` when cancelled).
 */
export default function useTextInputModal() {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [input, setInput] = useState("");
  const resolverRef = useRef(null);

  const finish = useCallback((value) => {
    setOpen(false);
    const resolve = resolverRef.current;
    resolverRef.current = null;
    if (resolve) resolve(value);
  }, []);

  const confirm = useCallback((promptMessage) => {
    return new Promise((resolve) => {
      // Resolve any prompt that was still pending before showing a new one.
      if (resolverRef.current) {
        const previousResolve = resolverRef.current;
        resolverRef.current = null;
        previousResolve(null);
      }
      resolverRef.current = resolve;
      setMessage(promptMessage || "");
      setInput("");
      setOpen(true);
    });
  }, []);

  const handleConfirm = () => {
    const value = input.trim();
    finish(value || null);
  };

  const TextInputDialog = (
    <Dialog
      open={open}
      onClose={() => finish(null)}
      fullWidth
      maxWidth="sm"
    >
      <DialogTitle>{message}</DialogTitle>
      <DialogContent>
        <TextField
          autoFocus
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") handleConfirm();
          }}
          placeholder="Untitled"
          fullWidth
          sx={{ mt: 1 }}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={() => finish(null)}>Cancel</Button>
        <Button
          variant="contained"
          color="primary"
          onClick={handleConfirm}
        >
          Confirm
        </Button>
      </DialogActions>
    </Dialog>
  );

  return { confirm, TextInputDialog };
}
