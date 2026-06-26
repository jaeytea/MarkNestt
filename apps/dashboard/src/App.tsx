import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import Dashboard from "./pages/Dashboard";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
    },
  },
});

const theme = createTheme({
  palette: {
    mode: "dark",
    background: {
      default: "#0F0F10",
      paper: "#1A1A1E",
    },
    primary: {
      main: "#7C6AF7",
    },
    text: {
      primary: "#E8E8ED",
      secondary: "#8A8A9A",
    },
    divider: "#2A2A30",
  },
  typography: {
    fontFamily: "Inter, system-ui, -apple-system, sans-serif",
  },
  shape: {
    borderRadius: 8,
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: "#0F0F10",
          color: "#E8E8ED",
        },
        "*": {
          boxSizing: "border-box",
        },
        "::-webkit-scrollbar": {
          width: 6,
        },
        "::-webkit-scrollbar-track": {
          background: "transparent",
        },
        "::-webkit-scrollbar-thumb": {
          background: "#2A2A30",
          borderRadius: 3,
        },
        "::-webkit-scrollbar-thumb:hover": {
          background: "#3A3A45",
        },
      },
    },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <Dashboard />
      </ThemeProvider>
    </QueryClientProvider>
  );
}
