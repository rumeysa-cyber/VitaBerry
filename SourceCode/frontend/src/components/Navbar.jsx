import { useState, useRef, useEffect } from 'react';

import {
  AppBar,
  Box,
  Toolbar,
  Typography,
  Container,
  Button,
  IconButton,
  Badge,
  Drawer,
  List,
  ListItemButton,
  ListItemText,
  ListItemIcon,
  Menu,
  MenuItem,
  Divider,
  Tooltip,
} from '@mui/material';

import SearchIcon from '@mui/icons-material/Search';
import PersonOutlineIcon from '@mui/icons-material/Person';
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';
import AdminPanelSettingsOutlinedIcon from '@mui/icons-material/AdminPanelSettingsOutlined';

import { Link, useNavigate } from 'react-router-dom';

import logo from '../assets/images/logo.png';

import useCart from '../hooks/useCart';
import useAuth from '../hooks/useAuth';
import ProductSearch from './ProductSearch';
const menuItems = [
  { label: 'Ana Sayfa', path: '/' },
  { label: 'Ürünlerimiz', path: '/urunler' },
  { label: 'Bahçemiz', path: '/bahcemiz' },
  { label: 'Hakkımızda', path: '/hakkimizda' },
  { label: 'İletişim', path: '/iletisim' },
];

function Navbar() {
  const { cartCount } = useCart();

  const {
    user,
    isAuthenticated,
    isAdmin,
    logout,
  } = useAuth();

  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountAnchor, setAccountAnchor] = useState(null);
  const [searchAnchor, setSearchAnchor] = useState(null);
  const searchCloseTimer = useRef(null);
  const searchPinned = useRef(false);
  useEffect(() => {
  return () => {
    clearTimeout(closeTimer.current);
    clearTimeout(searchCloseTimer.current);
  };
}, []);

  const accountMenuOpen = Boolean(accountAnchor);
  const closeTimer = useRef(null);

function cancelMenuClose() {
  clearTimeout(closeTimer.current);
}

function handleAccountHover(event) {
  if (!isAuthenticated) return;

  cancelMenuClose();
  setAccountAnchor(event.currentTarget);
}

function scheduleMenuClose() {
  cancelMenuClose();

  closeTimer.current = setTimeout(() => {
    setAccountAnchor(null);
  }, 250);
}

useEffect(() => {
  return () => clearTimeout(closeTimer.current);
}, []);

  function handleAccountClick(event) {
    if (!isAuthenticated) {
      navigate('/giris');
      return;
    }

    setAccountAnchor(event.currentTarget);
  }

  function handleAccountClose() {
    setAccountAnchor(null);
  }
function cancelSearchClose() {
  clearTimeout(searchCloseTimer.current);
}

function handleSearchHover(event) {
  cancelSearchClose();
  setSearchAnchor(event.currentTarget);
}

function scheduleSearchClose() {
  cancelSearchClose();

  if (searchPinned.current) return;

  searchCloseTimer.current = setTimeout(() => {
    if (!searchPinned.current) {
      setSearchAnchor(null);
    }
  }, 1000);
}

function handleSearchClose() {
  cancelSearchClose();
  searchPinned.current = false;
  setSearchAnchor(null);
}

function pinSearchOpen() {
  cancelSearchClose();
  searchPinned.current = true;
}

function handleSearchClick(event) {
  pinSearchOpen();
  setSearchAnchor(event.currentTarget);
}
  function handleLogout() {
    handleAccountClose();
    logout();
    navigate('/', { replace: true });
  }

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        bgcolor: 'background.default',
        color: 'primary.main',
      }}
    >
      {/* Üst duyuru alanı */}
      <Box
        sx={{
          bgcolor: 'primary.main',
          color: 'white',
          textAlign: 'center',
          py: 1,
          px: 2,
        }}
      >
        <Typography variant="body2">
          Bursa'daki kendi bahçemizden sofranıza
        </Typography>
      </Box>

      <Container maxWidth="xl">
        <Toolbar
          disableGutters
          sx={{
            minHeight: 95,
            justifyContent: 'space-between',
            gap: 1,
          }}
        >
          {/* Mobil menü butonu */}
          <IconButton
            aria-label="Menüyü aç"
            onClick={() => setMobileMenuOpen(true)}
            sx={{
              display: { xs: 'flex', md: 'none' },
            }}
          >
            <MenuIcon />
          </IconButton>

          {/* Marka logosu */}
          <Box component={Link} to="/">
            <Box
              component="img"
              src={logo}
              alt="VitaBerry"
              sx={{
                width: { xs: 75, md: 100 },
                display: 'block',
              }}
            />
          </Box>

          {/* Masaüstü menüsü */}
          <Box
            sx={{
              display: { xs: 'none', md: 'flex' },
              alignItems: 'center',
              gap: 1,
            }}
          >
            {menuItems.map((item) => (
              <Button
                key={item.path}
                component={Link}
                to={item.path}
                color="primary"
                sx={{ whiteSpace: 'nowrap', px: 1.5 }}
              >
                {item.label}
              </Button>
            ))}
          </Box>

          {/* Kullanıcı işlemleri */}
          
<Box
  sx={{
    display: 'flex',
    alignItems: 'center',
    gap: 0,
  }}
>


