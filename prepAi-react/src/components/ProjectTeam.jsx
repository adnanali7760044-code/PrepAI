import { Box, Divider, Stack, Popover, Typography } from "@mui/material";

import { colors, radii } from "../theme/tokens";
import InitialsAvatar from "./ui/InitialsAvatar";
import { projectGuide, projectTeam } from "../data/projectTeam";

export function ProjectTeamPanel({ compact = false }) {
  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 2.5 }}>
        <Typography
          sx={{
            fontSize: "0.7rem",
            fontWeight: 600,
            letterSpacing: "1.2px",
            color: colors.highlight,
          }}
        >
          PREPAI
        </Typography>

        <Typography
          sx={{
            mt: 0.5,
            fontSize: "1.15rem",
            fontWeight: 500,
            color: colors.text,
          }}
        >
          Project Team
        </Typography>

        <Typography
          sx={{
            mt: 0.5,
            fontSize: "0.85rem",
            color: colors.textSecondary,
          }}
        >
          The students who designed and built PrepAI.
        </Typography>

        <Divider sx={{ mt: 2 }} />
      </Box>

      {/* Team and Project Guide */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "minmax(0, 1fr) 210px",
          },
          gap: 2,
          alignItems: "start",
        }}
      >
        {/* Left: Team Members */}
        <Box>
          {/* Team heading and group number */}
          <Stack
            direction="row"
            alignItems="center"
            spacing={1}
            sx={{ mb: 1.5, px: 0.3 }}
          >
            <Typography
              sx={{
                fontSize: "0.68rem",
                fontWeight: 700,
                letterSpacing: "1.4px",
                color: colors.highlight,
              }}
            >
              TEAM
            </Typography>

            <Typography
              sx={{
                fontSize: "0.95rem",
                fontWeight: 700,
                color: "#000000",
              }}
            >
              G-20
            </Typography>
          </Stack>

          {/* Member list */}
          <Stack spacing={1.1}>
            {projectTeam.map((member, index) => (
              <Stack
                key={member.usn}
                direction="row"
                spacing={1.5}
                className="liquid-glass liquid-glass-light liquid-glass-hover"
                sx={{
                  alignItems: "center",
                  p: compact ? "11px" : "12px",
                  borderRadius: radii.md,
                  minWidth: 0,
                }}
              >
                <InitialsAvatar
                  name={member.name}
                  index={index}
                  size={compact ? 36 : 38}
                />

                <Box sx={{ minWidth: 0 }}>
                  <Typography
                    sx={{
                      fontSize: "0.86rem",
                      fontWeight: 600,
                      lineHeight: 1.4,
                      color: colors.text,
                    }}
                  >
                    {member.name}
                  </Typography>

                  <Typography
                    sx={{
                      mt: 0.3,
                      fontSize: "0.73rem",
                      fontWeight: 600,
                      letterSpacing: "0.3px",
                      color: colors.textSecondary,
                    }}
                  >
                    USN:{" "}
                    <Box
                      component="span"
                      sx={{
                        color: colors.highlightSoft,
                        fontWeight: 600,
                      }}
                    >
                      {member.usn}
                    </Box>
                  </Typography>
                </Box>
              </Stack>
            ))}
          </Stack>
        </Box>

        {/* Right: Project Guide */}
                {/* Right: Project Guide */}
        <Box
          className="liquid-glass-active"
          sx={{
            minWidth: 0,
            p: 2,
            borderRadius: radii.md,
            boxSizing: "border-box",
          }}
        >
          <Typography
            sx={{
              fontSize: "0.68rem",
              fontWeight: 700,
              letterSpacing: "1.2px",
              color: colors.highlightSoft,
            }}
          >
            PROJECT GUIDE
          </Typography>

          <Typography
            sx={{
              mt: 0.7,
              fontSize: "0.95rem",
              fontWeight: 600,
              lineHeight: 1.4,
              color: colors.text,
            }}
          >
            {projectGuide}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}

export function ProjectTeamPopover({
  anchorEl,
  onClose,
  placement = "bottom",
}) {
  const open = Boolean(anchorEl);
  const beside = placement === "right";
  const centered = placement === "center";

  const position = centered
    ? {
        anchorReference: "anchorPosition",
        anchorPosition: {
          top: 76,
          left:
            typeof window === "undefined"
              ? 0
              : window.innerWidth / 2,
        },
        transformOrigin: {
          vertical: "top",
          horizontal: "center",
        },
      }
    : {
        anchorEl,
        anchorOrigin: beside
          ? { vertical: "center", horizontal: "right" }
          : { vertical: "bottom", horizontal: "right" },
        transformOrigin: beside
          ? { vertical: "center", horizontal: "left" }
          : { vertical: "top", horizontal: "right" },
      };

  return (
    <Box>
      <Box
        sx={{
          display: "none",
        }}
      />
      <ProjectTeamPopoverContent
        open={open}
        onClose={onClose}
        position={position}
        beside={beside}
        centered={centered}
      />
    </Box>
  );
}

function ProjectTeamPopoverContent({
  open,
  onClose,
  position,
  beside,
  centered,
}) {
  return (
    <Popover
      id="project-team-panel"
      open={open}
      onClose={onClose}
      {...position}
      slotProps={{
        paper: {
          className: "liquid-glass liquid-glass-strong",
        },
      }}
      sx={{
        "& .MuiPopover-paper": {
          ...(beside
            ? { ml: "14px" }
            : centered
              ? {}
              : { mt: "12px" }),
          p: { xs: "16px", sm: "22px" },
          width: 760,
          maxWidth: "calc(100vw - 32px)",
          boxSizing: "border-box",
          borderRadius: radii.xl,
        },
      }}
    >
      <ProjectTeamPanel compact={centered} />
    </Popover>
  );
}