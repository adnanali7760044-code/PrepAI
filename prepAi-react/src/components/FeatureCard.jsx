
import { Link } from "react-router-dom";
import {
  Card,
  CardContent,
  Box,
  Typography,
  Button,
} from "@mui/material";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";

export default function FeatureCard({
  title,
  description,
  icon,
  link,
  buttonText = "Start Practice",
  external = false,
}) {
  return (
    <Card className="liquid-glass liquid-glass-card liquid-glass-hover"
      sx={{
        height: "100%",
        display: "flex",
        transition: "transform 0.2s ease, box-shadow 0.2s ease",
        "&:hover": {
          transform: "translateY(-4px)",
          boxShadow: "0 12px 30px rgba(44,30,120,0.126)",
        },
      }}
    >
      <CardContent
        sx={{
          p: 3,
          "&:last-child": { pb: 3 },
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          width: "100%",
        }}
      >
        <Box
          sx={{
            width: 56,
            height: 56,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 3,
            bgcolor: "rgba(120,98,199,0.16)",
            color: "primary.main",
            fontSize: 30,
            mb: 2.5,
          }}
        >
          {icon}
        </Box>

        <Typography variant="h6" component="h3" sx={{ mb: 1 }}>
          {title}
        </Typography>

        <Typography
          variant="body2"
          sx={{
            color: "text.secondary",
            mb: 3,
            flexGrow: 1,
            lineHeight: 1.8
          }}>
          {description}
        </Typography>

        <Button
          component={external ? "a" : Link}
          {...(external ? { href: link, target: "_blank", rel: "noreferrer" } : { to: link })}
          variant="outlined"
          endIcon={<ArrowForwardRoundedIcon />}
        >
          {buttonText}
        </Button>
      </CardContent>
    </Card>
  );
}
