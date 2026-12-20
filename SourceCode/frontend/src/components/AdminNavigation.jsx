import { Link, useLocation } from 'react-router-dom';
import { Box, Button } from '@mui/material';

const menuItems = [
  {
    label: 'Genel Bakış',
    path: '/admin',
  },
  {
    label: 'Sipariş Yönetimi',
    path: '/admin/siparisler',
  },
  {
    label: 'Ürün ve Stok Yönetimi',
    path: '/admin/urunler',
  },
  {
    label: 'Soru ve Cevap Yönetimi',
    path: '/admin/sorular',
  },
];

export default function AdminNavigation() {
  const { pathname } = useLocation();

  return (
    <Box
      sx={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: 2,
        mb: 4,
        p: 2,
        bgcolor: '#11283D',
        borderRadius: 2,
      }}
    >
      {menuItems.map((item) => {
        const selected = pathname === item.path;

        return (
          <Button
            key={item.path}
            component={Link}
            to={item.path}
            variant={selected ? 'contained' : 'text'}
            sx={{
              color: '#FFFFFF',
              bgcolor: selected
                ? '#49654D'
                : 'transparent',
              '&:hover': {
                bgcolor: '#49654D',
              },
            }}
          >
            {item.label}
          </Button>
        );
      })}
    </Box>
  );
}