"use client";
import React from "react";
import MenuIcon from "@mui/icons-material/Menu";
import {
  AppBar,
  Box,
  Grid,
  IconButton,
  Link,
  Stack,
  Toolbar,
  Typography,
} from "@mui/material";

const COLORS = [
  "default",
  "primary",
  "secondary",
  "inherit",
  "transparent",
] as const;

export const AppBarSection = React.memo(() => {
  return (
    <Grid size={12} id="app-bar" sx={{ scrollMarginTop: 88 }}>
      <Typography
        variant="h5"
        component="h2"
        gutterBottom
        sx={{ typography: "mono" as const, mt: 4 }}
      >
        App Bar
      </Typography>

      <Stack spacing={0.5} sx={{ mb: 2 }}>
        <Typography variant="body2" color="text.secondary">
          Stock MUI App Bar colors with Toolbar regular / dense gutters.
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Reference:{" "}
          <Link
            href="https://mui.com/material-ui/react-app-bar/"
            target="_blank"
            rel="noopener noreferrer"
            underline="hover"
          >
            official MUI App Bar docs
          </Link>
          .
        </Typography>
      </Stack>

      <Stack spacing={2}>
        {COLORS.map((color) => (
          <Box
            key={color}
            sx={{
              border: 1,
              borderColor: "divider",
              borderRadius: 1,
              overflow: "hidden",
              bgcolor: color === "transparent" ? "action.hover" : undefined,
            }}
          >
            <AppBar position="static" color={color} enableColorOnDark>
              <Toolbar>
                <IconButton
                  size="large"
                  edge="start"
                  color="inherit"
                  aria-label="menu"
                  sx={{ mr: 2 }}
                >
                  <MenuIcon />
                </IconButton>
                <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
                  color={color}
                </Typography>
              </Toolbar>
            </AppBar>
          </Box>
        ))}

        <Box sx={{ border: 1, borderColor: "divider", borderRadius: 1, overflow: "hidden" }}>
          <AppBar position="static" color="primary">
            <Toolbar variant="dense">
              <IconButton
                size="small"
                edge="start"
                color="inherit"
                aria-label="menu"
                sx={{ mr: 1 }}
              >
                <MenuIcon />
              </IconButton>
              <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
                Toolbar dense
              </Typography>
            </Toolbar>
          </AppBar>
        </Box>
      </Stack>
    </Grid>
  );
});

AppBarSection.displayName = "AppBarSection";
