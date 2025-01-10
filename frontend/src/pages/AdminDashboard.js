import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from 'axios';
import {
  Box,
  Typography,
  Button,
  Select,
  MenuItem,
  InputBase,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Card,
  CardContent,
  CircularProgress,
  Badge,
  IconButton,
  Alert,
  Snackbar,
  Stack,
  useMediaQuery,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import NotificationsIcon from "@mui/icons-material/Notifications";
import BG from "../Assests/BG2.jpg";
import SideBar from "../components/AdminSideBar";
import NavBar from "../components/AdminNavBar";
import SupplementModal from './AddSupplement'; // <-- Import the modal

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const AdminDashboard = () => {
  const [filteredSupplements, setFilteredSupplements] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [categories, setCategories] = useState([]);
  const [lowStockSupplements, setLowStockSupplements] = useState([]);
  const [notification, setNotification] = useState(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const [supplements, setSupplements] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState("");
  const [warning, setWarning] = useState("");
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });

  // --- NEW STATE FOR MODAL ---
  const [openAddModal, setOpenAddModal] = useState(false);

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const navigate = useNavigate();

  // Fetch supplements
  const fetchSupplements = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/supplements`);
      if (!response.ok) throw new Error("Failed to fetch supplements");
      const data = await response.json();
      setSupplements(data);
      setFilteredSupplements(data);

      // Extract unique categories
      const uniqueCategories = [...new Set(data.map(supp => supp.category))];
      setCategories(uniqueCategories);
      setError(null);
    } catch (error) {
      setError("Failed to fetch supplements. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Fetch low stock
  const fetchLowStockSupplements = async () => {
    try {
      const response = await fetch(`${API_URL}/admin/low-stock`);
      if (!response.ok) throw new Error("Failed to fetch low stock supplements");
      const data = await response.json();
      setLowStockSupplements(data);
    } catch (error) {
      // ignore for now
    }
  };

  useEffect(() => {
    fetchSupplements();
    fetchLowStockSupplements();
  }, []);

  // Filter logic
  const handleSearch = (e) => {
    const term = e.target.value.toLowerCase();
    setSearchTerm(term);
    filterSupplements(term, selectedCategory);
  };

  const handleCategoryChange = (e) => {
    const category = e.target.value;
    setSelectedCategory(category);
    filterSupplements(searchTerm, category);
  };

  const filterSupplements = (term, category) => {
    let filtered = supplements;
    if (term !== "") {
      filtered = filtered.filter(supp =>
        supp.name.toLowerCase().includes(term) ||
        supp.brand?.toLowerCase().includes(term)
      );
    }
    if (category !== "all") {
      filtered = filtered.filter(supp => supp.category === category);
    }
    setFilteredSupplements(filtered);
  };

  // Edit/Delete/Stock logic
  const handleEditSupplement = (supp) => {
    navigate(`/edit-supplement/${supp._id}`);
  };

  const handleDeleteSupplement = async (id) => {
    try {
      const response = await fetch(`${API_URL}/supplements/${id}`, { method: "DELETE" });
      if (!response.ok) throw new Error("Failed to delete supplement");
      fetchSupplements();
      setSnackbar({ open: true, message: "Supplement deleted.", severity: "success" });
    } catch (error) {
      setSnackbar({ open: true, message: "Delete failed.", severity: "error" });
    }
  };

  const handleStockAdjustment = async (id, adjustment) => {
    try {
      setLoading(true);
      setError(null);
      const currentSupplement = supplements.find(supp => supp._id === id);
      if (!currentSupplement) throw new Error("Supplement not found");
      const newStock = currentSupplement.stock + adjustment;
      if (newStock < 0) {
        setSnackbar({ open: true, message: "Stock cannot be negative", severity: "error" });
        setLoading(false);
        return;
      }
      const response = await axios.patch(
        `${API_URL}/admin/update-stock/${id}`,
        { quantity: adjustment },
        {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
          validateStatus: status => status >= 200 && status < 500
        }
      );
      if (response.status >= 400) throw new Error(response.data.message || 'Failed to update stock');
      if (response.data) {
        setSupplements(prevSupplements =>
          prevSupplements.map(supplement =>
            supplement._id === id
              ? { ...supplement, stock: response.data.supplement.stock }
              : supplement
          )
        );
        setFilteredSupplements(prevSupplements =>
          prevSupplements.map(supplement =>
            supplement._id === id
              ? { ...supplement, stock: response.data.supplement.stock }
              : supplement
          )
        );
        setSuccess(`Stock updated for ${response.data.supplement.name}`);
        if (response.data.isLowStock) {
          setSnackbar({
            open: true,
            message: `Low stock alert: ${response.data.supplement.name} has only ${response.data.supplement.stock} items remaining`,
            severity: "warning"
          });
        }
      }
      fetchLowStockSupplements();
    } catch (error) {
      setSnackbar({ open: true, message: error.message || "An unexpected error occurred", severity: "error" });
    } finally {
      setLoading(false);
    }
  };

  // Snackbar auto-close
  useEffect(() => {
    if (snackbar.open) {
      const timer = setTimeout(() => setSnackbar({ ...snackbar, open: false }), 4000);
      return () => clearTimeout(timer);
    }
  }, [snackbar]);

  // Handle after supplement added
  const handleSupplementAdded = () => {
    setOpenAddModal(false);
    fetchSupplements();
    fetchLowStockSupplements();
    setSnackbar({ open: true, message: "Supplement added successfully!", severity: "success" });
  };

  // Layout
  return (
    <Box
      sx={{
        minHeight: "100vh",
        minWidth: "100vw",
        backgroundImage: `url(${BG})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        display: "flex",
        flexDirection: "row",
        overflow: "hidden",
      }}
    >
      {/* Sidebar */}
      <SideBar />

      {/* Main Content */}
      <Box
        sx={{
          flex: 1,
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          bgcolor: "rgba(255,255,255,0.80)",
          borderRadius: { xs: 0, sm: 5 },
          boxShadow: 10,
          m: { xs: 0, sm: 4 },
          p: { xs: 1, sm: 4 },
          overflowX: "auto",
        }}
      >
        {/* NavBar */}
        <NavBar />

        {/* Header and Notifications */}
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", md: "row" },
            alignItems: { xs: "flex-start", md: "center" },
            justifyContent: "space-between",
            mb: 3,
            mt: 2,
          }}
        >
          <Box>
            <Typography variant="h4" fontWeight="bold" gutterBottom>
              Admin Dashboard
            </Typography>
            <Typography variant="subtitle1" color="text.secondary">
              {new Date().toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </Typography>
          </Box>
          <Stack direction="row" spacing={2} alignItems="center">
            <IconButton color="primary" onClick={() => setShowNotifications(!showNotifications)}>
              <Badge badgeContent={lowStockSupplements.length} color="error">
                <NotificationsIcon fontSize="large" />
              </Badge>
            </IconButton>
            {showNotifications && (
              <Paper
                elevation={6}
                sx={{
                  position: "absolute",
                  top: 80,
                  right: 40,
                  minWidth: 320,
                  zIndex: 2000,
                  p: 2,
                  bgcolor: "#fff",
                  borderRadius: 3,
                  boxShadow: 8,
                }}
              >
                <Typography variant="h6" fontWeight="bold" mb={1}>
                  Notifications
                </Typography>
                {lowStockSupplements.length === 0 ? (
                  <Typography color="text.secondary">All items are well stocked.</Typography>
                ) : (
                  lowStockSupplements.map(supp => (
                    <Alert key={supp._id} severity="warning" sx={{ mb: 1 }}>
                      <strong>{supp.name}</strong> has only <b>{supp.stock}</b> items remaining.
                    </Alert>
                  ))
                )}
              </Paper>
            )}
          </Stack>
        </Box>

        {/* Snackbar for alerts */}
        <Snackbar
          open={snackbar.open}
          anchorOrigin={{ vertical: "top", horizontal: "center" }}
        >
          <Alert severity={snackbar.severity} sx={{ width: '100%' }}>
            {snackbar.message}
          </Alert>
        </Snackbar>

        {/* Stats Cards */}
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            gap: 3,
            mb: 3,
          }}
        >
          <Card sx={{ flex: 1, bgcolor: "#e3f2fd", borderRadius: 3, boxShadow: 4 }}>
            <CardContent>
              <Typography variant="subtitle1" color="text.secondary">Total Supplements</Typography>
              <Typography variant="h5" fontWeight="bold">{supplements.length}</Typography>
            </CardContent>
          </Card>
          <Card sx={{ flex: 1, bgcolor: "#fffde7", borderRadius: 3, boxShadow: 4 }}>
            <CardContent>
              <Typography variant="subtitle1" color="text.secondary">Showing</Typography>
              <Typography variant="h5" fontWeight="bold">{filteredSupplements.length} items</Typography>
            </CardContent>
          </Card>
          <Card sx={{
            flex: 1,
            bgcolor: lowStockSupplements.length > 0 ? "#ffebee" : "#e8f5e9",
            borderRadius: 3,
            boxShadow: 4
          }}>
            <CardContent>
              <Typography variant="subtitle1" color="text.secondary">Low Stock Items</Typography>
              <Typography variant="h5" fontWeight="bold" color={lowStockSupplements.length > 0 ? "error" : "success.main"}>
                {lowStockSupplements.length}
              </Typography>
            </CardContent>
          </Card>
        </Box>

        {/* Controls */}
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            gap: 2,
            mb: 3,
            alignItems: { xs: "stretch", sm: "center" },
          }}
        >
          <Paper
            component="form"
            sx={{
              p: "2px 8px",
              display: "flex",
              alignItems: "center",
              width: { xs: "100%", sm: 350 },
              borderRadius: 2,
              boxShadow: 2,
              bgcolor: "#f8fafc",
            }}
            onSubmit={e => e.preventDefault()}
          >
            <InputBase
              sx={{ ml: 1, flex: 1, fontSize: 16 }}
              placeholder="Search supplements..."
              value={searchTerm}
              onChange={handleSearch}
              inputProps={{ 'aria-label': 'search supplements' }}
            />
          </Paper>
          <Select
            value={selectedCategory}
            onChange={handleCategoryChange}
            displayEmpty
            sx={{
              minWidth: 160,
              bgcolor: "#f8fafc",
              borderRadius: 2,
              boxShadow: 2,
              fontSize: 16,
              height: 42,
            }}
          >
            <MenuItem value="all">All Categories</MenuItem>
            {categories.map(category => (
              <MenuItem key={category} value={category}>{category}</MenuItem>
            ))}
          </Select>
          <Button
            variant="contained"
            color="primary"
            sx={{
              fontWeight: "bold",
              borderRadius: 2,
              boxShadow: "0 2px 8px 0 rgba(34,69,98,0.09)",
              height: 42,
              ml: { sm: "auto" }
            }}
            // onClick={() => navigate("/add-supplement")}
            onClick={() => setOpenAddModal(true)} // <-- OPEN MODAL INSTEAD
          >
            + Add New Supplement
          </Button>
        </Box>

        {/* Inventory Table */}
        <Box sx={{ mt: 2 }}>
          <Typography variant="h5" fontWeight="bold" mb={2}>
            Inventory
          </Typography>
          {loading ? (
            <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
              <CircularProgress />
            </Box>
          ) : filteredSupplements.length === 0 ? (
            <Typography color="text.secondary" sx={{ mt: 3 }}>
              {searchTerm || selectedCategory !== "all"
                ? "No matching supplements found"
                : "No supplements available"}
            </Typography>
          ) : (
            <TableContainer
              component={Paper}
              elevation={0}
              sx={{
                borderRadius: 4,
                boxShadow: 5,
                background: "rgba(245,248,255,0.90)",
                mb: 2,
                maxHeight: 520,
              }}
            >
              <Table stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: "bold", fontSize: 17, bgcolor: "#224562", color: "#fff" }}>Name</TableCell>
                    <TableCell sx={{ fontWeight: "bold", fontSize: 17, bgcolor: "#224562", color: "#fff" }}>Brand</TableCell>
                    <TableCell sx={{ fontWeight: "bold", fontSize: 17, bgcolor: "#224562", color: "#fff" }}>Price</TableCell>
                    <TableCell sx={{ fontWeight: "bold", fontSize: 17, bgcolor: "#224562", color: "#fff" }}>Stock</TableCell>
                    <TableCell sx={{ fontWeight: "bold", fontSize: 17, bgcolor: "#224562", color: "#fff" }}>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredSupplements.map(supp => (
                    <TableRow key={supp._id} hover sx={{
                      bgcolor: supp.stock <= 10 ? "#fff3e0" : "inherit"
                    }}>
                      <TableCell>{supp.name}</TableCell>
                      <TableCell>{supp.brand || 'Generic'}</TableCell>
                      <TableCell>Rs. {supp.price}</TableCell>
                      <TableCell>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                          <IconButton
                            size="small"
                            color="primary"
                            onClick={() => handleStockAdjustment(supp._id, -1)}
                          >
                            <RemoveIcon />
                          </IconButton>
                          <Typography variant="body1" sx={{ mx: 1 }}>{supp.stock}</Typography>
                          <IconButton
                            size="small"
                            color="primary"
                            onClick={() => handleStockAdjustment(supp._id, 1)}
                          >
                            <AddIcon />
                          </IconButton>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Stack direction="row" spacing={1}>
                          <IconButton
                            color="primary"
                            onClick={() => handleEditSupplement(supp)}
                          >
                            <EditIcon />
                          </IconButton>
                          <IconButton
                            color="error"
                            onClick={() => handleDeleteSupplement(supp._id)}
                          >
                            <DeleteIcon />
                          </IconButton>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Box>
      </Box>
      {/* --- SUPPLEMENT MODAL --- */}
      <SupplementModal
        open={openAddModal}
        onClose={() => setOpenAddModal(false)}
        onAdded={handleSupplementAdded}
      />
    </Box>
  );
};

export default AdminDashboard;
