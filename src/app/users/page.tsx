"use client";

import { useState, useEffect } from "react";
import axios from "axios";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Typography,
  Button,
  TextField,
  Box,
} from "@mui/material";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE;
if (!API_BASE) {

  throw new Error("NEXT_PUBLIC_API_BASE is not set");
}

export default function UsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchCNIC, setSearchCNIC] = useState("");
  const [searchResult, setSearchResult] = useState<any | null>(null);

  const fetchUsers = async () => {
    try {
      const res = await axios.get(`${API_BASE}/api/users`);
      setUsers(res.data);
    } catch (err) {
      console.error("Error fetching users:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleDelete = async (id: string) => {
    try {
      await axios.delete(`${API_BASE}/api/users/${id}`);
      setUsers(users.filter((user) => user._id !== id));
      alert("User deleted successfully!");
    } catch (err) {
      console.error("Error deleting user:", err);
      alert("Error deleting user");
    }
  };

  const handleSearch = async () => {
    if (!searchCNIC) {
      alert("Please enter a CNIC to search");
      return;
    }
    try {
      const res = await axios.get(`${API_BASE}/api/users/search/${searchCNIC}`);
      setSearchResult(res.data);
    } catch (err) {
      console.error("Search error:", err);
      alert("User not found");
      setSearchResult(null);
    }
  };

  return (
    <div style={{ padding: "20px" }}>
      <Typography variant="h4" gutterBottom>
        Users
      </Typography>

      {/* 🔹 Search Bar */}
      <Box sx={{ mb: 3, display: "flex", gap: 2 }}>
        <TextField
          label="Search by CNIC"
          variant="outlined"
          size="small"
          value={searchCNIC}
          onChange={(e) => setSearchCNIC(e.target.value)}
        />
        <Button variant="contained" onClick={handleSearch}>
          Search
        </Button>
      </Box>

      {searchResult ? (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell><b>Name</b></TableCell>
                <TableCell><b>CNIC</b></TableCell>
                <TableCell><b>Email</b></TableCell>
                <TableCell><b>Phone</b></TableCell>
                <TableCell><b>Ratings</b></TableCell>
                <TableCell><b>Action</b></TableCell>
                <TableCell><b>Agreed Terms</b></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              <TableRow>
                <TableCell>{searchResult.name}</TableCell>
                <TableCell>{searchResult.cnic}</TableCell>
                <TableCell>{searchResult.email}</TableCell>
                <TableCell>{searchResult.phone}</TableCell>
                <TableCell>
                  ⭐ {searchResult.averageRating || 0} (
                  {searchResult.totalRatings || 0} ratings)
                </TableCell>
                <TableCell>
                  <Button
                    variant="contained"
                    color="error"
                    size="small"
                    onClick={() => handleDelete(searchResult._id)}
                  >
                    Delete
                  </Button>
                </TableCell>
                <TableCell>{searchResult.agreed ? "Yes" : "No"}
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </TableContainer>
      ) : loading ? (
        <p>Loading...</p>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell><b>Name</b></TableCell>
                <TableCell><b>CNIC</b></TableCell>
                <TableCell><b>Email</b></TableCell>
                <TableCell><b>Phone</b></TableCell>
                <TableCell><b>Action</b></TableCell>
                <TableCell><b>Agreed Terms</b></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {users.length > 0 ? (
                users.map((user) => (
                  <TableRow key={user._id}>
                    <TableCell>{user.name}</TableCell>
                    <TableCell>{user.cnic}</TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>{user.phone}</TableCell>
                    <TableCell>{user.agreed ? "Yes" : "No"}</TableCell>
                    <TableCell>
                      <Button
                        variant="contained"
                        color="error"
                        size="small"
                        onClick={() => handleDelete(user._id)}
                      >
                        Delete
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} align="center">
                    No users found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </div>
  );
}
