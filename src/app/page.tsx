// C:\Users\MMC\Desktop\admin-panel\src\app\page.tsx
"use client";

import { useState, useEffect, useCallback } from "react";
import axios from "axios";

import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import Drawer from "@mui/material/Drawer";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import CssBaseline from "@mui/material/CssBaseline";
import Box from "@mui/material/Box";
import Image from "next/image";

import PeopleIcon from "@mui/icons-material/People";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import StoreIcon from "@mui/icons-material/Store";
import DirectionsCarIcon from "@mui/icons-material/DirectionsCar";
import AssignmentIcon from "@mui/icons-material/Assignment";
import MonetizationOnIcon from "@mui/icons-material/MonetizationOn";
import ReportProblemIcon from "@mui/icons-material/ReportProblem";
import FileDownloadOutlinedIcon from "@mui/icons-material/FileDownloadOutlined";

import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Paper from "@mui/material/Paper";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Divider from "@mui/material/Divider";
import Alert from "@mui/material/Alert";
import InputAdornment from "@mui/material/InputAdornment";

const drawerWidth = 240;
const API_BASE = process.env.NEXT_PUBLIC_API_BASE;
if (!API_BASE) {

  throw new Error("NEXT_PUBLIC_API_BASE is not set");
}

// Frontend list for category dropdown + display order (includes Uncategorized for table)
const VEHICLE_CATEGORIES = [
  "Trailer",
  "Container",
  "Dumper",
  "Flatbed",
  "Tanker",
  "Reefer",
  "Pickup",
  "MiniTruck",
  "Truck",
  "Other",
  "Uncategorized",
];

type VehicleStatRow = { category: string; count: number };

