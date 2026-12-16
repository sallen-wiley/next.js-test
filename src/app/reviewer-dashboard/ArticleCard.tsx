"use client";
import * as React from "react";
import { Box, Paper, Chip, Stack, Typography } from "@mui/material";

import type { ChipProps } from "@mui/material";
import type { ManuscriptTag } from "@/lib/supabase";
import { useThemeContext } from "@/contexts/ThemeContext";
import { renderMetricStat } from "./ReviewerMetricsDisplay";

export type ReviewerStats = {
  submitted?: number;
  overdue?: number;
  invalidated?: number;
  expired?: number;
  revoked?: number;
  accepted?: number;
  declined?: number;
  pending?: number;
  queued?: number;
};

type ArticleCardProps = {
  id: string;
  title: string;
  authors: string[];
  articleType: string;
  academicEditors: string[];
  journal: string;
  submittedOn: string;
  stateLabel: string;
  stateCode: string;
  stateColor?: ChipProps["color"];
  reviewerStats?: ReviewerStats;
  manuscriptTags?: ManuscriptTag[];
  onClick?: () => void;
};

export function ArticleCard({
  id,
  title,
  authors,
  articleType,
  academicEditors,
  journal,
  submittedOn,
  stateLabel,
  stateCode,
  stateColor,
  reviewerStats = {},
  manuscriptTags = [],
  onClick,
}: ArticleCardProps) {
  const { currentTheme } = useThemeContext();
  const titleColor = currentTheme === "phenom" ? "secondary" : "primary";

  const academicEditorLabel =
    academicEditors && academicEditors.length > 0
      ? academicEditors.join(", ")
      : "Unassigned";

  return (
    <Paper
      variant="outlined"
      sx={{
        borderColor: "divider",
        overflow: "hidden",
        cursor: onClick ? "pointer" : "default",
        display: "flex",
        width: "100%",
      }}
      onClick={onClick}
    >
      {/* Colored left bar */}
      <Box
        sx={{
          width: 4,
          bgcolor: stateColor ? `${stateColor}.main` : "warning.main",
          flexShrink: 0,
        }}
      />

      {/* Content wrapper */}
      <Box sx={{ flexGrow: 1, display: "flex", flexDirection: "column" }}>
        {/* Main content */}
        <Box sx={{ p: 2 }}>
          <Stack spacing={2}>
            <Stack
              direction="row"
              spacing={2}
              sx={{ justifyContent: "space-between", alignItems: "flex-start" }}
            >
              <Stack
                direction="row"
                spacing={1}
                sx={{ alignItems: "center", flexWrap: "wrap" }}
              >
                <Typography variant="subtitle2" color="text.secondary">
                  ID {id}
                </Typography>
                {manuscriptTags?.map((tag) => (
                  <Chip
                    key={tag}
                    label={tag}
                    size="small"
                    variant="outlined"
                    sx={{
                      textTransform: "uppercase",
                    }}
                  />
                ))}
              </Stack>

              <Stack direction="row" spacing={0}>
                <Chip
                  label={stateLabel}
                  color={stateColor || "warning"}
                  size="small"
                  sx={{
                    textTransform: "uppercase",
                    borderTopRightRadius: 0,
                    borderBottomRightRadius: 0,
                  }}
                />
                <Chip
                  label={stateCode}
                  color={stateColor || "warning"}
                  variant="outlined"
                  size="small"
                  sx={{
                    textTransform: "uppercase",
                    borderTopLeftRadius: 0,
                    borderBottomLeftRadius: 0,
                    borderLeft: 0,
                  }}
                />
              </Stack>
            </Stack>

            <Typography
              variant="h6"
              color={titleColor}
              sx={{ fontWeight: 700 }}
            >
              {title}
            </Typography>

            <Stack spacing={1.5}>
              {/* Authors List - Future: Add role chips (CA, SA) when author roles added to schema */}
              <Stack
                direction="row"
                spacing={1}
                sx={{ alignItems: "center", flexWrap: "wrap" }}
              >
                <Typography variant="body1" color="text.secondary">
                  {authors && authors.length > 0
                    ? authors.join(", ")
                    : "No authors"}
                </Typography>
              </Stack>

              <Stack
                direction="row"
                sx={{
                  alignItems: "flex-start",
                  justifyContent: "space-between",
                  gap: 2,
                  flexWrap: "wrap",
                }}
              >
                {/* Left side: Article Type and Academic Editor */}
                <Stack
                  direction="row"
                  sx={{ minWidth: 0, flexShrink: 1, flexWrap: "wrap", gap: 2 }}
                >
                  <Stack
                    direction="row"
                    sx={{ alignItems: "center", gap: 0.5 }}
                  >
                    <Typography
                      variant="body1"
                      color="text.secondary"
                      sx={{ fontWeight: "bold" }}
                    >
                      Article Type:
                    </Typography>
                    <Typography variant="body1" color="text.secondary">
                      {articleType}
                    </Typography>
                  </Stack>

                  <Stack
                    direction="row"
                    sx={{ alignItems: "center", gap: 0.5 }}
                  >
                    <Typography
                      variant="body1"
                      color="text.secondary"
                      sx={{ fontWeight: "bold" }}
                    >
                      Academic Editor:
                    </Typography>
                    <Typography variant="body1" color="text.secondary">
                      {academicEditorLabel}
                    </Typography>
                  </Stack>
                </Stack>

                {/* Right side: Reviewers metrics */}
                <Stack
                  direction="row"
                  sx={{
                    alignItems: "center",
                    minWidth: 0,
                    gap: 1,
                    flexWrap: "wrap",
                  }}
                >
                  <Typography
                    variant="body1"
                    color="text.secondary"
                    sx={{ fontWeight: "bold" }}
                  >
                    Reviewers:
                  </Typography>
                  <Stack
                    direction="row"
                    sx={{ alignItems: "center", gap: 1, flexWrap: "wrap" }}
                  >
                    {renderMetricStat(reviewerStats.accepted, "accepted", ",")}
                    {renderMetricStat(reviewerStats.declined, "declined", ",")}
                    {renderMetricStat(reviewerStats.pending, "pending", ",")}
                    {renderMetricStat(reviewerStats.queued, "queued")}
                    <Typography variant="body1" color="text.secondary">
                      |
                    </Typography>
                    {renderMetricStat(
                      reviewerStats.submitted,
                      "submitted",
                      ","
                    )}
                    {renderMetricStat(reviewerStats.overdue, "overdue", ",")}
                    {renderMetricStat(reviewerStats.invalidated, "invalidated")}
                    <Typography variant="body1" color="text.secondary">
                      |
                    </Typography>
                    {renderMetricStat(reviewerStats.expired, "expired", ",")}
                    {renderMetricStat(reviewerStats.revoked, "revoked")}
                  </Stack>
                </Stack>
              </Stack>
            </Stack>
          </Stack>
        </Box>

        {/* Bottom section */}
        <Box
          sx={{
            bgcolor: "background.default",
            px: 2,
            py: 1.5,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 2,
          }}
        >
          <Stack
            direction="row"
            spacing={0.5}
            sx={{ alignItems: "center", flexGrow: 1 }}
          >
            <Typography
              variant="body1"
              color="text.secondary"
              sx={{ fontWeight: "bold" }}
            >
              Journal:
            </Typography>
            <Typography variant="body1" color="text.secondary">
              {journal}
            </Typography>
          </Stack>
          <Stack direction="row" spacing={0.5} sx={{ alignItems: "center" }}>
            <Typography
              variant="body1"
              color="text.secondary"
              sx={{ fontWeight: "bold" }}
            >
              Submitted on:
            </Typography>
            <Typography variant="body1" color="text.primary">
              {submittedOn}
            </Typography>
          </Stack>
        </Box>
      </Box>
    </Paper>
  );
}
