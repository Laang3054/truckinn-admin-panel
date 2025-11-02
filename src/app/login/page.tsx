// C:\Users\MMC\Desktop\admin-panel\src\app\login\page.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Box, Card, CardContent, Typography, TextField, Button, Alert, InputAdornment
} from "@mui/material";
import EmailIcon from "@mui/icons-material/Email";
import LockIcon from "@mui/icons-material/Lock";
import { setToken, attachAuthHeader } from "@/lib/auth";
import axios from "axios";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE;
if (!API_BASE) {

  throw new Error("NEXT_PUBLIC_API_BASE is not set");
}
export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    if (!email || !password) {
      setErr("Please enter email and password.");
      return;
    }
    setLoading(true);
    try {
      // Adjust endpoint if your backend differs (e.g., /api/admin/login)
      const res = await fetch(`${API_BASE}/api/admin/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.token) {
        setErr(data?.error || "Invalid email or password.");
        setLoading(false);
        return;
      }

      // Save token and attach to axios for subsequent calls
      setToken(String(data.token));
      attachAuthHeader(axios);
      router.replace("/"); // go to dashboard
    } catch (e: any) {
      setErr("Network error. Please try again.");
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        p: 2,
        background: "linear-gradient(135deg, #030014 0%, #0D1321 100%)",
      }}
    >
      <Card
        sx={{
          width: "100%",
          maxWidth: 420,
          background: "rgba(255,255,255,0.06)",
          backdropFilter: "blur(12px)",
          border: "1px solid rgba(255,255,255,0.1)",
          borderRadius: 3,
          boxShadow: "0 10px 28px rgba(0,0,0,0.35)",
        }}
      >
        <CardContent>
          <Typography variant="h5" sx={{ mb: 2, color: "#E5E7EB", fontWeight: 600 }}>
            Admin Login
          </Typography>

          {err && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {err}
            </Alert>
          )}

          <Box component="form" onSubmit={onSubmit} sx={{ display: "grid", gap: 2 }}>
            <TextField
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              fullWidth
              sx={{ "& .MuiInputBase-root": { background: "rgba(255,255,255,0.08)" } }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <EmailIcon fontSize="small" />
                  </InputAdornment>
                ),
              }}
            />

            <TextField
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              fullWidth
              sx={{ "& .MuiInputBase-root": { background: "rgba(255,255,255,0.08)" } }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <LockIcon fontSize="small" />
                  </InputAdornment>
                ),
              }}
            />

            <Button
              type="submit"
              variant="contained"
              disabled={loading}
              sx={{
                mt: 1,
                py: 1.2,
                fontWeight: 700,
                backgroundColor: "#22C55E",
                "&:disabled": { opacity: 0.6 },
              }}
            >
              {loading ? "Signing in..." : "Login"}
            </Button>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}
