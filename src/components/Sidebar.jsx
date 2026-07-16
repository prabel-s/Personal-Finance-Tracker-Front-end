import React from 'react';
import { Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText, Toolbar, Box } from '@mui/material';
import { Dashboard, ReceiptLong, AccountBalanceWallet, BarChart, Person, Settings } from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';

const sidebarWidth = 240;

const Sidebar = ({ mobileOpen, onMobileClose }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    { text: 'Dashboard', icon: <Dashboard />, path: '/' },
    { text: 'Transactions', icon: <ReceiptLong />, path: '/transactions' },
    { text: 'Budgets', icon: <AccountBalanceWallet />, path: '/budgets' },
    { text: 'Reports', icon: <BarChart />, path: '/reports' },
    { text: 'Profile', icon: <Person />, path: '/profile' },
    { text: 'Settings', icon: <Settings />, path: '/settings' },
  ];

  const handleNavigation = (path) => {
    navigate(path);
    if (mobileOpen) {
      onMobileClose();
    }
  };

  const drawerContent = (
    <Box sx={{ overflow: 'auto', mt: { xs: 0, md: 2 } }}>
      <List sx={{ px: 1.5 }}>
        {menuItems.map((item) => {
          const isSelected =
            location.pathname === item.path ||
            (item.path !== '/' && location.pathname.startsWith(item.path));
          return (
            <ListItem key={item.text} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                onClick={() => handleNavigation(item.path)}
                selected={isSelected}
                sx={{
                  borderRadius: 2,
                  py: 1.25,
                  px: 2,
                  color: isSelected ? 'primary.main' : 'text.secondary',
                  backgroundColor: isSelected ? 'rgba(124, 58, 237, 0.08)' : 'transparent',
                  '&.Mui-selected': {
                    color: 'primary.main',
                    backgroundColor: 'rgba(124, 58, 237, 0.08)',
                    '&:hover': {
                      backgroundColor: 'rgba(124, 58, 237, 0.12)',
                    },
                    '& .MuiListItemIcon-root': {
                      color: 'primary.main',
                    },
                  },
                  '&:hover': {
                    color: 'primary.light',
                    backgroundColor: 'rgba(255, 255, 255, 0.02)',
                    '& .MuiListItemIcon-root': {
                      color: 'primary.light',
                    },
                  },
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 40,
                    color: isSelected ? 'primary.main' : 'text.secondary',
                    transition: 'color 0.2s',
                  }}
                >
                  {item.icon}
                </ListItemIcon>
                <ListItemText
                  primary={item.text}
                  primaryTypographyProps={{
                    fontSize: '0.925rem',
                    fontWeight: isSelected ? 600 : 500,
                    letterSpacing: '-0.01em',
                  }}
                />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>
    </Box>
  );

  return (
    <Box
      component="nav"
      sx={{ width: { md: sidebarWidth }, flexShrink: { md: 0 } }}
      aria-label="mailbox folders"
    >
      {/* Mobile Drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onMobileClose}
        ModalProps={{
          keepMounted: true, // Better open performance on mobile.
        }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': {
            boxSizing: 'border-box',
            width: sidebarWidth,
            backgroundColor: '#111827',
            borderRight: '1px solid rgba(255, 255, 255, 0.05)',
          },
        }}
      >
        <Toolbar />
        {drawerContent}
      </Drawer>

      {/* Desktop Drawer */}
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: 'none', md: 'block' },
          '& .MuiDrawer-paper': {
            boxSizing: 'border-box',
            width: sidebarWidth,
            backgroundColor: '#0B0F19',
            borderRight: '1px solid rgba(255, 255, 255, 0.05)',
            backgroundImage: 'none',
          },
        }}
        open
      >
        <Toolbar />
        {drawerContent}
      </Drawer>
    </Box>
  );
};

export default Sidebar;
export { sidebarWidth };
