import React, { useEffect, useState } from 'react';
import { Box, Paper, Grid, Typography, Button, TextField, MenuItem, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Chip, Card, CardContent, Divider } from '@mui/material';
import { PictureAsPdf, GridOn, ListAlt, Refresh, FileDownload } from '@mui/icons-material';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import Loader from '../components/Loader';

const MONTHS = [
  { val: '', name: 'Entire Year (Annual)' },
  { val: 1, name: 'January' }, { val: 2, name: 'February' }, { val: 3, name: 'March' },
  { val: 4, name: 'April' }, { val: 5, name: 'May' }, { val: 6, name: 'June' },
  { val: 7, name: 'July' }, { val: 8, name: 'August' }, { val: 9, name: 'September' },
  { val: 10, name: 'October' }, { val: 11, name: 'November' }, { val: 12, name: 'December' },
];

const Reports = () => {
  const { showToast } = useToast();
  const today = new Date();

  // Filter params
  const [month, setMonth] = useState(today.getMonth() + 1);
  const [year, setYear] = useState(today.getFullYear());

  const [loading, setLoading] = useState(true);
  const [reportData, setReportData] = useState(null);
  const [exporting, setExporting] = useState(null); // 'pdf' | 'csv' | 'xlsx' | null

  const fetchReportData = async () => {
    setLoading(true);
    try {
      const params = {
        month: month || undefined,
        year: year,
      };
      const res = await api.reports.getData(params);
      setReportData(res);
    } catch (err) {
      showToast(err.message || 'Failed to retrieve report preview.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReportData();
  }, [month, year]);

  const handleExport = async (format) => {
    setExporting(format);
    try {
      const params = {
        format,
        month: month || undefined,
        year: year,
      };
      
      const response = await api.reports.exportFile(params);
      
      // Handle file download from blob response
      const blob = new Blob([response.data], { type: response.headers['content-type'] });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      
      // Set descriptive filename
      const periodStr = month ? `${MONTHS.find(m => m.val === month).name}_${year}` : `${year}`;
      const ext = format === 'xlsx' ? 'xlsx' : format;
      link.download = `WealthWise_Report_${periodStr}.${ext}`;
      
      document.body.appendChild(link);
      link.click();
      
      // Cleanup
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      showToast(`Exported ${format.toUpperCase()} successfully!`, 'success');
    } catch (err) {
      showToast(err.message || 'Failed to export report.', 'error');
    } finally {
      setExporting(null);
    }
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);
  };

  return (
    <Box sx={{ py: 1 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 800 }}>
          Reports Generator
        </Typography>
      </Box>

      {/* Selectors Bar */}
      <Paper sx={{ p: 2.5, mb: 3 }}>
        <Grid container spacing={2.5} alignItems="center">
          <Grid item xs={12} sm={4}>
            <TextField
              select
              label="Report Period"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
            >
              {MONTHS.map((m) => (
                <MenuItem key={m.val} value={m.val}>{m.name}</MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField
              select
              label="Report Year"
              value={year}
              onChange={(e) => setYear(e.target.value)}
            >
              {[2024, 2025, 2026, 2027, 2028, 2029, 2030].map((y) => (
                <MenuItem key={y} value={y}>{y}</MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Button
              onClick={fetchReportData}
              variant="outlined"
              color="secondary"
              startIcon={<Refresh />}
              sx={{ height: 56 }}
              fullWidth
            >
              Update Preview
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {/* Report Preview */}
      {loading ? (
        <Loader skeleton type="charts" />
      ) : reportData ? (
        <Grid container spacing={3}>
          {/* Left Panel: Preview Summary Metrics */}
          <Grid item xs={12} md={4}>
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="h6" color="text.secondary" gutterBottom>
                  {reportData.title}
                </Typography>
                <Divider sx={{ my: 1.5 }} />
                
                <Box sx={{ my: 2 }}>
                  <Typography variant="body2" color="text.secondary">Total Income</Typography>
                  <Typography variant="h5" sx={{ color: 'success.main', fontWeight: 700 }}>
                    {formatCurrency(reportData.summary.total_income)}
                  </Typography>
                </Box>

                <Box sx={{ my: 2 }}>
                  <Typography variant="body2" color="text.secondary">Total Expenses</Typography>
                  <Typography variant="h5" sx={{ color: 'error.main', fontWeight: 700 }}>
                    {formatCurrency(reportData.summary.total_expense)}
                  </Typography>
                </Box>

                <Box sx={{ mt: 2 }}>
                  <Typography variant="body2" color="text.secondary">Net Savings</Typography>
                  <Typography variant="h5" sx={{ color: reportData.summary.savings >= 0 ? 'secondary.main' : 'error.main', fontWeight: 700 }}>
                    {formatCurrency(reportData.summary.savings)}
                  </Typography>
                </Box>
              </CardContent>
            </Card>

            {/* Export Actions Panel */}
            <Paper sx={{ p: 3, textAlign: 'center' }}>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>
                Download Options
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Button
                  variant="contained"
                  color="error"
                  startIcon={<PictureAsPdf />}
                  onClick={() => handleExport('pdf')}
                  disabled={exporting !== null}
                  sx={{ py: 1.25 }}
                >
                  {exporting === 'pdf' ? 'Generating PDF...' : 'Download PDF Document'}
                </Button>
                
                <Button
                  variant="contained"
                  color="success"
                  startIcon={<GridOn />}
                  onClick={() => handleExport('xlsx')}
                  disabled={exporting !== null}
                  sx={{ py: 1.25 }}
                >
                  {exporting === 'xlsx' ? 'Generating Excel...' : 'Download Excel Sheet'}
                </Button>

                <Button
                  variant="contained"
                  color="secondary"
                  startIcon={<ListAlt />}
                  onClick={() => handleExport('csv')}
                  disabled={exporting !== null}
                  sx={{ py: 1.25 }}
                >
                  {exporting === 'csv' ? 'Generating CSV...' : 'Download CSV Ledger'}
                </Button>
              </Box>
            </Paper>
          </Grid>

          {/* Right Panel: Tabular Breakdown */}
          <Grid item xs={12} md={8}>
            {/* Category Expenses Breakdown */}
            <Paper sx={{ p: 3, mb: 3 }}>
              <Typography variant="h6" sx={{ mb: 2 }}>Expenses Category Breakdown</Typography>
              {reportData.category_breakdown.expenses.length > 0 ? (
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Expense Category</TableCell>
                        <TableCell align="right">Amount</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {reportData.category_breakdown.expenses.map((c) => (
                        <TableRow key={c.category} hover>
                          <TableCell sx={{ fontWeight: 500 }}>{c.category}</TableCell>
                          <TableCell align="right" sx={{ fontWeight: 600, color: 'error.main' }}>
                            {formatCurrency(c.amount)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              ) : (
                <Typography color="text.secondary">No expense transactions recorded during this period.</Typography>
              )}
            </Paper>

            {/* Budgets Tracker Summary */}
            {reportData.budgets && reportData.budgets.length > 0 && (
              <Paper sx={{ p: 3 }}>
                <Typography variant="h6" sx={{ mb: 2 }}>Budget Target Tracking</Typography>
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Category</TableCell>
                        <TableCell align="right">Limit</TableCell>
                        <TableCell align="right">Spent</TableCell>
                        <TableCell align="right">Usage %</TableCell>
                        <TableCell align="center">Status</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {reportData.budgets.map((b) => (
                        <TableRow key={b.id} hover>
                          <TableCell sx={{ fontWeight: 500 }}>{b.category}</TableCell>
                          <TableCell align="right">{formatCurrency(b.monthly_limit)}</TableCell>
                          <TableCell align="right">{formatCurrency(b.spent)}</TableCell>
                          <TableCell align="right">{b.percentage}%</TableCell>
                          <TableCell align="center">
                            <Chip
                              label={b.status}
                              size="small"
                              color={b.status === 'Exceeded' ? 'error' : b.status === 'Warning' ? 'warning' : 'success'}
                            />
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Paper>
            )}
          </Grid>
        </Grid>
      ) : (
        <Typography>No data available. Try selecting another date range.</Typography>
      )}
    </Box>
  );
};

export default Reports;