export default function Home() {
  const [selected, setSelected] = useState("Dashboard");
  const [commission, setCommission] = useState<number | null>(null);
  const [earningsSummary, setEarningsSummary] = useState<any>(null);
  // Users
  const [users, setUsers] = useState<any[]>([]);
  const [searchUser, setSearchUser] = useState("");
  const [searchUserResult, setSearchUserResult] = useState<any | null>(null);
  const [userRatings, setUserRatings] = useState<{ average: number; total: number } | null>(null);

  // Drivers
  const [driverSearch, setDriverSearch] = useState("");
  const [driverResult, setDriverResult] = useState<any | null>(null);

  // Vendors
  const [vendorSearch, setVendorSearch] = useState("");
  const [vendorDrivers, setVendorDrivers] = useState<any[]>([]);
  const [vendorLoading, setVendorLoading] = useState(false);
  const [vendorError, setVendorError] = useState<string | null>(null);

  // Vehicles stats
  const [vehicleStats, setVehicleStats] = useState<VehicleStatRow[]>([]);
  const [vehicleStatsLoading, setVehicleStatsLoading] = useState(false);
  const [vehicleStatsError, setVehicleStatsError] = useState<string | null>(null);

  // Rides stats
  const [rideStats, setRideStats] = useState<{ total: number; completed: number; ongoing: number; cancelled: number }>(
    {
      total: 0,
      completed: 0,
      ongoing: 0,
      cancelled: 0,
    }
  );
  const [rideError, setRideError] = useState<string | null>(null);
  const [rideLoading, setRideLoading] = useState(false);

  // --- helpers ---
  const fetchVehicleStats = useCallback(async () => {
    try {
      setVehicleStatsError(null);
      setVehicleStatsLoading(true);
      const res = await axios.get(`${API_BASE}/api/vehicles/stats`);
      const data = res.data || {};
      const statsObj = (data.stats ?? {}) as Record<string, number>;

      // normalize into ordered rows, ensure every category present
      const rows: VehicleStatRow[] = VEHICLE_CATEGORIES.map((c) => ({
        category: c,
        count: Number(statsObj[c] ?? 0),
      }));
      setVehicleStats(rows);
    } catch (e: any) {
      setVehicleStats([]);
      setVehicleStatsError(e?.response?.data?.error || "Failed to load vehicle stats");
    } finally {
      setVehicleStatsLoading(false);
    }
  }, []);

  // Commission fetch
  useEffect(() => {
    if (selected === "Earnings") {
      axios
        .get(`${API_BASE}/api/commission`)
        .then((res) => setCommission(res.data.percent))
        .catch(() => setCommission(null));
      axios
        .get(`${API_BASE}/api/earnings/summary`)
        .then((res) => setEarningsSummary(res.data))
        .catch((err) => console.error("Error fetching earnings summary:", err));
    }
  }, [selected]);

  // Users fetch
  useEffect(() => {
    if (selected === "Users") {
      axios
        .get(`${API_BASE}/api/users`)
        .then((res) => setUsers(res.data))
        .catch(() => setUsers([]));
    }
  }, [selected]);

  // Vehicles stats fetch
  useEffect(() => {
    if (selected === "Vehicles") {
      fetchVehicleStats();
    }
  }, [selected, fetchVehicleStats]);

  // Rides stats fetch (stats endpoint if present, else fallback)
  useEffect(() => {
    if (selected === "Rides") {
      setRideError(null);
      setRideLoading(true);
      (async () => {
        try {
          const s = await axios.get(`${API_BASE}/api/rides/stats`);
          const d = s.data || {};
          setRideStats({
            total: Number(d.total ?? 0),
            completed: Number(d.completed ?? 0),
            ongoing: Number(d.ongoing ?? d.inProgress ?? 0),
            cancelled: Number(d.cancelled ?? d.canceled ?? 0),
          });
        } catch {
          try {
            const r = await axios.get(`${API_BASE}/api/rides`);
            const list: any[] = Array.isArray(r.data) ? r.data : [];
            const total = list.length;
            const completed = list.filter((x) => String(x.status).toLowerCase() === "completed").length;
            const cancelled = list.filter((x) =>
              ["cancelled", "canceled"].includes(String(x.status).toLowerCase())
            ).length;
            const ongoing = total - completed - cancelled;
            setRideStats({ total, completed, ongoing, cancelled });
          } catch (e: any) {
            setRideStats({ total: 0, completed: 0, ongoing: 0, cancelled: 0 });
            setRideError(e?.response?.data?.error || "Failed to load rides");
          }
        } finally {
          setRideLoading(false);
        }
      })();
    }
  }, [selected]);

  const handleSearchUser = async () => {
    try {
      const res = await axios.get(`${API_BASE}/api/users/phone/${searchUser}`);
      const data = res.data;
      setSearchUserResult(data);

      if (data && data._id) {
        try {
          const r = await axios.get(`${API_BASE}/api/ratings/user/${data._id}`);
          setUserRatings({
            average: Number(r.data?.average ?? 0),
            total: Number(r.data?.total ?? 0),
          });
        } catch {
          setUserRatings({ average: 0, total: 0 });
        }
      }
    } catch {
      setSearchUserResult(null);
      setUserRatings(null);
      alert("Users not found");
    }
  };

  // Add Driver (FormData auto-handles fields + files)
  const handleAddDriver = async (e: any) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    try {
      const res = await fetch(`${API_BASE}/api/drivers`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "Failed to add driver");
      } else {
        alert("Driver added successfully ✅");
        e.target.reset();
        // If Vehicles tab is active, refresh stats to reflect new driver
        if (selected === "Vehicles") {
          fetchVehicleStats();
        }
      }
    } catch {
      alert("Unexpected error");
    }
  };

  // Search Driver
  const handleSearchDriver = async () => {
    if (!driverSearch) return;
    try {
      const res = await fetch(`${API_BASE}/api/drivers/search/${driverSearch}`);
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "Driver not found");
      } else {
        setDriverResult(data);
      }
    } catch {
      alert("Error searching driver");
    }
  };

  // Delete Driver
  const handleDeleteDriver = async (id: string) => {
    if (!confirm("Are you sure you want to delete this driver?")) return;
    try {
      const res = await fetch(`${API_BASE}/api/drivers/${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "Failed to delete");
      } else {
        alert("Driver deleted successfully ✅");
        setDriverResult(null);
        setDriverSearch("");
        if (selected === "Vehicles") {
          fetchVehicleStats();
        }
      }
    } catch {
      alert("Unexpected error");
    }
  };

  // Vendor search
  const handleVendorSearch = async () => {
    const q = vendorSearch.trim();
    if (!q) {
      setVendorDrivers([]);
      return;
    }
    try {
      setVendorLoading(true);
      setVendorError(null);
      const res = await axios.get(`${API_BASE}/api/drivers/vendor/${encodeURIComponent(q)}`);
      setVendorDrivers(res.data?.drivers ?? []);
    } catch (err: any) {
      setVendorDrivers([]);
      setVendorError(err?.response?.data?.error || "Vendor search failed");
    } finally {
      setVendorLoading(false);
    }
  };

  const downloadVendorCsv = () => {
    const header = [
      "First Name",
      "Last Name",
      "Vendor",
      "CNIC",
      "Phone",
      "Email",
      "Vehicle No",
      "License",
      "Category",
      "Size (ft)",
    ];
    const rows = vendorDrivers.map((d: any) => [
      d.firstName ?? d.name?.split(" ")?.[0] ?? "",
      d.lastName ?? d.name?.split(" ")?.slice(1).join(" ") ?? "",
      d.vendorName ?? "",
      d.cnicNumber ?? d.cnic ?? "",
      d.phone ?? "",
      d.email ?? "",
      d.vehicleNumber ?? "",
      d.licenseNumber ?? "",
      d.vehicleCategory ?? "Uncategorized",
      d.vehicleSizeFeet ?? "",
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `vendor_drivers_${vendorSearch || "list"}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const menuItems = [
    { text: "Users", icon: <PeopleIcon /> },
    { text: "Drivers", icon: <LocalShippingIcon /> },
    { text: "Vendors", icon: <StoreIcon /> },
    { text: "Vehicles", icon: <DirectionsCarIcon /> },
    { text: "Rides", icon: <AssignmentIcon /> },
    { text: "Earnings", icon: <MonetizationOnIcon /> },
    { text: "Disputes", icon: <ReportProblemIcon /> },
  ];

  const filteredUsers = users.filter((u) => u.cnic?.includes(searchUser));

  return (
    <Box
      sx={{
        display: "flex",
        background: "linear-gradient(135deg, #030014 0%, #0D1321 100%)",
        minHeight: "100vh",
      }}
    >
      <CssBaseline />

      {/* Top Bar */}
<AppBar
  position="fixed"
  sx={{
    zIndex: (theme) => theme.zIndex.drawer + 1,
    background: "rgba(13,19,33,0.85)",
    backdropFilter: "blur(8px)",
    boxShadow: "0 2px 12px rgba(0,0,0,0.45)",
  }}
>
  <Toolbar sx={{ display: "flex", justifyContent: "space-between" }}>
    {/* Left: Logo + Title */}
    <Box sx={{ display: "flex", alignItems: "center" }}>
      <Image
        src="/logo.png"
        alt="TruckInn Logo"
        width={40}
        height={40}
        style={{ marginRight: "10px", borderRadius: "6px" }}
      />
      <Typography variant="h6" noWrap component="div">
        TruckInn Admin Panel
      </Typography>
    </Box>

    {/* Right: Logout */}
    <Box>
      <Button
        variant="outlined"
        color="inherit"
        onClick={() => {
          import("@/lib/auth").then(({ clearToken }) => clearToken());
          window.location.href = "/login"; // redirect cleanly
        }}
        sx={{
          borderColor: "rgba(255,255,255,0.3)",
          color: "#E5E7EB",
          textTransform: "none",
          fontWeight: 500,
          "&:hover": {
            backgroundColor: "rgba(34,197,94,0.15)",
            borderColor: "#22C55E",
            color: "#22C55E",
          },
        }}
      >
        Logout
      </Button>
    </Box>
  </Toolbar>
</AppBar>


      {/* Sidebar */}
      <Drawer
        variant="permanent"
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          "& .MuiDrawer-paper": {
            width: drawerWidth,
            boxSizing: "border-box",
            background: "rgba(10, 15, 25, 0.92)",
            borderRight: "1px solid rgba(255,255,255,0.06)",
            backdropFilter: "blur(8px)",
          },
        }}
      >
        <Toolbar />
        <Box sx={{ overflow: "auto" }}>
          <List>
            {menuItems.map((item) => (
              <ListItem key={item.text} disablePadding>
                <ListItemButton
                  selected={selected === item.text}
                  onClick={() => setSelected(item.text)}
                  sx={{
                    "& .MuiListItemText-primary": { color: "#E5E7EB" },
                    "& .MuiListItemIcon-root": { color: "#22C55E" },
                    "&.Mui-selected": { backgroundColor: "rgba(34,197,94,0.18)" },
                    "&:hover": { backgroundColor: "rgba(34,197,94,0.12)" },
                  }}
                >
                  <ListItemIcon>{item.icon}</ListItemIcon>
                  <ListItemText primary={item.text} />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        </Box>
      </Drawer>

      {/* Main */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          marginTop: "64px",
          color: "#E5E7EB",
          minHeight: "100vh",
          background: "linear-gradient(135deg, #030014 0%, #0D1321 100%)",
          backgroundAttachment: "fixed",
        }}
      >
        {/* Earnings Section */}
        {selected === "Earnings" && (
          <>
            <Typography variant="h4" gutterBottom sx={{ color: "#E5E7EB" }}>
              Earnings & Commission
            </Typography>

            {/* Current Commission Display */}
            <TableContainer
              component={Paper}
              sx={{
                maxWidth: 400,
                mb: 3,
                background: "rgba(255,255,255,0.06)",
                backdropFilter: "blur(10px)",
                border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: 3,
              }}
            >
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell align="center" sx={{ color: "#E5E7EB" }}>
                      Commission %
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  <TableRow>
                    <TableCell align="center" sx={{ color: "#E5E7EB" }}>
                      {commission !== null ? `${commission}%` : "Loading..."}
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>

            {/* Earnings Summary */}
            {earningsSummary && (
              <Card
                sx={{
                  mt: 3,
                  maxWidth: 400,
                  background: "rgba(255,255,255,0.06)",
                  backdropFilter: "blur(10px)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  borderRadius: 3,
                }}
              >
                <CardContent>
                  <Typography variant="h6" gutterBottom sx={{ color: "#E5E7EB" }}>
                    Earnings Summary
                  </Typography>
                  <p>
                    <b>Completed Rides:</b> {earningsSummary.completedRides}
                  </p>
                  <p>
                    <b>Total Fare:</b> PKR {earningsSummary.totalFare}
                  </p>
                  <p>
                    <b>Total Commission:</b> PKR {earningsSummary.totalCommission}
                  </p>
                  <p>
                    <b>Commission %:</b> {earningsSummary.commissionPercent}%
                  </p>
                </CardContent>
              </Card>
            )}

            {/* Update Commission Form */}
            <Box
              component="form"
              onSubmit={async (e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                const newPercent = formData.get("percent");
                try {
                  const res = await fetch(`${API_BASE}/api/commission`, {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ percent: Number(newPercent) }),
                  });
                  const data = await res.json();
                  if (!res.ok) {
                    alert(data.error || "Failed to update commission");
                  } else {
                    alert("Commission updated ✅");
                    setCommission(data.percent);
                  }
                } catch {
                  alert("Error updating commission");
                }
              }}
              sx={{ display: "flex", gap: 2, maxWidth: 400 }}
            >
              <TextField
                name="percent"
                type="number"
                label="New Commission %"
                required
                inputProps={{ min: 0, step: 0.1 }}
                fullWidth
                sx={{
                  "& .MuiInputBase-root": {
                    background: "rgba(255,255,255,0.06)",
                    backdropFilter: "blur(8px)",
                  },
                }}
              />
              <Button type="submit" variant="contained" color="primary" sx={{ backgroundColor: "#22C55E" }}>
                Update
              </Button>
            </Box>
          </>
        )}

        {/* Users Section */}
        {selected === "Users" && (
          <>
            <Typography variant="h4" gutterBottom sx={{ color: "#E5E7EB" }}>
              Shippers
            </Typography>
            <Box sx={{ mb: 3, display: "flex", gap: 2 }}>
              <TextField
                label="Search by Phone Number"
                variant="outlined"
                size="small"
                value={searchUser}
                onChange={(e) => setSearchUser(e.target.value)}
                sx={{
                  "& .MuiInputBase-root": {
                    background: "rgba(255,255,255,0.06)",
                    backdropFilter: "blur(8px)",
                  },
                }}
              />
              <Button variant="contained" onClick={handleSearchUser} sx={{ backgroundColor: "#22C55E" }}>
                Search
              </Button>
            </Box>
            {searchUserResult ? (
              <Card
                sx={{
                  maxWidth: 600,
                  p: 2,
                  background: "rgba(255,255,255,0.06)",
                  backdropFilter: "blur(10px)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  borderRadius: 3,
                }}
              >
                <CardContent>
                  <Typography variant="h6" gutterBottom sx={{ color: "#E5E7EB" }}>
                    User Details
                  </Typography>
                  <Divider sx={{ mb: 2, borderColor: "rgba(255,255,255,0.1)" }} />
                  <Typography>
                    <b>Name:</b> {searchUserResult.name}
                  </Typography>
                  <Typography>
                    <b>CNIC:</b> {searchUserResult.cnic}
                  </Typography>
                  <Typography>
                    <b>Email:</b> {searchUserResult.email}
                  </Typography>
                  <Typography>
                    <b>Phone:</b> {searchUserResult.phone}
                  </Typography>
                  <Typography>
                    <b>Agreed Terms:</b> {searchUserResult.agreed ? "Yes" : "No"}
                  </Typography>
                  <Typography>
                    <b>Average Rating:</b> {userRatings ? userRatings.average.toFixed(1) : "-"}
                  </Typography>
                  <Typography>
                    <b>Total Ratings:</b> {userRatings ? userRatings.total : "-"}
                  </Typography>
                </CardContent>
              </Card>
            ) : (
              <TableContainer
                component={Paper}
                sx={{
                  background: "rgba(255,255,255,0.06)",
                  backdropFilter: "blur(10px)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  borderRadius: 3,
                }}
              >
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ color: "#E5E7EB" }}>
                        <b>Name</b>
                      </TableCell>
                      <TableCell sx={{ color: "#E5E7EB" }}>
                        <b>CNIC</b>
                      </TableCell>
                      <TableCell sx={{ color: "#E5E7EB" }}>
                        <b>Email</b>
                      </TableCell>
                      <TableCell sx={{ color: "#E5E7EB" }}>
                        <b>Phone</b>
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredUsers.length > 0 ? (
                      filteredUsers.map((user) => (
                        <TableRow key={user._id}>
                          <TableCell sx={{ color: "#E5E7EB" }}>{user.name}</TableCell>
                          <TableCell sx={{ color: "#E5E7EB" }}>{user.cnic}</TableCell>
                          <TableCell sx={{ color: "#E5E7EB" }}>{user.email}</TableCell>
                          <TableCell sx={{ color: "#E5E7EB" }}>{user.phone}</TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={4} align="center" sx={{ color: "#9CA3AF" }}>
                          No Users found
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </>
        )}

        {/* Drivers Section */}
        {selected === "Drivers" && (
          <div style={{ padding: "20px" }}>
            <Typography variant="h4" gutterBottom sx={{ color: "#E5E7EB" }}>
              Drivers
            </Typography>

            {/* Add New Driver Form */}
            <Box
              component="form"
              onSubmit={handleAddDriver}
              encType="multipart/form-data"
              sx={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr 1fr",
                gap: 2,
                background: "rgba(255,255,255,0.06)",
                backdropFilter: "blur(10px)",
                p: 3,
                borderRadius: "16px",
                boxShadow: "0 8px 24px rgba(0,0,0,0.35)",
                border: "1px solid rgba(255,255,255,0.08)",
                mb: 4,
              }}
            >
              <TextField name="vendorName" label="Vendor (optional)" fullWidth
                sx={{ "& .MuiInputBase-root": { background: "rgba(255,255,255,0.04)" } }} />
              <TextField name="firstName" label="First Name *" required fullWidth
                sx={{ "& .MuiInputBase-root": { background: "rgba(255,255,255,0.04)" } }} />
              <TextField name="lastName" label="Last Name *" required fullWidth
                sx={{ "& .MuiInputBase-root": { background: "rgba(255,255,255,0.04)" } }} />
              <TextField name="fatherName" label="Father Name *" required fullWidth
                sx={{ "& .MuiInputBase-root": { background: "rgba(255,255,255,0.04)" } }} />
              <TextField name="cnicNumber" label="CNIC Number *" required fullWidth
                sx={{ "& .MuiInputBase-root": { background: "rgba(255,255,255,0.04)" } }} />
              <TextField
                type="date"
                name="cnicExpiryDate"
                label="CNIC Expiry Date *"
                InputLabelProps={{ shrink: true }}
                required
                fullWidth
                sx={{ "& .MuiInputBase-root": { background: "rgba(255,255,255,0.04)" } }}
              />
              <TextField name="vehicleNumber" label="Vehicle Number *" required fullWidth
                sx={{ "& .MuiInputBase-root": { background: "rgba(255,255,255,0.04)" } }} />
              <TextField name="licenseNumber" label="License Number *" required fullWidth
                sx={{ "& .MuiInputBase-root": { background: "rgba(255,255,255,0.04)" } }} />
              <TextField name="email" type="email" label="Email *" required fullWidth
                sx={{ "& .MuiInputBase-root": { background: "rgba(255,255,255,0.04)" } }} />
              <TextField name="phone" label="Phone *" required fullWidth
                sx={{ "& .MuiInputBase-root": { background: "rgba(255,255,255,0.04)" } }} />

              {/* Category (native select) + Size */}
              <Box>
                <Typography sx={{ fontSize: 12, color: "text.secondary", mb: 0.5 }}>
                  Vehicle Category *
                </Typography>
                <select
                  name="vehicleCategory"
                  required
                  style={{
                    width: "100%",
                    padding: "10px",
                    borderRadius: 6,
                    border: "1px solid rgba(255,255,255,0.2)",
                    background: "rgba(255,255,255,0.04)",
                    color: "#E5E7EB",
                  }}
                >
                  {VEHICLE_CATEGORIES.filter((c) => c !== "Uncategorized").map((c) => (
                    <option key={c} value={c} style={{ color: "#0B0F14" }}>
                      {c}
                    </option>
                  ))}
                </select>
              </Box>

              <TextField
                name="vehicleSizeFeet"
                label="Vehicle Size (ft) *"
                type="number"
                required
                inputProps={{ min: 6, max: 60 }}
                helperText="Required — enter size in feet"
                InputProps={{ endAdornment: <InputAdornment position="end">ft</InputAdornment> }}
                fullWidth
                sx={{ "& .MuiInputBase-root": { background: "rgba(255,255,255,0.04)" } }}
              />

              {/* Uploads */}
              <Box>
                <Typography>Driver Picture *</Typography>
                <input type="file" name="driverPicture" accept="image/*" required />
              </Box>
              <Box>
                <Typography>CNIC Front *</Typography>
                <input type="file" name="cnicFront" accept="image/*" required />
              </Box>
              <Box>
                <Typography>CNIC Back *</Typography>
                <input type="file" name="cnicBack" accept="image/*" required />
              </Box>
              <Box>
                <Typography>Vehicle Document *</Typography>
                <input type="file" name="vehicleDocument" accept="image/*,.pdf" required />
              </Box>
              <Box>
                <Typography>License Front *</Typography>
                <input type="file" name="licenseFront" accept="image/*" required />
              </Box>
              <Box>
                <Typography>License Back *</Typography>
                <input type="file" name="licenseBack" accept="image/*" required />
              </Box>
              <Box sx={{ gridColumn: "1 / -1", textAlign: "center", mt: 2 }}>
                <Button type="submit" variant="contained" sx={{ backgroundColor: "#22C55E" }}>
                  Add Driver
                </Button>
              </Box>
            </Box>

            {/* Search Driver */}
            <Box sx={{ display: "flex", gap: 2, mb: 3 }}>
              <TextField
                label="Search Driver by CNIC"
                variant="outlined"
                value={driverSearch}
                onChange={(e) => setDriverSearch(e.target.value)}
                sx={{ "& .MuiInputBase-root": { background: "rgba(255,255,255,0.06)" } }}
              />
              <Button variant="contained" onClick={handleSearchDriver} sx={{ backgroundColor: "#22C55E" }}>
                Search
              </Button>
            </Box>

            {driverResult && (
              <Paper
                sx={{
                  p: 3,
                  mt: 3,
                  background: "rgba(255,255,255,0.06)",
                  backdropFilter: "blur(10px)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  borderRadius: 3,
                }}
              >
                <Typography variant="h6" gutterBottom sx={{ color: "#E5E7EB" }}>
                  {driverResult.firstName} {driverResult.lastName}
                </Typography>

                {/* Details Grid */}
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr 1fr",
                    gap: 2,
                    mb: 3,
                    color: "#E5E7EB",
                  }}
                >
                  <p>
                    <b>Father Name:</b> {driverResult.fatherName}
                  </p>
                  <p>
                    <b>Vendor:</b> {driverResult.vendorName}
                  </p>
                  <p>
                    <b>CNIC:</b> {driverResult.cnicNumber}
                  </p>
                  <p>
                    <b>Expiry:</b> {new Date(driverResult.cnicExpiryDate).toLocaleDateString()}
                  </p>
                  <p>
                    <b>Phone:</b> {driverResult.phone}
                  </p>
                  <p>
                    <b>Email:</b> {driverResult.email}
                  </p>
                  <p>
                    <b>Vehicle:</b> {driverResult.vehicleNumber}
                  </p>
                  <p>
                    <b>License:</b> {driverResult.licenseNumber}
                  </p>
                  <p>
                    <b>Vehicle Category:</b> {driverResult.vehicleCategory || "Uncategorized"}
                  </p>
                  <p>
                    <b>Size (ft):</b> {driverResult.vehicleSizeFeet ?? "-"}
                  </p>
                  <p>
                    <b>Average Rating:</b> {driverResult.averageRating || 0} ⭐
                  </p>
                  <p>
                    <b>Total Ratings:</b> {driverResult.totalRatings || 0}
                  </p>
                </Box>

                {/* Images Grid */}
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 3,
                    color: "#E5E7EB",
                  }}
                >
                  <div>
                    <p>
                      <b>Driver Picture</b>
                    </p>
                    <img src={`${API_BASE}${driverResult.driverPicture}`} alt="Driver" width="150" />
                  </div>
                  <div>
                    <p>
                      <b>CNIC Front</b>
                    </p>
                    <img src={`${API_BASE}${driverResult.cnicFront}`} alt="CNIC Front" width="150" />
                  </div>
                  <div>
                    <p>
                      <b>CNIC Back</b>
                    </p>
                    <img src={`${API_BASE}${driverResult.cnicBack}`} alt="CNIC Back" width="150" />
                  </div>
                  <div>
                    <p>
                      <b>Vehicle Document</b>
                    </p>
                    <img src={`${API_BASE}${driverResult.vehicleDocument}`} alt="Vehicle Document" width="150" />
                  </div>
                  <div>
                    <p>
                      <b>License Front</b>
                    </p>
                    <img src={`${API_BASE}${driverResult.licenseFront}`} alt="License Front" width="150" />
                  </div>
                  <div>
                    <p>
                      <b>License Back</b>
                    </p>
                    <img src={`${API_BASE}${driverResult.licenseBack}`} alt="License Back" width="150" />
                  </div>
                </Box>

                {/* Delete Button */}
                <Box sx={{ mt: 3, textAlign: "center" }}>
                  <Button variant="contained" color="error" onClick={() => handleDeleteDriver(driverResult._id)}>
                    Delete Driver
                  </Button>
                </Box>
              </Paper>
            )}
          </div>
        )}

        {/* Vendors Section */}
        {selected === "Vendors" && (
          <Box sx={{ p: 2 }}>
            <Typography variant="h4" gutterBottom sx={{ color: "#E5E7EB" }}>
              Vendors
            </Typography>

            <Box sx={{ display: "flex", gap: 2, mb: 2 }}>
              <TextField
                label="Search by Vendor/Company"
                variant="outlined"
                size="small"
                value={vendorSearch}
                onChange={(e) => setVendorSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleVendorSearch();
                }}
                sx={{ "& .MuiInputBase-root": { background: "rgba(255,255,255,0.06)" } }}
              />
              <Button variant="contained" onClick={handleVendorSearch} disabled={vendorLoading} sx={{ backgroundColor: "#22C55E" }}>
                {vendorLoading ? "Searching..." : "Search"}
              </Button>
              <Button
                variant="outlined"
                startIcon={<FileDownloadOutlinedIcon />}
                onClick={downloadVendorCsv}
                disabled={!vendorDrivers.length}
                sx={{ borderColor: "rgba(255,255,255,0.25)", color: "#E5E7EB" }}
              >
                Export CSV
              </Button>
            </Box>

            {vendorError && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {vendorError}
              </Alert>
            )}

            <TableContainer
              component={Paper}
              sx={{
                background: "rgba(255,255,255,0.06)",
                backdropFilter: "blur(10px)",
                border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: 3,
              }}
            >
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ color: "#E5E7EB" }}>
                      <b>First Name</b>
                    </TableCell>
                    <TableCell sx={{ color: "#E5E7EB" }}>
                      <b>Last Name</b>
                    </TableCell>
                    <TableCell sx={{ color: "#E5E7EB" }}>
                      <b>Vendor</b>
                    </TableCell>
                    <TableCell sx={{ color: "#E5E7EB" }}>
                      <b>CNIC</b>
                    </TableCell>
                    <TableCell sx={{ color: "#E5E7EB" }}>
                      <b>Phone</b>
                    </TableCell>
                    <TableCell sx={{ color: "#E5E7EB" }}>
                      <b>Email</b>
                    </TableCell>
                    <TableCell sx={{ color: "#E5E7EB" }}>
                      <b>Vehicle No</b>
                    </TableCell>
                    <TableCell sx={{ color: "#E5E7EB" }}>
                      <b>License</b>
                    </TableCell>
                    <TableCell sx={{ color: "#E5E7EB" }}>
                      <b>Category</b>
                    </TableCell>
                    <TableCell align="right" sx={{ color: "#E5E7EB" }}>
                      <b>Size (ft)</b>
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {vendorDrivers.length ? (
                    vendorDrivers.map((d: any) => (
                      <TableRow key={d._id}>
                        <TableCell sx={{ color: "#E5E7EB" }}>{d.firstName ?? d.name?.split(" ")?.[0] ?? "-"}</TableCell>
                        <TableCell sx={{ color: "#E5E7EB" }}>
                          {d.lastName ?? d.name?.split(" ")?.slice(1).join(" ") ?? "-"}
                        </TableCell>
                        <TableCell sx={{ color: "#E5E7EB" }}>{d.vendorName ?? "-"}</TableCell>
                        <TableCell sx={{ color: "#E5E7EB" }}>{d.cnicNumber ?? d.cnic ?? "-"}</TableCell>
                        <TableCell sx={{ color: "#E5E7EB" }}>{d.phone ?? "-"}</TableCell>
                        <TableCell sx={{ color: "#E5E7EB" }}>{d.email ?? "-"}</TableCell>
                        <TableCell sx={{ color: "#E5E7EB" }}>{d.vehicleNumber ?? "-"}</TableCell>
                        <TableCell sx={{ color: "#E5E7EB" }}>{d.licenseNumber ?? "-"}</TableCell>
                        <TableCell sx={{ color: "#E5E7EB" }}>{d.vehicleCategory ?? "Uncategorized"}</TableCell>
                        <TableCell align="right" sx={{ color: "#E5E7EB" }}>
                          {d.vehicleSizeFeet ?? "-"}
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={10} align="center" sx={{ color: "#9CA3AF" }}>
                        {vendorSearch ? "No drivers found for this vendor" : "Search any vendor to see drivers"}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>

            {/* Summary */}
            <Typography sx={{ mt: 2, color: "#9CA3AF" }}>
              Total drivers: <b style={{ color: "#E5E7EB" }}>{vendorDrivers.length}</b>
            </Typography>
          </Box>
        )}

        {/* Vehicles Section */}
        {selected === "Vehicles" && (
          <Box sx={{ p: 2 }}>
            <Typography variant="h4" gutterBottom sx={{ color: "#E5E7EB" }}>
              Vehicles
            </Typography>
            <Typography variant="body2" sx={{ mb: 2, color: "#9CA3AF" }}>
              Total registered vehicles by category
            </Typography>

            {vehicleStatsError && (
              <Alert severity="info" sx={{ mb: 2 }}>
                {vehicleStatsError}
              </Alert>
            )}

            <TableContainer
              component={Paper}
              sx={{
                maxWidth: 600,
                background: "rgba(255,255,255,0.06)",
                backdropFilter: "blur(10px)",
                border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: 3,
              }}
            >
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ color: "#E5E7EB" }}>
                      <b>Category</b>
                    </TableCell>
                    <TableCell align="right" sx={{ color: "#E5E7EB" }}>
                      <b>Count</b>
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {vehicleStatsLoading ? (
                    <>
                      <TableRow>
                        <TableCell sx={{ color: "#E5E7EB" }}>Loading…</TableCell>
                        <TableCell align="right" sx={{ color: "#E5E7EB" }}>
                          —
                        </TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell sx={{ color: "#E5E7EB" }}>Loading…</TableCell>
                        <TableCell align="right" sx={{ color: "#E5E7EB" }}>
                          —
                        </TableCell>
                      </TableRow>
                    </>
                  ) : vehicleStats.length ? (
                    <>
                      {vehicleStats.map((row) => (
                        <TableRow key={row.category}>
                          <TableCell sx={{ color: "#E5E7EB" }}>{row.category}</TableCell>
                          <TableCell align="right" sx={{ color: "#E5E7EB" }}>
                            {row.count}
                          </TableCell>
                        </TableRow>
                      ))}
                      <TableRow>
                        <TableCell sx={{ color: "#E5E7EB" }}>
                          <b>Total</b>
                        </TableCell>
                        <TableCell align="right" sx={{ color: "#E5E7EB" }}>
                          <b>{vehicleStats.reduce((sum, r) => sum + (r.count || 0), 0)}</b>
                        </TableCell>
                      </TableRow>
                    </>
                  ) : (
                    <TableRow>
                      <TableCell colSpan={2} align="center" sx={{ color: "#9CA3AF" }}>
                        No data
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        )}

        {/* Rides Section */}
        {selected === "Rides" && (
          <Box sx={{ p: 2, maxWidth: 700 }}>
            <Typography variant="h4" gutterBottom sx={{ color: "#E5E7EB" }}>
              Rides
            </Typography>

            {rideError && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {rideError}
              </Alert>
            )}

            <Card
              sx={{
                mb: 3,
                background: "rgba(255,255,255,0.06)",
                backdropFilter: "blur(10px)",
                border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: 3,
              }}
            >
              <CardContent>
                <Typography variant="h6" gutterBottom sx={{ color: "#E5E7EB" }}>
                  Summary
                </Typography>
                <Divider sx={{ mb: 2, borderColor: "rgba(255,255,255,0.1)" }} />
                <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 2 }}>
                  {[
                    { label: "Total", value: rideLoading ? "…" : rideStats.total },
                    { label: "Completed", value: rideLoading ? "…" : rideStats.completed },
                    { label: "Ongoing", value: rideLoading ? "…" : rideStats.ongoing },
                    { label: "Cancelled", value: rideLoading ? "…" : rideStats.cancelled },
                  ].map((x) => (
                    <Box
                      key={x.label}
                      sx={{
                        p: 2,
                        borderRadius: 2,
                        background: "rgba(255,255,255,0.06)",
                        border: "1px solid rgba(255,255,255,0.08)",
                      }}
                    >
                      <Typography variant="body2" sx={{ color: "#9CA3AF" }}>
                        {x.label}
                      </Typography>
                      <Typography variant="h5" sx={{ color: "#E5E7EB" }}>
                        {x.value}
                      </Typography>
                    </Box>
                  ))}
                </Box>
              </CardContent>
            </Card>

            <Alert
              severity="info"
              sx={{
                background: "rgba(13,19,33,0.65)",
                color: "#E5E7EB",
                border: "1px solid rgba(255,255,255,0.08)",
              }}
            >
              List/table of rides can be added next. For now, summary shows counts. (If you add <b>/api/rides/stats</b> in
              backend, this auto-uses it; otherwise it falls back to <b>/api/rides</b> and computes.)
            </Alert>
          </Box>
        )}

        {/* Other Sections Placeholder */}
        {selected !== "Earnings" &&
          selected !== "Users" &&
          selected !== "Drivers" &&
          selected !== "Vendors" &&
          selected !== "Vehicles" &&
          selected !== "Rides" && (
            <>
              <Typography variant="h4" sx={{ color: "#E5E7EB" }}>
                {selected}
              </Typography>
              <Typography sx={{ color: "#9CA3AF" }}>
                This is the <b>{selected}</b> section of the Admin Panel.
              </Typography>
            </>
          )}
      </Box>
    </Box>
  );
}
