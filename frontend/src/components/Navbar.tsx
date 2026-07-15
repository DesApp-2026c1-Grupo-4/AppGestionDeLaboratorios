import { useState } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  ListItemIcon,
  Box,
  Button,
  Avatar,
  Menu,
  MenuItem,
  Divider,
  useTheme,
  useMediaQuery
} from '@mui/material';
import MenuIcon from '@mui/icons-material/MenuOutlined';
import BiotechOutlinedIcon from '@mui/icons-material/BiotechOutlined';
import PrecisionManufacturingOutlinedIcon from '@mui/icons-material/PrecisionManufacturingOutlined';
import ScienceIcon from '@mui/icons-material/ScienceOutlined';
import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentOutlined';
import AddCircleOutlineOutlinedIcon from '@mui/icons-material/AddCircleOutlineOutlined';
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import AdminPanelSettingsOutlinedIcon from '@mui/icons-material/AdminPanelSettingsOutlined';
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';
import { useNavigate, useLocation, Link as RouterLink } from 'react-router-dom';
import { getCurrentUser } from '../utils/auth';

export function Navbar() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const navigate = useNavigate();
  const location = useLocation();

  const currentUser = getCurrentUser();

  type NavItem = { text: string; href?: string; onClick?: () => void };

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/');
  };

  const profileNombre = currentUser
    ? currentUser.role === 'Gestor'
      ? 'ADMIN'
      : currentUser.nombre ? `${currentUser.nombre} ${currentUser.apellido}` : currentUser.role
    : '';

  const profileRol = currentUser?.role || '';

  const avatarLetter = currentUser
    ? currentUser.role === 'Gestor'
      ? 'A'
      : (currentUser.nombre?.[0] || '') + (currentUser.apellido?.[0] || '')
    : '?';

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const profileMenuOpen = Boolean(anchorEl);
  const handleProfileClick = (event: React.MouseEvent<HTMLElement>) => setAnchorEl(event.currentTarget);
  const handleProfileClose = () => setAnchorEl(null);

  const menuItems: (NavItem & { icon?: React.ReactNode })[] = [];

  if (currentUser) {
    if (currentUser.role === 'Docente') {
      menuItems.push(
        { text: 'Pedidos', href: '/docente/mis-pedidos', icon: <AssignmentOutlinedIcon /> },
        { text: 'Nuevo Pedido', href: '/docente/nuevo', icon: <AddCircleOutlineOutlinedIcon /> }
      );
    } else if (currentUser.role === 'Mantenimiento') {
      menuItems.push(
        { text: 'Pedidos', href: '/mantenimiento/pedidos', icon: <AssignmentOutlinedIcon /> },
        { text: 'Equipos', href: '/mantenimiento/equipos', icon: <PrecisionManufacturingOutlinedIcon /> },
      );
    } else if (currentUser.role === 'Gestor') {
      menuItems.push(
        { text: 'Pedidos', href: '/pedidos', icon: <AssignmentOutlinedIcon /> },
        { text: 'Nuevo Pedido', href: '/nuevo-pedido', icon: <AddCircleOutlineOutlinedIcon /> },
        { text: 'Calendario', href: '/reservas', icon: <CalendarMonthOutlinedIcon /> },
        { text: 'Gestión de Recursos', href: '/gestion-recursos', icon: <Inventory2OutlinedIcon /> },
        { text: 'Actividades', href: '/actividades', icon: <BiotechOutlinedIcon /> },
        { text: 'Administrar Usuarios', href: '/gestion-usuarios', icon: <AdminPanelSettingsOutlinedIcon /> }
        
      );
    }
  }

  const isActive = (href?: string) => {
    if (!href) return false;
    if (href === '/docente/mis-pedidos') return location.pathname === '/docente/mis-pedidos' || location.pathname.startsWith('/docente/mis-pedidos/');
    return location.pathname === href || location.pathname.startsWith(href + '/');
  };

  const toggleDrawer = (open: boolean) => () => {
    setDrawerOpen(open);
  };

  const handleLogoClick = () => {
    if (!currentUser) {
      navigate('/');
      return;
    }
    if (currentUser.role === 'Docente') navigate('/docente/mis-pedidos');
    else if (currentUser.role === 'Mantenimiento') navigate('/mantenimiento/pedidos');
    else if (currentUser.role === 'Gestor') navigate('/pedidos');
  };

  return (
    <>
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          bgcolor: 'white',
          borderBottom: '3px solid',
          borderBottomColor: 'primary.main',
        }}
      >
          <Toolbar>
          <Box
            sx={{ display: 'flex', alignItems: 'center', gap: 1.5, cursor: 'pointer' }}
            onClick={handleLogoClick}
          >
            <Box sx={{ bgcolor: 'primary.main', width: 36, height: 36, borderRadius: 1.5, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ScienceIcon sx={{ color: 'white', fontSize: 20 }} />
            </Box>
            <Typography variant="h6" sx={{ color: 'grey.800', fontWeight: 600, fontSize: 17, letterSpacing: '-0.01em' }}>
              GestionLab
            </Typography>
          </Box>

          <Typography sx={{ color: 'grey.300', fontSize: 20, userSelect: 'none', mx: 2 }}>
            |
          </Typography>

          {isMobile ? (
            <IconButton color="inherit" edge="end" size="small" onClick={toggleDrawer(true)} sx={{ color: 'grey.700', ml: 'auto' }}>
              <MenuIcon />
            </IconButton>
          ) : (
            <Box sx={{ display: 'flex', alignItems: 'center', flex: 1 }}>
              <Box sx={{ display: 'flex', gap: 0.5, alignItems: 'center' }}>
                {menuItems.map((item) =>
                  item.href ? (
                    <Box key={item.text} sx={{ position: 'relative' }}>
                      <Button
                        component={RouterLink}
                        to={item.href ?? '#'}
                        disableRipple
                        sx={{
                          color: isActive(item.href) ? 'primary.main' : 'grey.600',
                          textTransform: 'uppercase',
                          fontWeight: 600,
                          fontSize: 12,
                          letterSpacing: '0.05em',
                          borderRadius: 0,
                          px: 1.5,
                          py: 1.75,
                          transition: 'color 0.2s ease',
                          '&:hover': {
                            bgcolor: 'transparent',
                            color: 'primary.main'
                          }
                        }}
                      >
                        {item.text}
                      </Button>
                      {isActive(item.href) && (
                        <Box sx={{ position: 'absolute', bottom: 4, left: '50%', transform: 'translateX(-50%)', width: 6, height: 6, borderRadius: '50%', bgcolor: 'primary.main' }} />
                      )}
                    </Box>
                  ) : null
                )}
              </Box>
              <Box sx={{ flex: 1 }} />
              {currentUser && (
                <>
                  <Avatar
                    onClick={handleProfileClick}
                    sx={{ width: 36, height: 36, bgcolor: 'primary.main', cursor: 'pointer', fontSize: 16, fontWeight: 700 }}
                  >
                    {avatarLetter}
                  </Avatar>
                  <Menu
                    anchorEl={anchorEl}
                    open={profileMenuOpen}
                    onClose={handleProfileClose}
                    transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                    anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                    slotProps={{ paper: { sx: { minWidth: 200, mt: 0.5, borderRadius: 1.5 } } }}
                  >
                    <Box sx={{ px: 2, py: 1.5 }}>
                      <Typography variant="body2" sx={{ fontWeight: 600, color: 'grey.800' }}>Perfil: {profileNombre}</Typography>
                      <Typography variant="caption" color="grey.500">{profileRol}</Typography>
                    </Box>
                    <Divider />
                    <MenuItem onClick={() => { handleProfileClose(); handleLogout(); }} sx={{ gap: 1, py: 1, color: 'error.main' }}>
                      <LogoutOutlinedIcon fontSize="small" />
                      <Typography variant="body2" sx={{ color: 'error.main' }}>Cerrar sesión</Typography>
                    </MenuItem>
                  </Menu>
                </>
              )}
            </Box>
          )}
        </Toolbar>
      </AppBar>
      <Toolbar /> {/* spacer for fixed navbar */}

      <Drawer
        anchor="right"
        open={drawerOpen}
        onClose={toggleDrawer(false)}
        slotProps={{
          paper: {
            sx: { width: 280, borderTopLeftRadius: 0, borderBottomLeftRadius: 0 }
          }
        }}
      >
        <Box role="presentation" onClick={toggleDrawer(false)} sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
          {currentUser && (
            <Box sx={{ bgcolor: 'primary.main', p: 3, color: 'white' }}>
              <Avatar sx={{ width: 48, height: 48, bgcolor: 'primary.light', fontSize: 20, fontWeight: 700, mb: 1.5 }}>
                {avatarLetter}
              </Avatar>
              <Typography variant="body1" sx={{ fontWeight: 600, lineHeight: 1.2 }}>
                {profileNombre}
              </Typography>
              <Typography variant="caption" sx={{ opacity: 0.8 }}>
                {profileRol}
              </Typography>
            </Box>
          )}

          <List sx={{ flex: 1, pt: 1 }}>
            {menuItems.map((item) => (
              <ListItem key={item.text} disablePadding sx={{ mb: 0.25 }}>
                <ListItemButton
                  component={RouterLink}
                  to={item.href ?? '#'}
                  selected={isActive(item.href)}
                  sx={{
                    mx: 1,
                    borderRadius: 1.5,
                    py: 1.25,
                    '&.Mui-selected': {
                      bgcolor: 'primary.light',
                      '&:hover': { bgcolor: 'primary.light' },
                    },
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 36, color: isActive(item.href) ? 'white' : 'grey.500' }}>
                    {item.icon}
                  </ListItemIcon>
                  <ListItemText
                    primary={item.text}
                    slotProps={{
                      primary: {
                        sx: {
                          fontWeight: isActive(item.href) ? 600 : 400,
                          color: isActive(item.href) ? 'white' : 'grey.700',
                          fontSize: '0.9rem',
                        }
                      }
                    }}
                  />
                </ListItemButton>
              </ListItem>
            ))}
          </List>

          <Divider />
          <ListItem disablePadding sx={{ mb: 1 }}>
            <ListItemButton
              onClick={handleLogout}
              sx={{ mx: 1, my: 0.5, borderRadius: 1.5, py: 1.25 }}
            >
              <ListItemIcon sx={{ minWidth: 36, color: 'error.main' }}>
                <LogoutOutlinedIcon />
              </ListItemIcon>
              <ListItemText
                primary="Cerrar sesión"
                slotProps={{ primary: { sx: { color: 'error.main', fontWeight: 600, fontSize: '0.9rem' } } }}
              />
            </ListItemButton>
          </ListItem>
        </Box>
      </Drawer>
    </>
  );
}
