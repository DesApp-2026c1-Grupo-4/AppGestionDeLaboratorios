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
import ScienceIcon from '@mui/icons-material/ScienceOutlined';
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

  const menuItems: NavItem[] = [];

  if (currentUser) {
    if (currentUser.role === 'Docente') {
      menuItems.push(
        { text: 'Pedidos', href: '/docente/mis-pedidos' },
        { text: 'Nuevo Pedido', href: '/docente/nuevo' }
      );
    } else if (currentUser.role === 'Mantenimiento') {
      menuItems.push({ text: 'Pedidos', href: '/mantenimiento/pedidos' });
    } else if (currentUser.role === 'Gestor') {
      menuItems.push(
        { text: 'Pedidos', href: '/pedidos' },
        { text: 'Nuevo Pedido', href: '/nuevo-pedido' },
        { text: 'Calendario', href: '/reservas' },
        { text: 'Gestión de Recursos', href: '/gestion-recursos' },
        { text: 'Administrar Usuarios', href: '/gestion-usuarios' }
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
            <IconButton color="inherit" edge="end" onClick={toggleDrawer(true)} sx={{ color: 'grey.700', ml: 'auto' }}>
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

      <Drawer anchor="right" open={drawerOpen} onClose={toggleDrawer(false)}>
        <Box sx={{ width: 250 }} role="presentation" onClick={toggleDrawer(false)}>
          <List>
            {menuItems.map((item) => (
              <ListItem key={item.text} disablePadding>
                <ListItemButton
                  component={RouterLink}
                  to={item.href ?? '#'}
                  selected={isActive(item.href)}
                >
                  <ListItemText
                    primary={item.text}
                    slotProps={{
                      primary: {
                        sx: {
                          fontWeight: isActive(item.href) ? 600 : 400,
                          color: isActive(item.href) ? 'primary.main' : 'grey.600'
                        }
                      }
                    }}
                  />
                </ListItemButton>
              </ListItem>
            ))}
            <Divider sx={{ my: 1 }} />
            {currentUser && (
              <Box sx={{ px: 2, py: 1 }}>
                <Typography variant="body2" sx={{ color: 'grey.600' }}>Perfil: {profileNombre}</Typography>
                <Typography variant="caption" sx={{ color: 'grey.600' }}>{profileRol}</Typography>
              </Box>
            )}
            <ListItem disablePadding>
              <ListItemButton onClick={handleLogout} sx={{ color: 'error.main' }}>
                <LogoutOutlinedIcon fontSize="small" sx={{ mr: 1 }} />
                <ListItemText primary="Cerrar sesión" slotProps={{ primary: { sx: { color: 'error.main' } } }} />
              </ListItemButton>
            </ListItem>
          </List>
        </Box>
      </Drawer>
    </>
  );
}
