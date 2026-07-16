import React, { useEffect, useState } from 'react';
import { Grid, Card, CardContent, Typography, Box, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, LinearProgress, Chip, Button, Alert, useTheme, Avatar } from '@mui/material';
import { TrendingUp, TrendingDown, AccountBalanceWallet, Warning, Add, FileDownload } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, LineChart, Line, AreaChart, Area } from 'recharts';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import Loader from '../components/Loader';

const Dashboard = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);

  const fetchDashboardData = async () => {
    try {
      const summary = await api.dashboard.getSummary();
      setData(summary);
    } catch (err) {
      showToast(err.message || 'Failed to fetch dashboard metrics.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) {
    return <Loader skeleton type="charts" />;
  }

  if (!data) {
    return (
      <Box sx={{ p: 3, textAlign: 'center' }}>
        <Typography color="error">Could not load dashboard data.</Typography>
        <Button onClick={fetchDashboardData} variant="contained" sx={{ mt: 2 }}>Retry</Button>
      </Box>
    );
  }

  const { totals, current_month, comparison, highest_metrics, category_breakdown, recent_transactions, budget_summary, savings_trend } = data;

  // Format currency helpers
  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);
  };

  // Recharts color palettes
  const PIE_COLORS = ['#7C3AED', '#06B6D4', '#10B981', '#F59E0B', '#EF4444', '#EC4899', '#3B82F6', '#8B5CF6'];

  // Budgets alerts
  const budgetAlerts = budget_summary.filter(b => b.status === 'Warning' || b.status === 'Exceeded');

  return (
    <Box sx={{ py: 1 }}>
      {/* Welcome & Title */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, letterSpacing: '-0.02em' }}>
            Dashboard Overview
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Financial state for {current_month.month_name}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1.5 }}>
          <Button
            variant="contained"
            color="primary"
            startIcon={<Add />}
            onClick={() => navigate('/transactions')}
          >
            Add Transaction
          </Button>
          <Button
            variant="outlined"
            color="secondary"
            startIcon={<FileDownload />}
            onClick={() => navigate('/reports')}
          >
            Export Report
          </Button>
        </Box>
      </Box>

      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Box>
                <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>
                  Monthly Income
                </Typography>
                <Typography variant="h5" sx={{ mt: 1, fontWeight: 700, color: 'success.main' }}>
                  {formatCurrency(current_month.income)}
                </Typography>
              </Box>
              <Avatar sx={{ bgcolor: 'rgba(16, 185, 129, 0.1)', color: 'success.main', width: 48, height: 48 }}>
                <TrendingUp />
              </Avatar>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Box>
                <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>
                  Monthly Expense
                </Typography>
                <Typography variant="h5" sx={{ mt: 1, fontWeight: 700, color: 'error.main' }}>
                  {formatCurrency(current_month.expense)}
                </Typography>
              </Box>
              <Avatar sx={{ bgcolor: 'rgba(239, 68, 68, 0.1)', color: 'error.main', width: 48, height: 48 }}>
                <TrendingDown />
              </Avatar>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Box>
                <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>
                  Monthly Savings
                </Typography>
                <Typography variant="h5" sx={{ mt: 1, fontWeight: 700, color: current_month.savings >= 0 ? 'secondary.main' : 'error.main' }}>
                  {formatCurrency(current_month.savings)}
                </Typography>
              </Box>
              <Avatar sx={{ bgcolor: 'rgba(6, 182, 210, 0.1)', color: 'secondary.main', width: 48, height: 48 }}>
                <AccountBalanceWallet />
              </Avatar>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Box>
                <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>
                  Budget Alerts
                </Typography>
                <Typography variant="h5" sx={{ mt: 1, fontWeight: 700, color: budgetAlerts.length > 0 ? 'warning.main' : 'success.main' }}>
                  {budgetAlerts.length} Active
                </Typography>
              </Box>
              <Avatar sx={{ bgcolor: budgetAlerts.length > 0 ? 'rgba(245, 158, 11, 0.1)' : 'rgba(16, 185, 129, 0.1)', color: budgetAlerts.length > 0 ? 'warning.main' : 'success.main', width: 48, height: 48 }}>
                <Warning />
              </Avatar>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Alerts box */}
      {budgetAlerts.length > 0 && (
        <Box sx={{ mb: 4 }}>
          {budgetAlerts.map((b) => (
            <Alert
              key={b.id}
              severity={b.status === 'Exceeded' ? 'error' : 'warning'}
              sx={{ mb: 1.5, borderRadius: 2 }}
            >
              You have {b.status === 'Exceeded' ? 'exceeded' : 'approached'} your <b>{b.category}</b> budget limits: Spent <b>{formatCurrency(b.spent)}</b> of {formatCurrency(b.monthly_limit)} ({b.percentage}% utilized).
            </Alert>
          ))}
        </Box>
      )}

      {/* Grid containing Charts */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {/* Income vs Expenses Bar Chart */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, height: 350 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>Income vs Expense Comparison</Typography>
            <ResponsiveContainer width="100%" height="90%">
              <BarChart
                data={[
                  { name: 'Prev Month', Income: comparison.previous_month.income, Expense: comparison.previous_month.expense },
                  { name: 'Current Month', Income: comparison.current_month.income, Expense: comparison.current_month.expense }
                ]}
                margin={{ top: 10, right: 10, left: 0, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="name" stroke="#9CA3AF" />
                <YAxis stroke="#9CA3AF" />
                <Tooltip contentStyle={{ backgroundColor: '#111827', border: '1px solid rgba(255,255,255,0.08)' }} />
                <Legend />
                <Bar dataKey="Income" fill="#10B981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Expense" fill="#EF4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* Expense Category Breakdown Pie Chart */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, height: 350 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>Monthly Expense Distribution</Typography>
            <ResponsiveContainer width="100%" height="90%">
              {category_breakdown.expenses.length > 0 ? (
                <PieChart>
                  <Pie
                    data={category_breakdown.expenses}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={3}
                    dataKey="amount"
                    nameKey="category"
                  >
                    {category_breakdown.expenses.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatCurrency(value)} contentStyle={{ backgroundColor: '#111827', border: '1px solid rgba(255,255,255,0.08)' }} />
                  <Legend layout="vertical" align="right" verticalAlign="middle" iconType="circle" />
                </PieChart>
              ) : (
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                  <Typography color="text.secondary">No expense transactions recorded this month.</Typography>
                </Box>
              )}
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* Savings Trend Area Chart */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, height: 350 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>Savings & Income History</Typography>
            <ResponsiveContainer width="100%" height="90%">
              <AreaChart data={savings_trend} margin={{ top: 10, right: 10, left: 0, bottom: 5 }}>
                <defs>
                  <linearGradient id="colorSavings" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#06B6D4" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="month" stroke="#9CA3AF" />
                <YAxis stroke="#9CA3AF" />
                <Tooltip contentStyle={{ backgroundColor: '#111827', border: '1px solid rgba(255,255,255,0.08)' }} />
                <Legend />
                <Area type="monotone" dataKey="savings" stroke="#06B6D4" fillOpacity={1} fill="url(#colorSavings)" />
                <Line type="monotone" dataKey="income" stroke="#10B981" dot={false} strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        {/* Monthly Expense Trend Line Chart */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, height: 350 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>Expense Trend Line</Typography>
            <ResponsiveContainer width="100%" height="90%">
              <LineChart data={savings_trend} margin={{ top: 10, right: 10, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="month" stroke="#9CA3AF" />
                <YAxis stroke="#9CA3AF" />
                <Tooltip contentStyle={{ backgroundColor: '#111827', border: '1px solid rgba(255,255,255,0.08)' }} />
                <Legend />
                <Line type="monotone" dataKey="expense" stroke="#EF4444" strokeWidth={3} activeDot={{ r: 8 }} />
              </LineChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        {/* Recent Transactions list */}
        <Grid item xs={12} md={7}>
          <Paper sx={{ p: 3, height: '100%', minHeight: 400 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2.5 }}>
              <Typography variant="h6">Recent Transactions</Typography>
              <Button onClick={() => navigate('/transactions')} size="small" color="secondary">View All</Button>
            </Box>

            {recent_transactions.length > 0 ? (
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Date</TableCell>
                      <TableCell>Category</TableCell>
                      <TableCell>Type</TableCell>
                      <TableCell align="right">Amount</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {recent_transactions.map((tx) => (
                      <TableRow key={tx.id} hover>
                        <TableCell>{tx.date}</TableCell>
                        <TableCell>{tx.category}</TableCell>
                        <TableCell>
                          <Chip
                            label={tx.transaction_type.toUpperCase()}
                            size="small"
                            color={tx.transaction_type === 'income' ? 'success' : 'error'}
                            variant="outlined"
                          />
                        </TableCell>
                        <TableCell align="right" sx={{ fontWeight: 600, color: tx.transaction_type === 'income' ? 'success.main' : 'error.main' }}>
                          {tx.transaction_type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            ) : (
              <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80%' }}>
                <Typography color="text.secondary">No transactions recorded yet.</Typography>
              </Box>
            )}
          </Paper>
        </Grid>

        {/* Budgets Tracker Card */}
        <Grid item xs={12} md={5}>
          <Paper sx={{ p: 3, height: '100%', minHeight: 400 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2.5 }}>
              <Typography variant="h6">Active Budgets</Typography>
              <Button onClick={() => navigate('/budgets')} size="small" color="secondary">Manage Budgets</Button>
            </Box>

            {budget_summary.length > 0 ? (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3.5 }}>
                {budget_summary.map((b) => {
                  let progressColor = 'success';
                  if (b.status === 'Warning') progressColor = 'warning';
                  if (b.status === 'Exceeded') progressColor = 'error';
                  
                  return (
                    <Box key={b.id}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1, alignItems: 'center' }}>
                        <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>{b.category}</Typography>
                        <Chip label={b.status} size="small" color={progressColor} />
                      </Box>
                      <LinearProgress
                        variant="determinate"
                        value={Math.min(b.percentage, 100)}
                        color={progressColor}
                        sx={{ height: 8, borderRadius: 4, mb: 1 }}
                      />
                      <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Typography variant="caption" color="text.secondary">
                          Spent: {formatCurrency(b.spent)} of {formatCurrency(b.monthly_limit)}
                        </Typography>
                        <Typography variant="caption" sx={{ fontWeight: 600 }}>
                          {b.percentage}%
                        </Typography>
                      </Box>
                    </Box>
                  );
                })}
              </Box>
            ) : (
              <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80%' }}>
                <Typography color="text.secondary">No budgets set for this month.</Typography>
              </Box>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;
