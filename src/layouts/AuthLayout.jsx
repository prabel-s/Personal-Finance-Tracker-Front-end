import React from 'react';
import { Box, Container, Paper, Typography, CssBaseline } from '@mui/material';
import { Outlet, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const AuthLayout = () => {
  const { isAuthenticated } = useAuth();

  // If already authenticated, redirect to home/dashboard
  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'radial-gradient(circle at 10% 20%, rgba(124, 58, 237, 0.15) 0%, rgba(0, 0, 0, 0) 40%), radial-gradient(circle at 90% 80%, rgba(6, 182, 212, 0.15) 0%, rgba(0, 0, 0, 0) 45%), #0B0F19',
        p: 2,
      }}
    >
      <CssBaseline />
      <Container maxWidth="sm">
        <Box sx={{ mb: 4, textAlign: 'center' }}>
          <Typography
            variant="h3"
            component="h1"
            sx={{
              fontWeight: 800,
              mb: 1,
              letterSpacing: '-0.04em',
              background: 'linear-gradient(135deg, #A78BFA 0%, #06B6D4 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            WealthWise
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Take Control of Your Personal Finances
          </Typography>
        </Box>
        
        <Paper
          elevation={10}
          sx={{
            p: { xs: 3, sm: 5 },
            border: '1px solid rgba(255, 255, 255, 0.08)',
            backgroundColor: 'rgba(17, 24, 39, 0.75)',
            backdropFilter: 'blur(20px)',
            borderRadius: 4,
          }}
        >
          {/* Renders Login, Register, ForgotPassword, etc. */}
          <Outlet />
        </Paper>
      </Container>
    </Box>
  );
};

export default AuthLayout;
