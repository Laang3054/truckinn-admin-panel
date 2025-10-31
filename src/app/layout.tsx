// C:\Users\MMC\Desktop\admin-panel\src\app\layout.tsx
"use client";

import { ReactNode, useEffect } from "react";
import { CssBaseline, ThemeProvider } from "@mui/material";
import { CacheProvider } from "@emotion/react";
import createEmotionCache from "../createEmotionCache";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import theme from "../theme"; // TruckInn custom theme
import { usePathname, useRouter } from "next/navigation";
import { getToken } from "@/lib/auth";

const clientSideEmotionCache = createEmotionCache();
const queryClient = new QueryClient();

export default function RootLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  // Simple client-side guard
  useEffect(() => {
    const token = getToken();
    const onLoginPage = pathname?.startsWith("/login");

    if (!token && !onLoginPage) {
      router.replace("/login");
    }
    if (token && onLoginPage) {
      router.replace("/");
    }
  }, [pathname, router]);

  return (
    <html lang="en">
      <body style={{ margin: 0, padding: 0 }}>
        <CacheProvider value={clientSideEmotionCache}>
          <ThemeProvider theme={theme}>
            <CssBaseline />
            {/* React Query Provider (kept same) */}
            <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
          </ThemeProvider>
        </CacheProvider>
      </body>
    </html>
  );
}
