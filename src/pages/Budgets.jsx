import React, { useEffect, useState } from 'react';
import { Box, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Button, Typography, TextField, MenuItem, IconButton, Dialog, DialogTitle, DialogContent, DialogActions, Grid, LinearProgress, Chip, InputAdornment, DialogContentText } from '@mui/material';
import { Edit, Delete, Add, TrendingDown, Refresh } from '@mui/icons-material';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import Loader from '../components/Loader';
import { EXPENSE_CATEGORIES } from './Transactions';

const MONTHS = [
  { val: 1, name: 'January' }, { val: 2, name: 'February' }, { val: 3, name: 'March' },
  { val: 4, name: 'April' }, { val: 5, name: 'May' }, { val: 6, name: 'June' },
  { val: 7, name: 'July' }, { val: 8, name: 'August' }, { val: 9, name: 'September' },
  { val: 10, name: 'October' }, { val: 11, name: 'November' }, { val: 12, name: 'December' },
];

const Budgets = () => {
  const { showToast } = useToast();
  const today = new Date();

  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);

  // Month & Year Filter
  const [filterMonth, setFilterMonth] = useState(today.getMonth() + 1);
  const [filterYear, setFilterYear] = useState(today.getFullYear());

  // Modal states
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedBudget, setSelectedBudget] = useState(null);

  // Form states
  const [formData, setFormData] = useState({
    category: '',
    monthly_limit: '',
    month: today.getMonth() + 1,
    year: today.getFullYear(),
  });
  const [formErrors, setFormErrors] = useState({});

  const fetchBudgets = async () => {
    setLoading(true);
    try {
      const params = {
        month: filterMonth,
        year: filterYear,
      };
      const res = await api.budgets.list(params);
      setBudgets(res || []);
    } catch (err) {
      showToast(err.message || 'Failed to retrieve budgets.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBudgets();
  }, [filterMonth, filterYear]);

  // Open Add/Edit Dialog
  const handleOpenDialog = (bd = null) => {
    if (bd) {
      setSelectedBudget(bd);
      setFormData({
        category: bd.category,
        monthly_limit: String(bd.monthly_limit),
        month: bd.month,
        year: bd.year,
      });
    } else {
      setSelectedBudget(null);
      setFormData({
        category: '',
        monthly_limit: '',
        month: filterMonth,
        year: filterYear,
      });
    }
    setFormErrors({});
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
  };

  const handleFormChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.category) {
      errors.category = 'Category is required.';
    }
    if (!formData.monthly_limit || parseFloat(formData.monthly_limit) <= 0) {
      errors.monthly_limit = 'Limit must be greater than zero.';
    }
    if (!formData.month) {
      errors.month = 'Month is required.';
    }
    if (!formData.year) {
      errors.year = 'Year is required.';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSaveBudget = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      const payload = {
        ...formData,
        monthly_limit: parseFloat(formData.monthly_limit),
        month: parseInt(formData.month, 10),
        year: parseInt(formData.year, 10),
      };

      if (selectedBudget) {
        await api.budgets.update(selectedBudget.id, payload);
        showToast('Budget updated successfully!', 'success');
      } else {
        await api.budgets.create(payload);
        showToast('Budget created successfully!', 'success');
      }
      handleCloseDialog();
      fetchBudgets();
    } catch (err) {
      if (err.details) {
        setFormErrors(err.details);
      }
      showToast(err.message || 'Error occurred while saving.', 'error');
    }
  };

  // Delete
  const handleOpenDelete = (bd) => {
    setSelectedBudget(bd);
    setDeleteOpen(true);
  };

  const handleCloseDelete = () => {
    setDeleteOpen(false);
  };

  const handleDeleteConfirm = async () => {
    try {
      await api.budgets.delete(selectedBudget.id);
      showToast('Budget deleted successfully.', 'success');
      handleCloseDelete();
      fetchBudgets();
    } catch (err) {
      showToast(err.message || 'Failed to delete budget.', 'error');
    }
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Warning': return 'warning';
      case 'Exceeded': return 'error';
      default: return 'success';
    }
  };

  return (
    <Box sx={{ py: 1 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Typography variant="h4" sx={{ fontWeight: 800 }}>
          Budgets Planner
        </Typography>
        <Button variant="contained" color="primary" startIcon={<Add />} onClick={() => handleOpenDialog()}>
          Create Budget
        </Button>
      </Box>

      {/* Date Filter Toolbar */}
      <Paper sx={{ p: 2.5, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={4}>
            <TextField
              select
              label="Selected Month"
              value={filterMonth}
              onChange={(e) => setFilterMonth(e.target.value)}
            >
              {MONTHS.map((m) => (
                <MenuItem key={m.val} value={m.val}>{m.name}</MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField
              select
              label="Selected Year"
              value={filterYear}
              onChange={(e) => setFilterYear(e.target.value)}
            >
              {[2024, 2025, 2026, 2027, 2028, 2029, 2030].map((y) => (
                <MenuItem key={y} value={y}>{y}</MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Button
              onClick={fetchBudgets}
              variant="outlined"
              color="secondary"
              startIcon={<Refresh />}
              sx={{ height: 56 }}
              fullWidth
            >
              Reload Budgets
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {/* Budgets List */}
      {loading ? (
        <Loader skeleton type="table" />
      ) : (
        <Paper>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Category</TableCell>
                  <TableCell>Monthly Limit</TableCell>
                  <TableCell>Spent Amount</TableCell>
                  <TableCell>Remaining</TableCell>
                  <TableCell sx={{ width: '25%' }}>Progress & Status</TableCell>
                  <TableCell align="center">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {budgets.length > 0 ? (
                  budgets.map((bd) => (
                    <TableRow key={bd.id} hover>
                      <TableCell sx={{ fontWeight: 600 }}>{bd.category}</TableCell>
                      <TableCell>{formatCurrency(bd.monthly_limit)}</TableCell>
                      <TableCell>{formatCurrency(bd.spent)}</TableCell>
                      <TableCell sx={{ color: bd.remaining >= 0 ? 'success.main' : 'error.main', fontWeight: 500 }}>
                        {formatCurrency(bd.remaining)}
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Typography variant="caption" sx={{ fontWeight: 600 }}>{bd.percentage}%</Typography>
                            <Chip label={bd.status} size="small" color={getStatusColor(bd.status)} sx={{ height: 20, fontSize: '0.65rem', fontWeight: 700 }} />
                          </Box>
                          <LinearProgress
                            variant="determinate"
                            value={Math.min(bd.percentage, 100)}
                            color={getStatusColor(bd.status)}
                            sx={{ height: 6, borderRadius: 3 }}
                          />
                        </Box>
                      </TableCell>
                      <TableCell align="center">
                        <IconButton onClick={() => handleOpenDialog(bd)} color="primary" size="small" sx={{ mr: 1 }}>
                          <Edit fontSize="small" />
                        </IconButton>
                        <IconButton onClick={() => handleOpenDelete(bd)} color="error" size="small">
                          <Delete fontSize="small" />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                      <Box sx={{ opacity: 0.5, mb: 1 }}>
                        <TrendingDown fontSize="large" />
                      </Box>
                      <Typography color="text.secondary">No budgets defined for the selected period.</Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      )}

      {/* Add / Edit Dialog */}
      <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>
          {selectedBudget ? 'Modify Budget' : 'Configure New Budget'}
        </DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2.5}>
            <Grid item xs={12}>
              <TextField
                select
                name="category"
                label="Expense Category"
                value={formData.category}
                onChange={handleFormChange}
                error={Boolean(formErrors.category)}
                helperText={formErrors.category}
                disabled={Boolean(selectedBudget)}
                required
              >
                <MenuItem value="" disabled>Select Expense Category</MenuItem>
                {EXPENSE_CATEGORIES.map((cat) => (
                  <MenuItem key={cat} value={cat}>{cat}</MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12}>
              <TextField
                name="monthly_limit"
                label="Monthly Spending Limit"
                type="number"
                value={formData.monthly_limit}
                onChange={handleFormChange}
                error={Boolean(formErrors.monthly_limit)}
                helperText={formErrors.monthly_limit}
                required
                InputProps={{
                  startAdornment: <InputAdornment position="start">$</InputAdornment>,
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                select
                name="month"
                label="Budget Month"
                value={formData.month}
                onChange={handleFormChange}
                error={Boolean(formErrors.month)}
                helperText={formErrors.month}
                disabled={Boolean(selectedBudget)}
                required
              >
                {MONTHS.map((m) => (
                  <MenuItem key={m.val} value={m.val}>{m.name}</MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                select
                name="year"
                label="Budget Year"
                value={formData.year}
                onChange={handleFormChange}
                error={Boolean(formErrors.year)}
                helperText={formErrors.year}
                disabled={Boolean(selectedBudget)}
                required
              >
                {[2024, 2025, 2026, 2027, 2028, 2029, 2030].map((y) => (
                  <MenuItem key={y} value={y}>{y}</MenuItem>
                ))}
              </TextField>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 2.5 }}>
          <Button onClick={handleCloseDialog} color="secondary">Cancel</Button>
          <Button onClick={handleSaveBudget} variant="contained" color="primary">Save</Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteOpen} onClose={handleCloseDelete}>
        <DialogTitle sx={{ fontWeight: 700 }}>Confirm Deletion</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to permanently delete this category budget definition?
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={handleCloseDelete} color="secondary">Cancel</Button>
          <Button onClick={handleDeleteConfirm} variant="contained" color="error">Delete</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Budgets;
