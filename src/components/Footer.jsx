import React from 'react';
import { Box, Typography } from '@mui/material';

const Footer = () => {
  return (
    <Box
      component="footer"
      sx={{
        py: 3,
        px: 2,
        mt: 'auto',
        borderTop: '1px solid rgba(255, 255, 255, 0.05)',
        backgroundColor: '#0B0F19',
        textAlign: 'center',
      }}
    >
      <Typography variant="body2" color="text.secondary">
        &copy; {new Date().getFullYear()} WealthWise. All rights reserved.
      </Typography>
      <Typography variant="caption" color="text.disabled" sx={{ display: 'block', mt: 0.5 }}>
        Built for secure, modular, enterprise-grade personal wealth tracking.
      </Typography>
    </Box>
  );
};

export default Footer;
