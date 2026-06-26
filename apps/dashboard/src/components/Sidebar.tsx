import BookmarkBorderIcon from "@mui/icons-material/BookmarkBorder";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutlined";
import SnoozeIcon from "@mui/icons-material/Snooze";
import TodayIcon from "@mui/icons-material/Today";
import ViewListIcon from "@mui/icons-material/ViewList";

export type FilterType = "all" | "pending" | "completed" | "snoozed" | "due";

interface SidebarProps {
  activeFilter: FilterType;
  onFilterChange: (filter: FilterType) => void;
}

const navItems: { label: string; filter: FilterType; icon: React.ReactNode }[] =
  [
    {
      label: "All Resources",
      filter: "all",
      icon: <ViewListIcon sx={{ fontSize: 16 }} />,
    },
    {
      label: "Pending",
      filter: "pending",
      icon: <BookmarkBorderIcon sx={{ fontSize: 16 }} />,
    },
    {
      label: "Completed",
      filter: "completed",
      icon: <CheckCircleOutlineIcon sx={{ fontSize: 16 }} />,
    },
    {
      label: "Snoozed",
      filter: "snoozed",
      icon: <SnoozeIcon sx={{ fontSize: 16 }} />,
    },
    {
      label: "Due Today",
      filter: "due",
      icon: <TodayIcon sx={{ fontSize: 16 }} />,
    },
  ];

export default function Sidebar({
  activeFilter,
  onFilterChange,
}: SidebarProps) {
  return (
    <aside
      style={{
        width: 220,
        minWidth: 220,
        background: "#0F0F10",
        borderRight: "1px solid #2A2A30",
        display: "flex",
        flexDirection: "column",
        padding: "24px 0",
        height: "100vh",
        position: "sticky",
        top: 0,
      }}
    >
      <div style={{ padding: "0 16px 20px" }}>
        <span
          style={{
            fontSize: 15,
            fontWeight: 600,
            color: "#E8E8ED",
            letterSpacing: "-0.01em",
          }}
        >
          MarkNestt
        </span>
        <div style={{ fontSize: 11, color: "#8A8A9A", marginTop: 2 }}>
          Learning threads
        </div>
      </div>

      <nav style={{ flex: 1, padding: "0 8px" }}>
        {navItems.map((item) => {
          const isActive = activeFilter === item.filter;
          return (
            <button
              key={item.filter}
              onClick={() => onFilterChange(item.filter)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                width: "100%",
                padding: "7px 10px",
                borderRadius: 6,
                border: "none",
                cursor: "pointer",
                background: isActive ? "#1A1A1E" : "transparent",
                color: isActive ? "#E8E8ED" : "#8A8A9A",
                fontSize: 13,
                fontWeight: isActive ? 500 : 400,
                textAlign: "left",
                marginBottom: 2,
                transition: "background 0.12s, color 0.12s",
              }}
              onMouseEnter={(e) => {
                if (!isActive) {
                  (e.currentTarget as HTMLElement).style.background = "#1A1A1E";
                  (e.currentTarget as HTMLElement).style.color = "#E8E8ED";
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  (e.currentTarget as HTMLElement).style.background =
                    "transparent";
                  (e.currentTarget as HTMLElement).style.color = "#8A8A9A";
                }
              }}
            >
              <span
                style={{
                  color: isActive ? "#7C6AF7" : "inherit",
                  display: "flex",
                }}
              >
                {item.icon}
              </span>
              {item.label}
            </button>
          );
        })}
      </nav>

      <div
        style={{
          padding: "16px",
          borderTop: "1px solid #2A2A30",
          fontSize: 11,
          color: "#8A8A9A",
        }}
      >
        Press{" "}
        <kbd
          style={{
            background: "#2A2A30",
            borderRadius: 3,
            padding: "1px 5px",
            fontSize: 10,
          }}
        >
          N
        </kbd>{" "}
        to add
      </div>
    </aside>
  );
}
