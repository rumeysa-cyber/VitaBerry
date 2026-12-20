import { Box, Button, Container, Stack, Typography } from '@mui/material';
import { Link } from 'react-router-dom';
import Benefits from '../components/Benefits';
import FeaturedProducts from '../components/FeaturedProducts';

import heroImage from '../assets/images/hero.png';

function Home() {
  return (
    <>
      <Box
        sx={{
          minHeight: '88vh',
          backgroundImage: `linear-gradient(rgba(16, 38, 60, 0.45), rgba(16, 38, 60, 0.45)), url(${heroImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          display: 'flex',
          alignItems: 'center',
        }}
      >
    
        <Container maxWidth="lg">
          <Box
            sx={{
              maxWidth: 620,
              color: '#FFFFFF',
              py: { xs: 8, md: 12 },
            }}
          >
            <Typography
              variant="overline"
              sx={{
                letterSpacing: 3,
                fontSize: '0.9rem',
                color: '#F3F0E7',
              }}
            >
              BURSA'DAKİ KENDİ BAHÇEMİZDEN
            </Typography>

            <Typography
              variant="h1"
              sx={{
                mt: 2,
                mb: 3,
                fontSize: { xs: '2.8rem', md: '4.8rem' },
                lineHeight: 1.1,
                color: '#FFFFFF',
              }}
            >
              Doğanın en güzel mavi tonu
            </Typography>

            <Typography
              variant="h6"
              sx={{
                mb: 4,
                maxWidth: 540,
                color: '#F3F0E7',
                fontWeight: 400,
                lineHeight: 1.6,
              }}
            >
              Kendi üretim bahçemizde özenle yetiştirilen taze yaban
              mersinlerini, doğal lezzetini koruyarak sofranıza ulaştırıyoruz.
            </Typography>

            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={2}
            >
              <Button
                component={Link}
                to="/urunler"
                variant="contained"
                size="large"
                sx={{
                  bgcolor: '#FFFFFF',
                  color: '#10263C',
                  '&:hover': {
                    bgcolor: '#F3F0E7',
                  },
                }}
              >
                Alışverişe Başla
              </Button>

              <Button
                component={Link}
                to="/bahcemiz"
                variant="outlined"
                size="large"
                sx={{
                  borderColor: '#FFFFFF',
                  color: '#FFFFFF',
                  '&:hover': {
                    borderColor: '#F3F0E7',
                    backgroundColor: 'rgba(255,255,255,0.08)',
                  },
                }}
              >
                Bahçemizi Keşfet
              </Button>
            </Stack>
          </Box>
        </Container>
      </Box>
      


      <Container maxWidth="lg" sx={{ py: { xs: 3, md: 4 } }}>
        <Typography
          variant="h2"
          sx={{
            textAlign: 'center',
            mb: 2,
            fontSize: { xs: '2rem', md: '3rem' },
          }}
        >
          VitaBerry'ye Hoş Geldiniz
        </Typography>

        <Typography
          variant="body1"
          color="text.secondary"
          sx={{
            textAlign: 'center',
            maxWidth: 760,
            mx: 'auto',
            lineHeight: 1.8,
          }}
        >
          VitaBerry, Bursa’daki kendi üretim alanında yetiştirdiği premium
          yaban mersinlerini doğallığını koruyarak sizlerle buluşturur.
          Tazelik, özenli paketleme ve güvenli alışveriş deneyimiyle
          sofranıza değer katmayı hedefler.
        </Typography>
        </Container>
      <FeaturedProducts />
      <Benefits />
    </>
  );
}

export default Home;