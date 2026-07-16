import React, { useEffect, useState } from 'react';
import { Box, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TablePagination, Button, Typography, TextField, MenuItem, IconButton, Dialog, DialogTitle, DialogContent, DialogActions, Grid, Chip, InputAdornment, DialogContentText } from '@mui/material';
import { Edit, Delete, Search, FilterList, Add, ArrowUpward, ArrowDownward } from '@mui/icons-material';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import Loader from '../components/Loader';

const INCOME_CATEGORIES = ['Salary', 'Business', 'Freelance', 'Gift', 'Interest', 'Other'];
const EXPENSE_CATEGORIES = ['Food', 'Shopping', 'Travel', 'Bills', 'Entertainment', 'Medical', 'Education', 'Investment', 'Other'];

const Transactions = () => {
  const { showToast } = useToast();

  const [transactions, setTransactions] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);

  // Filter and pagination state
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({
    transaction_type: '',
    category: '',
    start_date: '',
    end_date: '',
  });
  const [ordering, setOrdering] = useState('-date');

  // Modal states
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedTx, setSelectedTx] = useState(null);

  // Form states
  const [formData, setFormData] = useState({
    transaction_type: 'expense',
    category: '',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    description: '',
  });
  const [formErrors, setFormErrors] = useState({});

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const params = {
        page: page + 1,
        page_size: rowsPerPage,
        search: search || undefined,
        ordering: ordering,
        ...Object.fromEntries(Object.entries(filters).filter(([_, v]) => v !== '')),
      };
      
      const res = await api.transactions.list(params);
      setTransactions(res.results || []);
      setTotalCount(res.count || 0);
    } catch (err) {
      showToast(err.message || 'Failed to retrieve transactions.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Debounce search slightly or pull on changes
    const timer = setTimeout(() => {
      fetchTransactions();
    }, 300);
    return () => clearTimeout(timer);
  }, [page, rowsPerPage, filters, ordering, search]);

  const handlePageChange = (event, newPage) => {
    setPage(newPage);
  };

  const handleRowsPerPageChange = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
    setPage(0);
  };

  const handleClearFilters = () => {
    setFilters({ transaction_type: '', category: '', start_date: '', end_date: '' });
    setSearch('');
    setPage(0);
  };

  const handleSort = (field) => {
    const isAsc = ordering === field;
    setOrdering(isAsc ? `-${field}` : field);
  };

  // Open create/edit modal
  const handleOpenDialog = (tx = null) => {
    if (tx) {
      setSelectedTx(tx);
      setFormData({
        transaction_type: tx.transaction_type,
        category: tx.category,
        amount: String(tx.amount),
        date: tx.date,
        description: tx.description || '',
      });
    } else {
      setSelectedTx(null);
      setFormData({
        transaction_type: 'expense',
        category: '',
        amount: '',
        date: new Date().toISOString().split('T')[0],
        description: '',
      });
    }
    setFormErrors({});
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    // Reset category if transaction type shifts
    if (name === 'transaction_type') {
      setFormData({ ...formData, [name]: value, category: '' });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      errors.amount = 'Amount must be greater than zero.';
    }
    if (!formData.category) {
      errors.category = 'Category is required.';
    }
    if (!formData.date) {
      errors.date = 'Date is required.';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSaveTransaction = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      const payload = {
        ...formData,
        amount: parseFloat(formData.amount),
      };
      
      if (selectedTx) {
        await api.transactions.update(selectedTx.id, payload);
        showToast('Transaction updated successfully!', 'success');
      } else {
        await api.transactions.create(payload);
        showToast('Transaction created successfully!', 'success');
      }
      handleCloseDialog();
      fetchTransactions();
    } catch (err) {
      if (err.details) {
        setFormErrors(err.details);
      }
      showToast(err.message || 'Error occurred while saving.', 'error');
    }
  };

  // Delete transaction
  const handleOpenDelete = (tx) => {
    setSelectedTx(tx);
    setDeleteOpen(true);
  };

  const handleCloseDelete = () => {
    setDeleteOpen(false);
  };

  const handleDeleteConfirm = async () => {
    try {
      await api.transactions.delete(selectedTx.id);
      showToast('Transaction deleted successfully.', 'success');
      handleCloseDelete();
      fetchTransactions();
    } catch (err) {
      showToast(err.message || 'Failed to delete transaction.', 'error');
    }
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);
  };

  return (
    <Box sx={{ py: 1 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Typography variant="h4" sx={{ fontWeight: 800 }}>
          Transactions Ledger
        </Typography>
        <Button variant="contained" color="primary" startIcon={<Add />} onClick={() => handleOpenDialog()}>
          Add Transaction
        </Button>
      </Box>

      {/* Filter Toolbar */}
      <Paper sx={{ p: 2.5, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={3}>
            <TextField
              label="Search Description"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <Search />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>
          <Grid item xs={12} sm={2}>
            <TextField
              select
              label="Type"
              name="transaction_type"
              value={filters.transaction_type}
              onChange={handleFilterChange}
            >
              <MenuItem value="">All Types</MenuItem>
              <MenuItem value="income">Income</MenuItem>
              <MenuItem value="expense">Expense</MenuItem>
            </TextField>
          </Grid>
          <Grid item xs={12} sm={2}>
            <TextField
              select
              label="Category"
              name="category"
              value={filters.category}
              onChange={handleFilterChange}
            >
              <MenuItem value="">All Categories</MenuItem>
              {(filters.transaction_type === 'income' ? INCOME_CATEGORIES :
                filters.transaction_type === 'expense' ? EXPENSE_CATEGORIES :
                [...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES]
              ).map((cat) => (
                <MenuItem key={cat} value={cat}>{cat}</MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={12} sm={2}>
            <TextField
              label="Start Date"
              type="date"
              name="start_date"
              value={filters.start_date}
              onChange={handleFilterChange}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>
          <Grid item xs={12} sm={2}>
            <TextField
              label="End Date"
              type="date"
              name="end_date"
              value={filters.end_date}
              onChange={handleFilterChange}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>
          <Grid item xs={12} sm={1}>
            <Button
              onClick={handleClearFilters}
              variant="outlined"
              color="secondary"
              fullWidth
              sx={{ height: 56 }}
            >
              Reset
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {/* Main Ledger Table */}
      {loading ? (
        <Loader skeleton type="table" />
      ) : (
        <Paper sx={{ mb: 2 }}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell onClick={() => handleSort('date')} sx={{ cursor: 'pointer' }}>
                    Date {ordering.includes('date') && (ordering.startsWith('-') ? <ArrowDownward fontSize="small" /> : <ArrowUpward fontSize="small" />)}
                  </TableCell>
                  <TableCell>Category</TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell onClick={() => handleSort('amount')} sx={{ cursor: 'pointer' }}>
                    Amount {ordering.includes('amount') && (ordering.startsWith('-') ? <ArrowDownward fontSize="small" /> : <ArrowUpward fontSize="small" />)}
                  </TableCell>
                  <TableCell>Description</TableCell>
                  <TableCell align="center">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {transactions.length > 0 ? (
                  transactions.map((tx) => (
                    <TableRow key={tx.id} hover>
                      <TableCell>{tx.date}</TableCell>
                      <TableCell>{tx.category}</TableCell>
                      <TableCell>
                        <Chip
                          label={tx.transaction_type.toUpperCase()}
                          color={tx.transaction_type === 'income' ? 'success' : 'error'}
                          variant="outlined"
                          size="small"
                        />
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600, color: tx.transaction_type === 'income' ? 'success.main' : 'error.main' }}>
                        {tx.transaction_type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                      </TableCell>
                      <TableCell>{tx.description || '-'}</TableCell>
                      <TableCell align="center">
                        <IconButton onClick={() => handleOpenDialog(tx)} color="primary" size="small" sx={{ mr: 1 }}>
                          <Edit fontSize="small" />
                        </IconButton>
                        <IconButton onClick={() => handleOpenDelete(tx)} color="error" size="small">
                          <Delete fontSize="small" />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                      <Typography color="text.secondary">No transactions match your current filters.</Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination
            rowsPerPageOptions={[5, 10, 25, 50]}
            component="div"
            count={totalCount}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handlePageChange}
            onRowsPerPageChange={handleRowsPerPageChange}
          />
        </Paper>
      )}

      {/* Add / Edit Dialog */}
      <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>
          {selectedTx ? 'Modify Transaction' : 'Record New Transaction'}
        </DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2.5}>
            <Grid item xs={12} sm={6}>
              <TextField
                select
                name="transaction_type"
                label="Transaction Type"
                value={formData.transaction_type}
                onChange={handleFormChange}
              >
                <MenuItem value="income">Income</MenuItem>
                <MenuItem value="expense">Expense</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                select
                name="category"
                label="Category"
                value={formData.category}
                onChange={handleFormChange}
                error={Boolean(formErrors.category)}
                helperText={formErrors.category}
                required
              >
                <MenuItem value="" disabled>Select Category</MenuItem>
                {(formData.transaction_type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES).map((cat) => (
                  <MenuItem key={cat} value={cat}>{cat}</MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                name="amount"
                label="Amount"
                type="number"
                value={formData.amount}
                onChange={handleFormChange}
                error={Boolean(formErrors.amount)}
                helperText={formErrors.amount}
                required
                InputProps={{
                  startAdornment: <InputAdornment position="start">$</InputAdornment>,
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                name="date"
                label="Date"
                type="date"
                value={formData.date}
                onChange={handleFormChange}
                error={Boolean(formErrors.date)}
                helperText={formErrors.date}
                required
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                name="description"
                label="Description"
                multiline
                rows={3}
                value={formData.description}
                onChange={handleFormChange}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 2.5 }}>
          <Button onClick={handleCloseDialog} color="secondary">Cancel</Button>
          <Button onClick={handleSaveTransaction} variant="contained" color="primary">Save</Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteOpen} onClose={handleCloseDelete}>
        <DialogTitle sx={{ fontWeight: 700 }}>Confirm Deletion</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to permanently delete this transaction? This action is irreversible.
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

export default Transactions;
export { INCOME_CATEGORIES, EXPENSE_CATEGORIES };
