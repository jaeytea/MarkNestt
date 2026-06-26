import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import type { Resource } from "../types/resource";

const categoryColors: Record<string, string> = {
  article: "#3B82F6",
  video: "#EF4444",
  github: "#10B981",
  docs: "#F59E0B",
  blog: "#8B5CF6",
  documentation: "#F59E0B",
};

const statusColors: Record<string, { bg: string; text: string }> = {
  pending: { bg: "rgba(124,106,247,0.15)", text: "#7C6AF7" },
  completed: { bg: "rgba(16,185,129,0.15)", text: "#10B981" },
  snoozed: { bg: "rgba(245,158,11,0.15)", text: "#F59E0B" },
};

function formatDate(iso: string | null) {
  if (!iso) return null;
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function getDomain(url: string) {
  try {
    return new URL(url).hostname.replace("www.", "");
  } catch {
    return url;
  }
}

interface ResourceCardProps {
  resource: Resource;
}

export default function ResourceCard({ resource }: ResourceCardProps) {
  const catColor =
    categoryColors[resource.category?.toLowerCase()] ?? "#8A8A9A";
  const statusStyle = statusColors[resource.status] ?? statusColors.pending;

  return (
    <div
      style={{
        background: "#1A1A1E",
        border: "1px solid #2A2A30",
        borderRadius: 8,
        padding: "14px 16px",
        display: "flex",
        flexDirection: "column",
        gap: 8,
        transition: "border-color 0.12s",
        cursor: "default",
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLElement).style.borderColor = "#3A3A45";
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLElement).style.borderColor = "#2A2A30";
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: 8,
        }}
      >
        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              marginBottom: 4,
              flexWrap: "wrap",
            }}
          >
            <span
              style={{
                fontSize: 10,
                fontWeight: 500,
                color: catColor,
                background: `${catColor}18`,
                border: `1px solid ${catColor}30`,
                borderRadius: 4,
                padding: "1px 6px",
                textTransform: "capitalize",
              }}
            >
              {resource.category}
            </span>
            <span
              style={{
                fontSize: 10,
                fontWeight: 500,
                color: statusStyle.text,
                background: statusStyle.bg,
                borderRadius: 4,
                padding: "1px 6px",
                textTransform: "capitalize",
              }}
            >
              {resource.status}
            </span>
          </div>
          <div
            style={{
              fontSize: 14,
              fontWeight: 500,
              color: "#E8E8ED",
              lineHeight: 1.4,
              wordBreak: "break-word",
            }}
          >
            {resource.title}
          </div>
        </div>
        <a
          href={resource.url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          style={{
            color: "#8A8A9A",
            display: "flex",
            alignItems: "center",
            flexShrink: 0,
            padding: 4,
            borderRadius: 4,
            transition: "color 0.12s",
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLElement).style.color = "#7C6AF7";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.color = "#8A8A9A";
          }}
        >
          <OpenInNewIcon sx={{ fontSize: 15 }} />
        </a>
      </div>

      {resource.context && (
        <div
          style={{
            fontSize: 12,
            color: "#8A8A9A",
            lineHeight: 1.5,
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {resource.context}
        </div>
      )}

      <div
        style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 2 }}
      >
        <span style={{ fontSize: 11, color: "#8A8A9A" }}>
          {getDomain(resource.url)}
        </span>
        {resource.reminderAt && (
          <span style={{ fontSize: 11, color: "#8A8A9A" }}>
            Reminder: {formatDate(resource.reminderAt)}
          </span>
        )}
        <span style={{ fontSize: 11, color: "#8A8A9A", marginLeft: "auto" }}>
          {formatDate(resource.createdAt)}
        </span>
      </div>
    </div>
  );
}