<ProductSearch onOpen={handleAccountClose} />

  <IconButton
    aria-label="Hesabım"
    color="primary"
    onMouseEnter={handleAccountHover}
    onMouseLeave={scheduleMenuClose}
    onClick={handleAccountClick}
    aria-haspopup={isAuthenticated ? 'menu' : undefined}
    aria-expanded={accountMenuOpen}
    sx={{ width: 40, height: 40 }}
  >
    <Badge
      color="secondary"
      variant="dot"
      invisible={!isAuthenticated}
    >
      <PersonOutlineIcon sx={{ fontSize: 23 }} />
    </Badge>
  </IconButton>

  <IconButton
    aria-label="Sepetim"
    component={Link}
    to="/sepet"
    color="primary"
    sx={{ width: 40, height: 40 }}
  >
    <Badge
      badgeContent={cartCount}
      showZero
      color="secondary"
      sx={{
        '& .MuiBadge-badge': {
          fontSize: '0.65rem',
          minWidth: 16,
          height: 16,
        },
      }}
    >
      <ShoppingBagOutlinedIcon sx={{ fontSize: 23 }} />
    </Badge>
  </IconButton>
</Box>
</Toolbar>
</Container>


      {/* Kullanıcı hesap menüsü */}
      
<Menu
  anchorEl={accountAnchor}
  open={accountMenuOpen}
  onClose={handleAccountClose}
  disableScrollLock
  disableAutoFocusItem
  anchorOrigin={{
    vertical: 'bottom',
    horizontal: 'center',
  }}
  transformOrigin={{
    vertical: 'top',
    horizontal: 'center',
  }}
  sx={{
    pointerEvents: 'none',
  }}
  slotProps={{
    paper: {
      onMouseEnter: cancelMenuClose,
      onMouseLeave: scheduleMenuClose,
      sx: {
        pointerEvents: 'auto',
        mt: 0.3,
        width: 150,
        minWidth: 150,
        border: '1px solid #E5DFD0',
        borderRadius: 1.5,
        bgcolor: 'background.paper',
        boxShadow: '0 4px 12px rgba(16,38,60,0.08)',

        '& .MuiMenuItem-root': {
          fontSize: '12px',
          minHeight: 28,
          px: 1.2,
          py: 0.4,
        },

        '& .MuiListItemIcon-root': {
          minWidth: 23,
        },

        '& .MuiSvgIcon-root': {
          fontSize: 15,
        },

        '& .MuiDivider-root': {
          my: 0.4,
        },
      },
    },
    list: {
      sx: {
        py: 0.3,
      },
    },
  }}
>

       <Box sx={{ px: 1.2, py: 0.8 }}>
  <Typography
    sx={{
      fontWeight: 600,
      fontSize: '12px',
      color: 'primary.main',
      lineHeight: 1.5,
    }}
  >
    Merhaba, {user?.firstName}
  </Typography>

  <Typography
    color="text.secondary"
    sx={{
      fontSize: '10px',
      lineHeight: 1.4,
      whiteSpace: 'normal',
      overflowWrap: 'anywhere',
    }}
  >
    {user?.email}
  </Typography>
</Box>

        <Divider sx={{ my: 1 }} />

        {isAdmin ? (
          <MenuItem
            component={Link}
            to="/admin"
            onClick={handleAccountClose}
          >
            <ListItemIcon>
              <AdminPanelSettingsOutlinedIcon
                color="secondary"
                fontSize="small"
              />
            </ListItemIcon>

            Yönetim Paneli
          </MenuItem>
        ) : [
          <MenuItem
            key="account"
            component={Link}
            to="/hesabim"
            onClick={handleAccountClose}
          >
            <ListItemIcon>
              <PersonOutlineIcon
                color="secondary"
                fontSize="small"
              />
            </ListItemIcon>

            Hesabım
          </MenuItem>,

          <MenuItem
            key="orders"
            component={Link}
            to="/siparislerim"
            onClick={handleAccountClose}
          >
            <ListItemIcon>
              <ReceiptLongOutlinedIcon
                color="secondary"
                fontSize="small"
              />
            </ListItemIcon>

            Siparişlerim
          </MenuItem>,

          <MenuItem
            key="addresses"
            component={Link}
            to="/adreslerim"
            onClick={handleAccountClose}
          >
            <ListItemIcon>
              <LocationOnOutlinedIcon
                color="secondary"
                fontSize="small"
              />
            </ListItemIcon>

            Adreslerim
          </MenuItem>
        ]}

        <Divider sx={{ my: 1 }} />

        <MenuItem onClick={handleLogout}>
          <ListItemIcon>
            <LogoutOutlinedIcon
              fontSize="small"
              color="error"
            />
          </ListItemIcon>

          <Typography color="error.main" sx={{ fontSize: '12px' }}>
            Çıkış Yap
          </Typography>
        </MenuItem>
      </Menu>

      {/* Mobil yan menü */}
      {/* Mobil yan menü */}
<Drawer
  anchor="left"
  open={mobileMenuOpen}
  onClose={() => setMobileMenuOpen(false)}
  slotProps={{
    paper: {
      sx: {
        width: 280,
        maxWidth: '85vw',
        bgcolor: 'background.default',
      },
    },
  }}
>
  <Box
    sx={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      px: 2,
      py: 2,
    }}
  >
    <Box
      component="img"
      src={logo}
      alt="VitaBerry"
      sx={{ width: 80 }}
    />

    <IconButton
      aria-label="Menüyü kapat"
      onClick={() => setMobileMenuOpen(false)}
    >
      <CloseIcon />
    </IconButton>
  </Box>

  <Divider />

  <List sx={{ px: 1, py: 2 }}>
    {menuItems.map((item) => (
      <ListItemButton
        key={item.path}
        component={Link}
        to={item.path}
        onClick={() => setMobileMenuOpen(false)}
        sx={{
          borderRadius: 1,
          py: 1.5,
          color: 'primary.main',
        }}
      >
        <ListItemText primary={item.label} />
      </ListItemButton>
    ))}
  </List>
</Drawer>

      <Box sx={{ height: '1px', bgcolor: '#B5A071' }} />
    </AppBar>
  );
}

export default Navbar;
