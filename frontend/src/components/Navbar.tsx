import { useMemo, useState } from 'react';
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
  useTheme,
  useMediaQuery
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import { useNavigate, useLocation, Link as RouterLink } from 'react-router-dom';
import { getCurrentUser } from '../utils/auth';

export function Navbar() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const navigate = useNavigate();

  const location = useLocation();
  const currentUser = useMemo(() => getCurrentUser(), [location.pathname]);

  type NavItem = { text: string; href?: string; onClick?: () => void };

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/');
  };

  const menuItems: NavItem[] = [
    {
      text: 'Inicio',
      onClick: () => {
        if (!currentUser) {
          navigate('/');
          return;
        }

        if (currentUser.role === 'Docente') navigate('/docente');
        else if (currentUser.role === 'Mantenimiento') navigate('/mantenimiento');
        else if (currentUser.role === 'Gestor') navigate('/gestor');
      },
    },
  ];

  if (currentUser) {
    if (currentUser.role === 'Docente') {
      menuItems.push(
        { text: 'Nuevo Pedido', href: '/docente/nuevo' },
        { text: 'Pedidos', href: '/docente/mis-pedidos' }
      );
    } else if (currentUser.role === 'Mantenimiento') {
      menuItems.push({ text: 'Pedidos', href: '/mantenimiento/pedidos' });
    } else if (currentUser.role === 'Gestor') {
      menuItems.push(
        { text: 'Nuevo Pedido', href: '/nuevo-pedido' },
        { text: 'Pedidos', href: '/pedidos' },
        { text: 'Calendario', href: '/reservas' },
        { text: 'Gestión de Recursos', href: '/gestion-recursos' }
      );
    }

    menuItems.push({ text: 'Cerrar sesión', onClick: handleLogout });
  }

  const toggleDrawer = (open: boolean) => () => {
    setDrawerOpen(open);
  };

  return (
    <>
      <AppBar position="static">
        <Toolbar>
          <Typography 
            variant="h6" 
            component="div" 
            sx={{ flexGrow: 1, cursor: 'pointer' }}
            onClick={() => {
              if (!currentUser) {
                navigate('/');
                return;
              }
              if (currentUser.role === 'Docente') navigate('/docente');
              else if (currentUser.role === 'Mantenimiento') navigate('/mantenimiento');
              else if (currentUser.role === 'Gestor') navigate('/gestor');
            }}
          >
            Sistema de Pedidos de Laboratorio
          </Typography>

          {isMobile ? (
            <IconButton
              color="inherit"
              edge="end"
              onClick={toggleDrawer(true)}
            >
              <MenuIcon />
            </IconButton>
          ) : (
            <Box sx={{ display: 'flex', gap: 2 }}>
              {menuItems.map((item) => (
                <Button
                  key={item.text}
                  color="inherit"
                  component={item.href ? RouterLink : 'button'}
                  to={item.href ?? undefined}
                  onClick={item.onClick}
                >
                  {item.text}
                </Button>
              ))}
            </Box>
          )}
        </Toolbar>
      </AppBar>

      <Drawer
        anchor="right"
        open={drawerOpen}
        onClose={toggleDrawer(false)}
      >
        <Box
          sx={{ width: 250 }}
          role="presentation"
          onClick={toggleDrawer(false)}
        >
          <List>
            {menuItems.map((item) => (
              <ListItem key={item.text} disablePadding>
                <ListItemButton
                  component={item.href ? RouterLink : 'button'}
                  to={item.href ?? undefined}
                  onClick={item.onClick}
                >
                  <ListItemText primary={item.text} />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        </Box>
      </Drawer>
    </>
  );
}
