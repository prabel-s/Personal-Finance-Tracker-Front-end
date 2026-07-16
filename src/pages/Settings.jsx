import React, { useState } from 'react';
import { Box, Paper, TextField, Button, Typography, Grid, CircularProgress, Alert } from '@mui/material';
import api from '../services/api';
import { useToast } from '../context/ToastContext';

const Settings = () => {
  const { showToast } = useToast();

  const [formData, setFormData] = useState({
    old_password: '',
    new_password: '',
    new_password_confirm: '',
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const validate = () => {
    if (!formData.old_password) {
      setError('Old password is required.');
      return false;
    }
    if (!formData.new_password) {
      setError('New password is required.');
      return false;
    }
    if (formData.new_password.length < 8) {
      setError('New password must be at least 8 characters long.');
      return false;
    }
    if (formData.new_password !== formData.new_password_confirm) {
      setError('New passwords do not match.');
      return false;
    }
    setError('');
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      await api.auth.changePassword(formData);
      showToast('Password updated successfully!', 'success');
      setFormData({
        old_password: '',
        new_password: '',
        new_password_confirm: '',
      });
    } catch (err) {
      setError(err.message || 'Failed to change password. Verify old password.');
      showToast(err.message || 'Failed to update password.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box sx={{ py: 1, maxWidth: 600, mx: 'auto' }}>
      <Typography variant="h4" sx={{ fontWeight: 800, mb: 3 }}>
        Account Settings
      </Typography>

      <Paper sx={{ p: 4 }}>
        <Typography variant="h6" sx={{ mb: 3, fontWeight: 700 }}>
          Change Password
        </Typography>

        {error && <Alert severity="error" sx={{ mb: 2.5 }}>{error}</Alert>}

        <Box component="form" onSubmit={handleSubmit} noValidate>
          <Grid container spacing={2.5}>
            <Grid item xs={12}>
              <TextField
                name="old_password"
                label="Current Password"
                type="password"
                value={formData.old_password}
                onChange={handleChange}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                name="new_password"
                label="New Password"
                type="password"
                value={formData.new_password}
                onChange={handleChange}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                name="new_password_confirm"
                label="Confirm New Password"
                type="password"
                value={formData.new_password_confirm}
                onChange={handleChange}
                required
              />
            </Grid>
          </Grid>

          <Button
            type="submit"
            variant="contained"
            color="primary"
            size="large"
            disabled={submitting}
            sx={{ mt: 4, px: 6 }}
          >
            {submitting ? <CircularProgress size={24} color="inherit" /> : 'Update Password'}
          </Button>
        </Box>
      </Paper>
    </Box>
  );
};

export default Settings;
