import React from 'react';
import { CircularProgress, Box, Skeleton, Grid, Paper } from '@mui/material';

const Loader = ({ fullPage, inline, skeleton, type = 'card' }) => {
  if (fullPage) {
    return (
      <Box
        sx={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: '#0B0F19',
          zIndex: 9999,
        }}
      >
        <CircularProgress size={60} thickness={4} color="primary" />
      </Box>
    );
  }

  if (inline) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', p: 3 }}>
        <CircularProgress size={36} color="primary" />
      </Box>
    );
  }

  if (skeleton) {
    if (type === 'table') {
      return (
        <Box sx={{ width: '100%', my: 2 }}>
          <Skeleton variant="rectangular" height={50} sx={{ borderRadius: '8px 8px 0 0', mb: 1 }} />
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} variant="rectangular" height={40} sx={{ mb: 1, opacity: 0.1 * (6 - i) }} />
          ))}
        </Box>
      );
    }
    
    if (type === 'charts') {
      return (
        <Grid container spacing={3} sx={{ mt: 1 }}>
          <Grid item xs={12} md={6}>
            <Skeleton variant="rectangular" height={300} sx={{ borderRadius: 4 }} />
          </Grid>
          <Grid item xs={12} md={6}>
            <Skeleton variant="rectangular" height={300} sx={{ borderRadius: 4 }} />
          </Grid>
        </Grid>
      );
    }

    // Default card skeleton
    return (
      <Paper sx={{ p: 3, mb: 3 }}>
        <Skeleton variant="text" width="60%" height={32} sx={{ mb: 2 }} />
        <Skeleton variant="rectangular" height={150} sx={{ borderRadius: 2, mb: 2 }} />
        <Skeleton variant="text" width="40%" height={20} />
      </Paper>
    );
  }

  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', p: 2 }}>
      <CircularProgress size={28} />
    </Box>
  );
};

export default Loader;
