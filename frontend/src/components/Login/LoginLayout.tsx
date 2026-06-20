import type { ReactNode } from "react";
import { Box, useMediaQuery, useTheme } from "@mui/material";

interface LoginLayoutProps {
  children: ReactNode;
}

export function LoginLayout({ children }: LoginLayoutProps) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const isTablet = useMediaQuery(theme.breakpoints.between("sm", "md"));

  if (isMobile) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          backgroundImage: "url(/imagen-fondo-login.png)",
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      >
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            bgcolor: "rgba(255,255,255,0.88)",
          }}
        />
        <Box
          sx={{
            position: "relative",
            zIndex: 1,
            width: "100%",
            maxWidth: 400,
            px: 3,
            py: 6,
          }}
        >
          {children}
        </Box>
      </Box>
    );
  }

  const imageWidth = isTablet ? "35%" : "40%";
  const formWidth = isTablet ? "65%" : "60%";

  return (
    <Box
      sx={{
        display: "flex",
        minHeight: "100vh",
      }}
    >
      <Box
        sx={{
          width: imageWidth,
          position: "relative",
          backgroundImage: "url(/imagen-fondo-login.png)",
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      >
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            background: `linear-gradient(90deg,
              rgba(244,246,248,0) 0%,
              rgba(244,246,248,0.1) 35%,
              rgba(244,246,248,0.6) 60%,
              rgba(244,246,248,1) 80%
            )`,
          }}
        />
      </Box>
      <Box
        sx={{
          width: formWidth,
          bgcolor: "#f4f6f8",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          px: isTablet ? 4 : 6,
          py: 4,
        }}
      >
        <Box sx={{ width: "100%", maxWidth: 440 }}>
          {children}
        </Box>
      </Box>
    </Box>
  );
}
