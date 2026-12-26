import React from "react";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemText from "@mui/material/ListItemText";
import IconButton from "@mui/material/IconButton";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import DeleteIcon from "@mui/icons-material/Delete";

/**
 * Dialog for choosing one of the notebooks found in a folder.
 */
export default function NotebookDialog({
  open,
  notebooks = [],
  onSelect,
  onDelete,
  onClose,
}) {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Open an existing notebook</DialogTitle>
      <DialogContent>
        <Typography variant="subtitle2" gutterBottom>
          Select a notebook to open it, or delete it.
        </Typography>
        <List sx={{ mt: 2 }}>
          {notebooks.length === 0 && (
            <ListItemButton disabled>
              <ListItemText primary="No notebooks found" />
            </ListItemButton>
          )}
          {notebooks.map((notebook) => (
            <ListItem
              key={notebook.name}
              disablePadding
              secondaryAction={
                <IconButton
                  edge="end"
                  aria-label={`Delete ${notebook.name}`}
                  onClick={() => onDelete(notebook.name)}
                >
                  <DeleteIcon />
                </IconButton>
              }
            >
              <ListItemButton onClick={() => onSelect(notebook.name)}>
                <ListItemText primary={notebook.name} />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
      </DialogActions>
    </Dialog>
  );
}
