import { createTheme } from "@mui/material/styles";

export const theme = createTheme({
  palette: {
    mode: "light",
    primary: { main: "#1565C0" },   // blue
    secondary: { main: "#0D47A1" }, // deeper blue
    background: {
      default: "#F5F9FF", // very light blue-white
      paper: "#FFFFFF",
    },
    text: {
      primary: "#0B1F3A",
      secondary: "#425B76",
    },
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: ["Inter", "system-ui", "Segoe UI", "Roboto", "Arial", "sans-serif"].join(","),
    h4: { fontWeight: 800 },
    h5: { fontWeight: 800 },
    button: { textTransform: "none", fontWeight: 700 },
  },
  components: {
    MuiPaper: {
      styleOverrides: {
        root: {
          border: "1px solid rgba(21, 101, 192, 0.10)",
          boxShadow: "0 10px 30px rgba(13, 71, 161, 0.08)",
        },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { borderRadius: 10 },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          background: "linear-gradient(90deg, #0D47A1 0%, #1565C0 60%, #1E88E5 100%)",
        },
      },
    },
  },
});