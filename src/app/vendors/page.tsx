"use client";

import { useState } from "react";

// ✅ API base (env se ya default localhost:4000)
const API_BASE = process.env.NEXT_PUBLIC_API_BASE;
if (!API_BASE) {

  throw new Error("NEXT_PUBLIC_API_BASE is not set");
}

export default function VendorsPage() {
  const [vendorName, setVendorName] = useState("");
  const [drivers, setDrivers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSearch = async () => {
    if (!vendorName.trim()) {
      setError("Please enter vendor name");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_BASE}/api/drivers/vendor/${vendorName}`);
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to fetch drivers");
      }
      const data = await res.json();
      setDrivers(data.drivers);
    } catch (err: any) {
      setError(err.message);
      setDrivers([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this driver?")) return;

    try {
      const res = await fetch(`${API_BASE}/api/drivers/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete driver");
      setDrivers(drivers.filter((d) => d._id !== id));
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <div style={{ padding: "20px" }}>
      <h1>Vendors</h1>

      <div style={{ marginBottom: "20px" }}>
        <input
          type="text"
          placeholder="Enter vendor name"
          value={vendorName}
          onChange={(e) => setVendorName(e.target.value)}
          style={{ padding: "8px", marginRight: "10px" }}
        />
        <button onClick={handleSearch} style={{ padding: "8px 16px" }}>
          Search
        </button>
      </div>

      {loading && <p>Loading...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      {drivers.length > 0 && (
        <table border={1} cellPadding={10}>
          <thead>
            <tr>
              <th>Picture</th>
              <th>Name</th>
              <th>CNIC</th>
              <th>Phone</th>
              <th>Vehicle</th>
              <th>License</th>
              <th>Category</th>
              <th>Size (ft)</th>
              <th>Email</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {drivers.map((driver) => (
              <tr key={driver._id}>
                <td>
                  <img
                    src={`${API_BASE}${driver.driverPicture}`}
                    alt="Driver"
                    width={60}
                  />
                </td>
                <td>{driver.firstName} {driver.lastName}</td>
                <td>{driver.cnicNumber}</td>
                <td>{driver.phone}</td>
                <td>{driver.vehicleNumber}</td>
                <td>{driver.licenseNumber}</td>
                <td>{driver.vehicleCategory || "Uncategorized"}</td>
                <td>{driver.vehicleSizeFeet || "-"}</td>
                <td>{driver.email}</td>
                <td>
                  <button
                    onClick={() => handleDelete(driver._id)}
                    style={{ background: "red", color: "white", padding: "5px" }}
                  >
                    Delete
                  </button>
                  {/* Future: Edit button yahan add hoga */}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
