import { useQuery } from "@tanstack/react-query";
import NotificationsActiveIcon from "@mui/icons-material/NotificationsActive";
import { getDueResources } from "../api/resources";
import ResourceCard from "./ResourceCard";

export default function DueResources() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["resources-due"],
    queryFn: getDueResources,
  });

  if (isLoading) return null;
  if (isError || !data || data.length === 0) return null;

  return (
    <section style={{ marginBottom: 32 }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          marginBottom: 12,
        }}
      >
        <NotificationsActiveIcon sx={{ fontSize: 15, color: "#F59E0B" }} />
        <span
          style={{
            fontSize: 12,
            fontWeight: 600,
            color: "#F59E0B",
            letterSpacing: "0.05em",
            textTransform: "uppercase",
          }}
        >
          Due Today
        </span>
        <span
          style={{
            fontSize: 11,
            background: "rgba(245,158,11,0.15)",
            color: "#F59E0B",
            borderRadius: 10,
            padding: "1px 7px",
            fontWeight: 500,
          }}
        >
          {data.length}
        </span>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {data?.map((resource) => (
          <ResourceCard key={resource.id} resource={resource} />
        ))}
      </div>

      <div
        style={{
          height: 1,
          background: "#2A2A30",
          marginTop: 24,
        }}
      />
    </section>
  );
}
