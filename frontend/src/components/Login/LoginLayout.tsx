import type { ReactNode } from "react";
import { Box, useMediaQuery, useTheme } from "@mui/material";

interface LoginLayoutProps {
  children: ReactNode;
}

export function LoginLayout({ children }: LoginLayoutProps) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const isTablet = useMediaQuery(theme.breakpoints.between("sm", "md"));

  const imageWidth = isTablet ? "35%" : "40%";
  const formWidth = isTablet ? "65%" : "60%";

  if (isMobile) {
    return (
      <Box
        sx={{
          height: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          overflow: "hidden",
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
            px: 2,
            py: 3.5,
          }}
        >
          {children}
        </Box>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        display: "flex",
        height: "100vh",
        overflow: "hidden",
        position: "relative",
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
      />
      <Box
        sx={{
          width: formWidth,
          bgcolor: "#f4f6f8",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          px: isTablet ? 4 : { xs: 3, md: 8 },
          py: 3.5,
        }}
      >
        <Box sx={{ width: "100%", maxWidth: 400 }}>
          {children}
        </Box>
      </Box>
      <Box
        sx={{
          position: "absolute",
          inset: 0,
          background: `linear-gradient(90deg,
            rgba(244,246,248,0) 0%,
            rgba(244,246,248,0) 50%,
            rgba(244,246,248,0.2) 55%,
            rgba(244,246,248,0.5) 65%,
            rgba(244,246,248,0.85) 78%,
            rgba(244,246,248,1) 90%
          )`,
          pointerEvents: "none",
          zIndex: 1,
        }}
      />
    </Box>
  );
}
