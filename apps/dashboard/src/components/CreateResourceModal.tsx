import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import InputLabel from "@mui/material/InputLabel";
import FormControl from "@mui/material/FormControl";
import CircularProgress from "@mui/material/CircularProgress";
import { createResource } from "../api/resources";
import type { CreateResourceInput } from "../types/resource";

const CATEGORIES = [
  "Article",
  "Blog",
  "Video",
  "GitHub",
  "Documentation",
  "Docs",
  "Other",
];

interface CreateResourceModalProps {
  open: boolean;
  onClose: () => void;
}

const inputStyles = {
  "& .MuiOutlinedInput-root": {
    backgroundColor: "#0F0F10",
    "& fieldset": { borderColor: "#2A2A30" },
    "&:hover fieldset": { borderColor: "#3A3A45" },
    "&.Mui-focused fieldset": { borderColor: "#7C6AF7" },
  },
  "& .MuiInputLabel-root": { color: "#8A8A9A" },
  "& .MuiInputLabel-root.Mui-focused": { color: "#7C6AF7" },
  "& .MuiInputBase-input": { color: "#E8E8ED", fontSize: 13 },
  "& .MuiInputBase-input::placeholder": { color: "#8A8A9A" },
};

export default function CreateResourceModal({
  open,
  onClose,
}: CreateResourceModalProps) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState<CreateResourceInput>({
    url: "",
    title: "",
    context: "",
    category: "Article",
    reminderAt: "",
  });
  const [error, setError] = useState("");

  const mutation = useMutation({
    mutationFn: createResource,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["resources"] });
      queryClient.invalidateQueries({ queryKey: ["resources-due"] });
      handleClose();
    },
    onError: () => {
      setError("Failed to create resource. Please try again.");
    },
  });

  function handleClose() {
    setForm({
      url: "",
      title: "",
      context: "",
      category: "Article",
      reminderAt: "",
    });
    setError("");
    onClose();
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!form.url.trim()) return setError("URL is required.");
    if (!form.title.trim()) return setError("Title is required.");
    if (!form.reminderAt) return setError("Reminder date is required.");
    mutation.mutate(form);
  }

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      slotProps={{
        paper: {
          sx: {
            background: "#1A1A1E",
            border: "1px solid #2A2A30",
            borderRadius: "10px",
            boxShadow: "0 20px 60px rgba(0,0,0,0.6)",
          },
        },
      }}
    >
      <DialogTitle
        sx={{
          color: "#E8E8ED",
          fontSize: 15,
          fontWeight: 600,
          borderBottom: "1px solid #2A2A30",
          pb: 1.5,
          pt: 2,
          px: 2.5,
        }}
      >
        Add Learning Resource
      </DialogTitle>

      <form onSubmit={handleSubmit}>
        <DialogContent
          sx={{
            px: 2.5,
            py: 2,
            display: "flex",
            flexDirection: "column",
            gap: 1.5,
          }}
        >
          <TextField
            label="URL"
            placeholder="https://..."
            value={form.url}
            onChange={(e) => setForm({ ...form, url: e.target.value })}
            fullWidth
            size="small"
            sx={inputStyles}
          />
          <TextField
            label="Title"
            placeholder="What is this about?"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            fullWidth
            size="small"
            sx={inputStyles}
          />
          <TextField
            label="Context"
            placeholder="Why do you want to read this?"
            value={form.context}
            onChange={(e) => setForm({ ...form, context: e.target.value })}
            fullWidth
            size="small"
            multiline
            rows={2}
            sx={inputStyles}
          />
          <FormControl fullWidth size="small">
            <InputLabel
              sx={{
                color: "#8A8A9A",
                "&.Mui-focused": { color: "#7C6AF7" },
              }}
            >
              Category
            </InputLabel>
            <Select
              value={form.category}
              label="Category"
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              sx={{
                backgroundColor: "#0F0F10",
                color: "#E8E8ED",
                fontSize: 13,
                "& .MuiOutlinedInput-notchedOutline": {
                  borderColor: "#2A2A30",
                },
                "&:hover .MuiOutlinedInput-notchedOutline": {
                  borderColor: "#3A3A45",
                },
                "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                  borderColor: "#7C6AF7",
                },
                "& .MuiSvgIcon-root": { color: "#8A8A9A" },
              }}
              MenuProps={{
                slotProps: {
                  paper: {
                    sx: {
                      background: "#1A1A1E",
                      border: "1px solid #2A2A30",
                      borderRadius: "8px",
                      "& .MuiMenuItem-root": {
                        color: "#E8E8ED",
                        fontSize: 13,
                        "&:hover": { background: "#2A2A30" },
                        "&.Mui-selected": {
                          background: "rgba(124,106,247,0.15)",
                          color: "#7C6AF7",
                        },
                      },
                    },
                  },
                },
              }}
            >
              {CATEGORIES.map((cat) => (
                <MenuItem key={cat} value={cat}>
                  {cat}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <TextField
            label="Remind me on"
            type="datetime-local"
            value={form.reminderAt}
            onChange={(e) => setForm({ ...form, reminderAt: e.target.value })}
            fullWidth
            size="small"
            slotProps={{ inputLabel: { shrink: true } }}
            sx={{
              ...inputStyles,
              '& input[type="datetime-local"]::-webkit-calendar-picker-indicator':
                {
                  filter: "invert(0.5)",
                },
            }}
          />
          {error && (
            <div style={{ color: "#EF4444", fontSize: 12, marginTop: -4 }}>
              {error}
            </div>
          )}
        </DialogContent>

        <DialogActions
          sx={{
            borderTop: "1px solid #2A2A30",
            px: 2.5,
            py: 1.5,
            gap: 1,
          }}
        >
          <Button
            onClick={handleClose}
            size="small"
            sx={{
              color: "#8A8A9A",
              fontSize: 13,
              textTransform: "none",
              "&:hover": {
                color: "#E8E8ED",
                background: "rgba(255,255,255,0.04)",
              },
            }}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            size="small"
            disabled={mutation.isPending}
            sx={{
              background: "#7C6AF7",
              color: "#fff",
              fontSize: 13,
              textTransform: "none",
              fontWeight: 500,
              borderRadius: "6px",
              px: 2,
              "&:hover": { background: "#6B5AE0" },
              "&.Mui-disabled": { background: "#2A2A30", color: "#8A8A9A" },
            }}
          >
            {mutation.isPending ? (
              <CircularProgress size={14} sx={{ color: "#8A8A9A" }} />
            ) : (
              "Add Resource"
            )}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
