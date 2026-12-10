"use client";
import React from "react";
import {
  Alert,
  Box,
  Button,
  Grid,
  Link,
  Paper,
  Snackbar,
  SnackbarContent,
  Stack,
  Typography,
} from "@mui/material";

export const SnackbarSection = React.memo(() => {
  const [openDefault, setOpenDefault] = React.useState(false);
  const [openSuccess, setOpenSuccess] = React.useState(false);
  const [openError, setOpenError] = React.useState(false);

  const handleCloseSuccess = (
    _event?: React.SyntheticEvent | Event | null,
    reason?: string
  ) => {
    if (reason === "clickaway") {
      return;
    }
    setOpenSuccess(false);
  };

  const handleCloseError = (
    _event?: React.SyntheticEvent | Event | null,
    reason?: string
  ) => {
    if (reason === "clickaway") {
      return;
    }
    setOpenError(false);
  };

  return (
    <Grid size={12}>
      <Typography
        variant="h5"
        component="h2"
        gutterBottom
        sx={{ typography: "mono" as const, mt: 4 }}
      >
        Snackbar
      </Typography>

      <Stack spacing={0.5} sx={{ mb: 2 }}>
        <Typography variant="body2" color="text.secondary">
          Docs-based alert snackbar patterns for transient feedback with
          explicit success and error treatment.
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Reference:{" "}
          <Link
            href="https://mui.com/material-ui/react-snackbar/"
            target="_blank"
            rel="noopener noreferrer"
            underline="hover"
          >
            official MUI Snackbar docs
          </Link>
          .
        </Typography>
      </Stack>

      <Paper sx={{ p: 3 }}>
        <Typography
          variant="h6"
          gutterBottom
          sx={{ typography: "mono" as const }}
        >
          Core Patterns
        </Typography>

        <Stack spacing={2}>
          <Box>
            <Typography
              variant="subtitle2"
              gutterBottom
              sx={{ typography: "mono" as const }}
            >
              Default SnackbarContent
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
              Static content for theme token / computed-CSS checks (not
              portaled).
            </Typography>
            <Stack spacing={1.5} sx={{ maxWidth: 480 }}>
              <SnackbarContent message="Default snackbar message." />
              <SnackbarContent
                message="Snackbar with action."
                action={
                  <Button color="inherit" size="small">
                    Undo
                  </Button>
                }
              />
            </Stack>
          </Box>

          <Box>
            <Typography
              variant="subtitle2"
              gutterBottom
              sx={{ typography: "mono" as const }}
            >
              Alert inside Snackbar
            </Typography>
            <Stack
              direction="row"
              spacing={1}
              useFlexGap
              sx={{ flexWrap: "wrap" }}
            >
              <Button
                variant="contained"
                color="success"
                onClick={() => setOpenSuccess(true)}
              >
                Open Success Alert Snackbar
              </Button>
              <Button
                variant="contained"
                color="error"
                onClick={() => setOpenError(true)}
              >
                Open Error Alert Snackbar
              </Button>
              <Button variant="outlined" onClick={() => setOpenDefault(true)}>
                Open Default Message Snackbar
              </Button>
            </Stack>
          </Box>
        </Stack>

        <Snackbar
          open={openDefault}
          autoHideDuration={5000}
          onClose={() => setOpenDefault(false)}
          message="Note archived."
          action={
            <Button
              color="inherit"
              size="small"
              onClick={() => setOpenDefault(false)}
            >
              Undo
            </Button>
          }
          anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        />

        <Snackbar
          open={openSuccess}
          autoHideDuration={5000}
          onClose={handleCloseSuccess}
          anchorOrigin={{ vertical: "top", horizontal: "right" }}
        >
          <Alert
            onClose={handleCloseSuccess}
            severity="success"
            variant="filled"
            sx={{ width: "100%" }}
          >
            Invitation sent successfully.
          </Alert>
        </Snackbar>

        <Snackbar
          open={openError}
          autoHideDuration={5000}
          onClose={handleCloseError}
          anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
        >
          <Alert
            onClose={handleCloseError}
            severity="error"
            variant="filled"
            sx={{ width: "100%" }}
          >
            Invitation failed. Please retry.
          </Alert>
        </Snackbar>
      </Paper>
    </Grid>
  );
});

SnackbarSection.displayName = "SnackbarSection";
