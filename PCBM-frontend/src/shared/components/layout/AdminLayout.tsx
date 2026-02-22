import { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  Box,
  Drawer,
  AppBar,
  Toolbar,
  List,
  Typography,
  Divider,
  IconButton,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Paper,
} from '@mui/material';
import {
  Dashboard,
  People,
  Category,
  Description,
  Analytics,
  Warning,
  SupportAgent,
  Settings,
  AccountCircle,
  Menu as MenuIcon,
  Shield,
} from '@mui/icons-material';
import { useAuth } from '@/shared/hooks/useAuth';

const drawerWidth = 240;

const menuItems = [
  { text: 'Dashboard', icon: <Dashboard />, path: '/admin/dashboard' },
  { text: 'Người chơi', icon: <People />, path: '/admin/users' },
  { text: 'Vật phẩm', icon: <Category />, path: '/admin/items' },
  { text: 'Event Logs', icon: <Description />, path: '/admin/logs/events' },
  { text: 'Audit Logs', icon: <Description />, path: '/admin/logs/audits' },
  { text: 'Analytics', icon: <Analytics />, path: '/admin/analytics' },
  { text: 'Hành vi đáng ngờ', icon: <Warning />, path: '/admin/suspects' },
  { text: 'Hỗ trợ', icon: <SupportAgent />, path: '/admin/tickets' },
  { text: 'Cấu hình', icon: <Settings />, path: '/admin/configs' },
];

export const AdminLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const drawer = (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Toolbar sx={{ px: 3, py: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #059669 0%, #10B981 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Shield sx={{ color: 'white', fontSize: '1.5rem' }} />
          </Box>
          <Typography variant="h6" noWrap component="div" fontWeight={700} sx={{ color: '#059669' }}>
            Admin
          </Typography>
        </Box>
      </Toolbar>
      <Divider />
      <List sx={{ px: 2, py: 2, flexGrow: 1 }}>
        {menuItems.map((item) => (
          <ListItem key={item.text} disablePadding sx={{ mb: 0.5 }}>
            <ListItemButton
              selected={location.pathname === item.path}
              onClick={() => navigate(item.path)}
              sx={{
                borderRadius: 2,
                transition: 'all 200ms ease-out',
                '&.Mui-selected': {
                  bgcolor: 'rgba(5, 150, 105, 0.1)',
                  color: '#059669',
                  '& .MuiListItemIcon-root': {
                    color: '#059669',
                  },
                  '&:hover': {
                    bgcolor: 'rgba(5, 150, 105, 0.15)',
                  }
                },
                '&:hover': {
                  bgcolor: 'rgba(5, 150, 105, 0.05)',
                }
              }}
            >
              <ListItemIcon sx={{ minWidth: 40 }}>{item.icon}</ListItemIcon>
              <ListItemText 
                primary={item.text}
                primaryTypographyProps={{
                  fontWeight: location.pathname === item.path ? 600 : 500,
                  fontSize: '0.95rem'
                }}
              />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
      <Box sx={{ p: 2, mt: 'auto' }}>
        <Paper 
          sx={{ 
            p: 2, 
            borderRadius: 2,
            background: 'linear-gradient(135deg, #F0FDF4 0%, #ECFDF5 100%)',
            border: '1px solid rgba(5, 150, 105, 0.1)'
          }}
          elevation={0}
        >
          <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 0.5 }}>
            Administrator
          </Typography>
          <Typography variant="body2" fontWeight={600}>
            {user?.username}
          </Typography>
        </Paper>
      </Box>
    </div>
  );

  return (
    <Box sx={{ display: 'flex' }}>
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          ml: { sm: `${drawerWidth}px` },
          bgcolor: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(10px)',
          borderBottom: '1px solid rgba(0, 0, 0, 0.08)',
          color: 'text.primary',
        }}
      >
        <Toolbar>
          <IconButton
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: 2, display: { sm: 'none' }, color: '#059669' }}
          >
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1, fontWeight: 600 }}>
            Phố Chợ Ba Miền - Admin
          </Typography>
          <IconButton onClick={handleMenuOpen} sx={{ color: '#059669' }}>
            <AccountCircle />
          </IconButton>
          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleMenuClose}
            PaperProps={{
              sx: {
                borderRadius: 2,
                mt: 1,
                minWidth: 180,
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
              }
            }}
          >
            <MenuItem disabled sx={{ opacity: 1 }}>
              <Box>
                <Typography variant="caption" color="text.secondary" display="block">
                  Administrator
                </Typography>
                <Typography variant="body2" fontWeight={600}>
                  {user?.username}
                </Typography>
              </Box>
            </MenuItem>
            <Divider />
            <MenuItem 
              onClick={handleLogout}
              sx={{ 
                color: '#DC2626',
                fontWeight: 600,
                '&:hover': {
                  bgcolor: 'rgba(220, 38, 38, 0.05)'
                }
              }}
            >
              Đăng xuất
            </MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>
      <Box
        component="nav"
        sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}
      >
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: 'block', sm: 'none' },
            '& .MuiDrawer-paper': { 
              boxSizing: 'border-box', 
              width: drawerWidth,
              bgcolor: '#F0FDF4',
              borderRight: '1px solid rgba(5, 150, 105, 0.12)',
              boxShadow: '2px 0 8px rgba(5, 150, 105, 0.04)',
            },
          }}
        >
          {drawer}
        </Drawer>
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: 'none', sm: 'block' },
            '& .MuiDrawer-paper': { 
              boxSizing: 'border-box', 
              width: drawerWidth,
              bgcolor: '#F0FDF4',
              borderRight: '1px solid rgba(5, 150, 105, 0.12)',
              boxShadow: '2px 0 8px rgba(5, 150, 105, 0.04)',
            },
          }}
          open
        >
          {drawer}
        </Drawer>
      </Box>
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          width: { sm: `calc(100% - ${drawerWidth}px)` },
        }}
      >
        <Toolbar />
        <Outlet />
      </Box>
    </Box>
  );
};


