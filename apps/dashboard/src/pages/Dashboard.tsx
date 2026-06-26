import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import AddIcon from "@mui/icons-material/Add";
import SearchIcon from "@mui/icons-material/Search";
import InputAdornment from "@mui/material/InputAdornment";
import TextField from "@mui/material/TextField";
import CircularProgress from "@mui/material/CircularProgress";
import { getResources } from "../api/resources";
import type { Resource } from "../types/resource";
import Sidebar from "../components/Sidebar";
import type { FilterType } from "../components/Sidebar";
import ResourceCard from "../components/ResourceCard";
import DueResources from "../components/DueResources";
import CreateResourceModal from "../components/CreateResourceModal";

function EmptyState({ filter }: { filter: FilterType }) {
  const messages: Record<FilterType, { title: string; sub: string }> = {
    all: {
      title: "No resources yet",
      sub: "Press N or click the button to add your first learning resource.",
    },
    pending: {
      title: "No pending resources",
      sub: "Resources you add will show up here.",
    },
    completed: {
      title: "Nothing completed yet",
      sub: "Mark resources as completed to see them here.",
    },
    snoozed: {
      title: "No snoozed resources",
      sub: "Snoozed resources will appear here.",
    },
    due: {
      title: "Nothing due today",
      sub: "Resources with reminders due today will appear here.",
    },
  };
  const msg = messages[filter];
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        flex: 1,
        minHeight: 300,
        gap: 8,
        color: "#8A8A9A",
      }}
    >
      <div
        style={{
          width: 40,
          height: 40,
          background: "#1A1A1E",
          border: "1px solid #2A2A30",
          borderRadius: "50%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          marginBottom: 4,
        }}
      >
        <SearchIcon sx={{ fontSize: 18, color: "#8A8A9A" }} />
      </div>
      <div style={{ fontSize: 14, fontWeight: 500, color: "#E8E8ED" }}>
        {msg.title}
      </div>
      <div
        style={{
          fontSize: 12,
          maxWidth: 260,
          textAlign: "center",
          lineHeight: 1.5,
        }}
      >
        {msg.sub}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [filter, setFilter] = useState<FilterType>("all");
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["resources"],
    queryFn: getResources,
  });

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      const target = e.target as HTMLElement;
      if (
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable
      )
        return;
      if (e.key === "n" || e.key === "N") setModalOpen(true);
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  const filtered = (data ?? []).filter((r: Resource) => {
    if (filter === "pending" && r.status !== "pending") return false;
    if (filter === "completed" && r.status !== "completed") return false;
    if (filter === "snoozed" && r.status !== "snoozed") return false;
    if (filter === "due") {
      if (!r.reminderAt) return false;
      const today = new Date();
      const reminder = new Date(r.reminderAt);
      return (
        reminder.getFullYear() === today.getFullYear() &&
        reminder.getMonth() === today.getMonth() &&
        reminder.getDate() === today.getDate()
      );
    }
    if (search) {
      const q = search.toLowerCase();
      return (
        r.title.toLowerCase().includes(q) ||
        r.url.toLowerCase().includes(q) ||
        r.context.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const filterLabel: Record<FilterType, string> = {
    all: "All Resources",
    pending: "Pending",
    completed: "Completed",
    snoozed: "Snoozed",
    due: "Due Today",
  };

  return (
    <div
      style={{
        display: "flex",
        height: "100vh",
        background: "#0F0F10",
        overflow: "hidden",
      }}
    >
      <Sidebar activeFilter={filter} onFilterChange={setFilter} />

      <main
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}
      >
        <header
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "16px 24px",
            borderBottom: "1px solid #2A2A30",
            background: "#0F0F10",
            flexShrink: 0,
          }}
        >
          <div>
            <h1
              style={{
                fontSize: 15,
                fontWeight: 600,
                color: "#E8E8ED",
                margin: 0,
              }}
            >
              {filterLabel[filter]}
            </h1>
            {data && (
              <span style={{ fontSize: 11, color: "#8A8A9A" }}>
                {filtered.length}{" "}
                {filtered.length === 1 ? "resource" : "resources"}
              </span>
            )}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <TextField
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              size="small"
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon sx={{ fontSize: 16, color: "#8A8A9A" }} />
                    </InputAdornment>
                  ),
                },
              }}
              sx={{
                width: 200,
                "& .MuiOutlinedInput-root": {
                  height: 32,
                  fontSize: 13,
                  backgroundColor: "#1A1A1E",
                  borderRadius: "6px",
                  "& fieldset": { borderColor: "#2A2A30" },
                  "&:hover fieldset": { borderColor: "#3A3A45" },
                  "&.Mui-focused fieldset": { borderColor: "#7C6AF7" },
                },
                "& .MuiInputBase-input": { color: "#E8E8ED" },
                "& .MuiInputBase-input::placeholder": {
                  color: "#8A8A9A",
                  opacity: 1,
                },
              }}
            />
            <button
              onClick={() => setModalOpen(true)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 5,
                background: "#7C6AF7",
                color: "#fff",
                border: "none",
                borderRadius: "6px",
                padding: "6px 12px",
                fontSize: 13,
                fontWeight: 500,
                cursor: "pointer",
                height: 32,
                transition: "background 0.12s",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.background = "#6B5AE0";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.background = "#7C6AF7";
              }}
            >
              <AddIcon sx={{ fontSize: 16 }} />
              Add
            </button>
          </div>
        </header>

        <div style={{ flex: 1, overflowY: "auto", padding: "24px" }}>
          {filter === "all" && !search && <DueResources />}

          {isLoading && (
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                paddingTop: 60,
              }}
            >
              <CircularProgress size={24} sx={{ color: "#7C6AF7" }} />
            </div>
          )}

          {isError && (
            <div
              style={{
                background: "rgba(239,68,68,0.1)",
                border: "1px solid rgba(239,68,68,0.2)",
                borderRadius: 8,
                padding: "12px 16px",
                color: "#EF4444",
                fontSize: 13,
              }}
            >
              Failed to load resources. Make sure the backend is running on port
              4000.
            </div>
          )}

          {!isLoading && !isError && filtered.length === 0 && (
            <EmptyState filter={filter} />
          )}

          {!isLoading && !isError && filtered.length > 0 && (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {filtered.map((resource) => (
                <ResourceCard key={resource.id} resource={resource} />
              ))}
            </div>
          )}
        </div>
      </main>

      <CreateResourceModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
}
