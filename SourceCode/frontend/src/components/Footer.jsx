
import {
  Box,
  Container,
  Typography,
  Divider,
} from '@mui/material';

import { Link } from 'react-router-dom';

const footerGroups = [
  {
    title: 'Kurumsal',
    links: [
      { label: 'Hakkımızda', path: '/hakkimizda' },
      { label: 'Bahçemiz', path: '/bahcemiz' },
      { label: 'İletişim', path: '/iletisim' },
    ],
  },
  {
    title: 'Alışveriş',
    links: [
      { label: 'Ürünlerimiz', path: '/urunler' },
      { label: 'Hesabım', path: '/giris' },
      { label: 'Siparişlerim', path: '/siparislerim' },
      { label: 'Sepetim', path: '/sepet' },
    ],
  },
  {
    title: 'Yasal Bilgiler',
    links: [
      { label: 'Teslimat ve İade', path: '/teslimat-iade' },
      { label: 'Gizlilik Politikası', path: '/gizlilik' },
      { label: 'Mesafeli Satış Sözleşmesi', path: '/satis-sozlesmesi' },
      { label: 'KVKK', path: '/kvkk' },
    ],
  },
];

function Footer() {
  return (
    <Box
      component="footer"
      sx={{
        bgcolor: '#10263C',
        color: '#F3F0E7',
        pt: 3,
        pb: 2,
      }}
    >
      <Container maxWidth="lg">
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: 'repeat(2, 1fr)',
              md: '1.3fr 1fr 1fr 1.3fr',
            },
            gap: { xs: 3, md: 4 },
            mb: 2.5,
          }}
        >
          {/* Marka bilgileri */}
          <Box>
            <Typography
              component={Link}
              to="/"
              sx={{
                fontFamily: '"Playfair Display", Georgia, serif',
                fontSize: '1.6rem',
                letterSpacing: 2,
              }}
            >
              VITABERRY
            </Typography>

            <Typography
              sx={{
                color: '#B5A071',
                fontSize: '0.65rem',
                letterSpacing: 2,
                mt: 0.5,
              }}
            >
              PREMIUM BLUEBERRIES
            </Typography>

            <Typography
              sx={{
                color: '#CCD2D8',
                fontSize: '0.8rem',
                mt: 1.5,
              }}
            >
              Bursa'dan sofranıza.
            </Typography>
          </Box>

          {/* Alt menü bağlantıları */}
          {footerGroups.map((group) => (
            <Box key={group.title}>
              <Typography
                sx={{
                  color: '#B5A071',
                  fontWeight: 600,
                  fontSize: '0.9rem',
                  mb: 1.5,
                }}
              >
                {group.title}
              </Typography>

              {group.links.map((item) => (
                <Typography
                  key={item.path}
                  component={Link}
                  to={item.path}
                  sx={{
                    display: 'block',
                    color: '#F3F0E7',
                    fontSize: '0.8rem',
                    mb: 0.7,
                    transition: 'color 0.2s',
                    '&:hover': {
                      color: '#B5A071',
                    },
                  }}
                >
                  {item.label}
                </Typography>
              ))}
            </Box>
          ))}
        </Box>

        <Divider
          sx={{
            borderColor: 'rgba(181,160,113,0.3)',
            mb: 1.5,
          }}
        />

        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 1,
          }}
        >
          <Typography
            sx={{
              color: '#CCD2D8',
              fontSize: '0.75rem',
            }}
          >
            © {new Date().getFullYear()} VitaBerry.
            Tüm hakları saklıdır.
          </Typography>

          <Typography
            sx={{
              color: '#B5A071',
              fontSize: '0.75rem',
              fontStyle: 'italic',
            }}
          >
            From Bursa to the World
          </Typography>
        </Box>
      </Container>
    </Box>
  );
}

export default Footer;
