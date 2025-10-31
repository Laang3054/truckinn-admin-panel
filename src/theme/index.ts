// C:\Users\MMC\Desktop\admin-panel\src\theme\index.ts
"use client";

import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  palette: {
    mode: "dark",
    primary: {
      main: "#22C55E", // TruckInn Green
    },
    background: {
      default: "linear-gradient(135deg, #030014 0%, #0D1321 100%)",
      paper: "rgba(255, 255, 255, 0.08)", // translucent glass card
    },
    text: {
      primary: "#E5E7EB",
      secondary: "#9CA3AF",
    },
  },
  typography: {
    fontFamily: `"Inter", "Roboto", "Helvetica", "Arial", sans-serif`,
    h4: { fontWeight: 600 },
    h6: { fontWeight: 500 },
    body1: { color: "#E5E7EB" },
  },
  components: {
    MuiPaper: {
      styleOverrides: {
        root: {
          background: "rgba(255, 255, 255, 0.08)",
          backdropFilter: "blur(10px)",
          borderRadius: "16px",
          boxShadow: "0 4px 20px rgba(0,0,0,0.2)",
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          background: "rgba(13,19,33,0.8)",
          backdropFilter: "blur(6px)",
          boxShadow: "0 2px 12px rgba(0,0,0,0.4)",
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          background: "rgba(10,15,25,0.85)",
          borderRight: "1px solid rgba(255,255,255,0.05)",
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: "8px",
          textTransform: "none",
          fontWeight: 600,
        },
      },
    },
  },
});

export default theme;
