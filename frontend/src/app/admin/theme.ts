"use client";
import { createTheme } from "@mui/material/styles";

export const adminTheme = createTheme({
  palette: {
    primary: {
      main: "#C26C85",
    },
    secondary: {
      main: "#FDA4AF",
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        containedPrimary: {
          color: "#ffffff",
          "&:hover": {
            backgroundColor: "#FDA4AF",
          },
        },
      },
    },
  },
});
