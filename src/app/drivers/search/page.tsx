"use client";

import React, { useState } from "react";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE;
if (!API_BASE) {

  throw new Error("NEXT_PUBLIC_API_BASE is not set");
}

export default function SearchDriverPage() {
  const [cnic, setCnic] = useState("");
  const [driver, setDriver] = useState<any | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setDriver(null);
    setErr(null);
    setLoading(true);

    try {
      // ✅ updated endpoint (with ratings)
      const res = await fetch(`${API_BASE}/api/drivers/search/${cnic}`);
      const data = await res.json();

      if (!res.ok) {
        setErr(data.error || "Driver not found");
      } else {
        setDriver(data); // ✅ backend returns driver + ratings directly
      }
    } catch (error: any) {
      setErr(error.message || "Unexpected error");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this driver?")) return;

    setDeleting(true);
    try {
      const res = await fetch(`${API_BASE}/api/drivers/${id}`, {
        method: "DELETE",
      });
      const data = await res.json();

      if (!res.ok) {
        alert(data.error || "Failed to delete");
      } else {
        alert("Driver deleted successfully ✅");
        setDriver(null); // hide card
        setCnic(""); // reset search input
      }
    } catch (e: any) {
      alert(e.message || "Unexpected error");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="text-2xl font-semibold mb-4">Search Driver by CNIC</h1>

      {/* 🔎 Search Form */}
      <form onSubmit={handleSearch} className="flex gap-3 mb-6">
        <input
          type="text"
          value={cnic}
          onChange={(e) => setCnic(e.target.value)}
          placeholder="Enter CNIC (e.g. 11111-2222222-8)"
          className="flex-grow border rounded-lg p-2"
          required
        />
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 rounded-lg bg-black text-white hover:opacity-90 disabled:opacity-50"
        >
          {loading ? "Searching..." : "Search"}
        </button>
      </form>

      {err && <p className="text-red-600">{err}</p>}

      {driver && (
        <div className="bg-white p-4 rounded-xl shadow space-y-2">
          <h2 className="text-lg font-semibold">
            {driver.firstName} {driver.lastName}
          </h2>
          <p><b>Father Name:</b> {driver.fatherName}</p>
          <p><b>CNIC:</b> {driver.cnicNumber}</p>
          <p><b>Expiry:</b> {new Date(driver.cnicExpiryDate).toLocaleDateString()}</p>
          <p><b>Phone:</b> {driver.phone}</p>
          <p><b>Email:</b> {driver.email}</p>
          <p><b>Vehicle:</b> {driver.vehicleNumber}</p>
          <p><b>License:</b> {driver.licenseNumber}</p>

          {/* ⭐ Rating Info */}
          <div className="mt-3">
            <p><b>Average Rating:</b> {driver.averageRating || 0} ⭐</p>
            <p><b>Total Ratings:</b> {driver.totalRatings || 0}</p>
          </div>

          {/* Images */}
          <div className="grid grid-cols-2 gap-3 mt-3">
            <div>
              <p className="font-medium">Driver Picture</p>
              <img src={driver.driverPicture} alt="Driver" className="rounded-lg border" />
            </div>
            <div>
              <p className="font-medium">CNIC Front</p>
              <img src={driver.cnicFront} alt="CNIC Front" className="rounded-lg border" />
            </div>
            <div>
              <p className="font-medium">CNIC Back</p>
              <img src={driver.cnicBack} alt="CNIC Back" className="rounded-lg border" />
            </div>
            <div>
              <p className="font-medium">Vehicle Document</p>
              <img src={driver.vehicleDocument} alt="Vehicle Document" className="rounded-lg border" />
            </div>
          </div>

          {/* Delete button */}
          <div className="mt-4">
            <button
              onClick={() => handleDelete(driver._id)}
              disabled={deleting}
              className="px-4 py-2 rounded-lg bg-red-600 text-white hover:opacity-90 disabled:opacity-50"
            >
              {deleting ? "Deleting..." : "Delete Driver"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
