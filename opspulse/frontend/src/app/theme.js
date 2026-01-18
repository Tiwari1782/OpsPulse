import { createTheme } from "@mui/material/styles";

export const theme = createTheme({
  palette: {
    mode: "light",
    primary: { main: "#3581B8" },
    secondary: { main: "#FCB07E" },
    background: {
      default: "#F3F8F2",
      paper: "#EBE9E9",
    },
    text: {
      primary: "#1F2937",
      secondary: "#4B5563",
    },
    info: { main: "#94BDD5" },
    warning: { main: "#FCB07E" },
    divider: "#DEE2D6",
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: ['Inter', 'system-ui', 'Arial', 'sans-serif'].join(","),
    button: { textTransform: "none", fontWeight: 600 },
  },
  components: {
    MuiPaper: {
      styleOverrides: { root: { backgroundImage: "none" } },
    },
    MuiButton: {
      styleOverrides: {
        root: { borderRadius: 12, paddingLeft: 16, paddingRight: 16 },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        colorPrimary: { backgroundColor: "#3581B8" },
      },
    },
  },
});