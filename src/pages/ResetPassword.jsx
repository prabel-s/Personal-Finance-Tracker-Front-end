import React, { useState } from 'react';
import { TextField, Button, Typography, Box, Link, CircularProgress, Alert } from '@mui/material';
import { Link as RouterLink, useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useToast } from '../context/ToastContext';

const ResetPassword = () => {
  const { uid, token } = useParams();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const validate = () => {
    if (!password) {
      setError('Password is required.');
      return false;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return false;
    }
    if (password !== passwordConfirm) {
      setError('Passwords do not match.');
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
      await api.auth.resetPasswordConfirm({
        uid,
        token,
        new_password: password,
        new_password_confirm: passwordConfirm,
      });
      showToast('Password has been reset successfully! Please sign in.', 'success');
      navigate('/login');
    } catch (err) {
      setError(err.message || 'Failed to reset password. Link may have expired.');
      showToast(err.message || 'Error resetting password.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit} noValidate>
      <Typography variant="h5" align="center" sx={{ mb: 2, fontWeight: 700 }}>
        Reset Password
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3, textAlign: 'center' }}>
        Please enter and confirm your new password below.
      </Typography>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <TextField
        label="New Password"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        sx={{ mb: 2 }}
        required
        autoFocus
      />

      <TextField
        label="Confirm New Password"
        type="password"
        value={passwordConfirm}
        onChange={(e) => setPasswordConfirm(e.target.value)}
        sx={{ mb: 3 }}
        required
      />

      <Button
        type="submit"
        variant="contained"
        color="primary"
        fullWidth
        size="large"
        disabled={submitting}
        sx={{ mb: 2 }}
      >
        {submitting ? <CircularProgress size={24} color="inherit" /> : 'Update Password'}
      </Button>

      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
        <Link component={RouterLink} to="/login" variant="body2" color="secondary.main">
          Back to Sign In
        </Link>
      </Box>
    </Box>
  );
};

export default ResetPassword;
