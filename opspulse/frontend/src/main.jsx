import React from "react";
import ReactDOM from "react-dom/client";
import { ThemeProvider, CssBaseline } from "@mui/material";
import { theme } from "./app/theme";
import App from "./App.jsx";

import { setupInterceptors } from "./app/setupInterceptors";
import { getStoredAccessToken } from "./app/tokenStore";
import { setAccessToken } from "./app/apiClient";

// init once
setupInterceptors();
setAccessToken(getStoredAccessToken());

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <App />
    </ThemeProvider>
  </React.StrictMode>
);