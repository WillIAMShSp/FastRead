import React, { useEffect, useState } from "react";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";

/**
 * A dialog that lets the user choose the folder in which notebooks are stored.
 * The selected folder is returned through `onSubmit` (an empty string means
 * the default folder). Cancelling calls `onClose`.
 */
export default function FolderDialog({
  open,
  onSubmit,
  onClose,
  value = "",
}) {
  const [folderPath, setFolderPath] = useState(value);

  useEffect(() => {
    if (open) {
      setFolderPath(value);
    }
  }, [open, value]);

  const handleSubmit = () => {
    onSubmit(folderPath.trim());
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Choose the folder for your notebooks</DialogTitle>
      <DialogContent>
        <Typography variant="subtitle2" gutterBottom>
          The folder path where FastRead will store your notebooks.
        </Typography>
        <TextField
          value={folderPath}
          onChange={(event) => setFolderPath(event.target.value)}
          placeholder="e.g. ~/Documents/FastRead"
          helperText="Leave blank to use the default notebooks folder."
          fullWidth
          sx={{ mt: 2 }}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="contained" color="primary" onClick={handleSubmit}>
          Save
        </Button>
      </DialogActions>
    </Dialog>
  );
}
