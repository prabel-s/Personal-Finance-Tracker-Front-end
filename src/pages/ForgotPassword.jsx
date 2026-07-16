import React, { useState } from 'react';
import { TextField, Button, Typography, Box, Link, CircularProgress, Alert } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import api from '../services/api';
import { useToast } from '../context/ToastContext';

const ForgotPassword = () => {
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [devLink, setDevLink] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) {
      setError('Email is required.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const res = await api.auth.resetPassword(email);
      setSuccess(true);
      showToast('Reset email sent successfully!', 'success');
      if (res.dev_link) {
        setDevLink(res.dev_link);
      }
    } catch (err) {
      setError(err.message || 'Error occurred. Please verify email.');
      showToast(err.message || 'Error sending password reset request.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit} noValidate>
      <Typography variant="h5" align="center" sx={{ mb: 2, fontWeight: 700 }}>
        Forgot Password
      </Typography>

      {success ? (
        <Box sx={{ mt: 1 }}>
          <Alert severity="success" sx={{ mb: 3 }}>
            A password reset email has been sent. Follow the instructions to reset your password.
          </Alert>
          {devLink && (
            <Box
              sx={{
                p: 2,
                mb: 3,
                backgroundColor: 'rgba(255,255,255,0.03)',
                border: '1px dashed rgba(255,255,255,0.15)',
                borderRadius: 2,
              }}
            >
              <Typography variant="caption" color="warning.main" sx={{ display: 'block', mb: 1, fontWeight: 600 }}>
                DEVELOPMENT ASSISTANCE:
              </Typography>
              <Typography variant="body2" sx={{ wordBreak: 'break-all' }}>
                Because email is mock-logged in backend console, you can use the link below directly to complete the reset:
              </Typography>
              <Link href={devLink} color="secondary.light" sx={{ display: 'block', mt: 1, wordBreak: 'break-all', fontWeight: 600 }}>
                {devLink}
              </Link>
            </Box>
          )}
          <Button component={RouterLink} to="/login" variant="outlined" fullWidth size="large">
            Back to Sign In
          </Button>
        </Box>
      ) : (
        <>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3, textAlign: 'center' }}>
            Enter your email address and we'll send you a link to reset your password.
          </Typography>

          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

          <TextField
            label="Email Address"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            sx={{ mb: 3 }}
            required
            autoFocus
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
            {submitting ? <CircularProgress size={24} color="inherit" /> : 'Send Reset Link'}
          </Button>

          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
            <Link component={RouterLink} to="/login" variant="body2" color="secondary.main">
              Back to Sign In
            </Link>
          </Box>
        </>
      )}
    </Box>
  );
};

export default ForgotPassword;
