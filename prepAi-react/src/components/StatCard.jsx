
import {
  Card,
  CardContent,
  Box,
  Typography,
} from "@mui/material";

export default function StatCard({ title, value, subtitle, icon }) {
  return (
    <Card className="liquid-glass liquid-glass-card liquid-glass-hover"
      sx={{
        height: "100%",
        transition: "transform 0.2s ease, box-shadow 0.2s ease",
        "&:hover": {
          transform: "translateY(-4px)",
          boxShadow: "0 10px 28px rgba(44,30,120,0.126)",
        },
      }}
    >
      <CardContent sx={{ p: 3, "&:last-child": { pb: 3 } }}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            gap: 2,
            mb: 2,
          }}
        >
          <Box>
            <Typography
              variant="body2"
              sx={{
                color: "text.secondary",
                mb: 1
              }}>
              {title}
            </Typography>

            <Typography variant="h4" component="p" sx={{
              fontWeight: 500
            }}>
              {value}
            </Typography>
          </Box>

          <Box
            sx={{
              width: 48,
              height: 48,
              flexShrink: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: 3,
              bgcolor: "rgba(120,98,199,0.16)",
              color: "primary.main",
              fontSize: 26,
            }}
          >
            {icon}
          </Box>
        </Box>

        <Typography variant="caption" sx={{
          color: "text.secondary"
        }}>
          {subtitle}
        </Typography>
      </CardContent>
    </Card>
  );
}
