// C:\Users\MMC\Desktop\admin-panel\src\app\drivers\add\page.tsx
"use client";

import React, { useState } from "react";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE;
if (!API_BASE) {

  throw new Error("NEXT_PUBLIC_API_BASE is not set");
}

export default function AddDriverPage() {
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const handleSubmit: React.FormEventHandler<HTMLFormElement> = async (e) => {
    e.preventDefault();
    setMsg(null);
    setErr(null);
    setLoading(true);

    try {
      const form = e.currentTarget;
      const fd = new FormData(form);

      const cnic = (fd.get("cnicNumber") as string)?.replace(/\s+/g, "") || "";
      fd.set("cnicNumber", cnic);

      const res = await fetch(`${API_BASE}/api/drivers`, {
        method: "POST",
        body: fd,
      });

      const data = await res.json();

      if (!res.ok) {
        setErr(data?.error || "Failed to add driver");
      } else {
        setMsg("Driver added successfully ✅");
        form.reset();
      }
    } catch (e: any) {
      setErr(e?.message || "Unexpected error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-2xl font-semibold mb-4">Add Driver</h1>

      <form
        onSubmit={handleSubmit}
        encType="multipart/form-data"
        className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-white p-4 rounded-2xl shadow"
      >
        {/* Vendor (optional) */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium mb-1">
            Vendor (if applicable)
          </label>
          <input
            name="vendorName"
            placeholder="Company name (optional)"
            className="w-full border rounded-lg p-2"
          />
        </div>

        {/* Names */}
        <div>
          <label className="block text-sm font-medium mb-1">First Name *</label>
          <input name="firstName" required className="w-full border rounded-lg p-2" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Last Name *</label>
          <input name="lastName" required className="w-full border rounded-lg p-2" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Father Name *</label>
          <input name="fatherName" required className="w-full border rounded-lg p-2" />
        </div>

        {/* CNIC */}
        <div>
          <label className="block text-sm font-medium mb-1">CNIC Number *</label>
          <input
            name="cnicNumber"
            placeholder="11111-2222222-8"
            required
            className="w-full border rounded-lg p-2"
          />
        </div>
        <div>
          {/* Vehicle Category */}
<div className="md:col-span-2">
  <label className="block text-sm font-medium mb-1">Vehicle Category *</label>
  <select
    name="vehicleCategory"
    required
    className="w-full border rounded-lg p-2"
  >
    <option value="">Select Category</option>
    <option value="Flatbed">Flatbed</option>
    <option value="Container">Container</option>
    <option value="Trailer">Trailer</option>
    <option value="Dumper">Dumper</option>
    <option value="Truck">Truck</option>
  </select>
</div>

          <label className="block text-sm font-medium mb-1">CNIC Expiry Date *</label>
          <input type="date" name="cnicExpiryDate" required className="w-full border rounded-lg p-2" />
        </div>

        {/* Vehicle + License */}
        <div>
          <label className="block text-sm font-medium mb-1">Vehicle Number *</label>
          <input name="vehicleNumber" required className="w-full border rounded-lg p-2" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">License Number *</label>
          <input name="licenseNumber" required className="w-full border rounded-lg p-2" />
        </div>

        

        {/* Contact */}
        <div>
          <label className="block text-sm font-medium mb-1">Email *</label>
          <input type="email" name="email" required className="w-full border rounded-lg p-2" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Phone *</label>
          <input name="phone" required className="w-full border rounded-lg p-2" />
        </div>

        {/* Files */}
        <div>
          <label className="block text-sm font-medium mb-1">Driver Picture *</label>
          <input type="file" name="driverPicture" accept="image/*" required />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">CNIC Front *</label>
          <input type="file" name="cnicFront" accept="image/*" required />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">CNIC Back *</label>
          <input type="file" name="cnicBack" accept="image/*" required />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Vehicle Document *</label>
          <input type="file" name="vehicleDocument" accept="image/*,.pdf" required />
        </div>

        {/* Actions */}
        <div className="md:col-span-2 flex gap-3 pt-2">
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 rounded-xl bg-black text-white hover:opacity-90 disabled:opacity-50"
          >
            {loading ? "Saving..." : "Add Driver"}
          </button>
          {msg && <span className="text-green-600">{msg}</span>}
          {err && <span className="text-red-600">{err}</span>}
        </div>
      </form>
    </div>
  );
}
