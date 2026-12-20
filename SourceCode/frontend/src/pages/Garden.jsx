import {
  Box,
  Button,
  Card,
  Container,
  Typography,
} from '@mui/material';

import { Link } from 'react-router-dom';

import gardenImage from '../assets/images/hero.png';

const features = [
  {
    title: 'Kendi Bahçemiz',
    description:
      'Bursa’daki kendi bahçemizde yetiştirdiğimiz yaban mersinleri.',
  },
  {
    title: 'Tazelik',
    description:
      'Ürünlerimizi tazeliğini koruyacak şekilde hazırlıyoruz.',
  },
  {
    title: 'Özenli Paketleme',
    description:
      'Yaban mersinlerini teslimata uygun ambalajlarla paketliyoruz.',
  },
];

export default function Garden() {
  return (
    <Container maxWidth="lg" sx={{ py: 6 }}>
      <Typography
        variant="h2"
        textAlign="center"
        sx={{ mb: 4 }}
      >
        Bahçemiz
      </Typography>

      <Box
        component="img"
        src={gardenImage}
        alt="VitaBerry yaban mersini"
        sx={{
          width: '100%',
          height: { xs: 230, md: 420 },
          objectFit: 'cover',
          borderRadius: 3,
        }}
      />

      <Box
        sx={{
          textAlign: 'center',
          maxWidth: 800,
          mx: 'auto',
          py: 5,
        }}
      >
        <Typography variant="h4" sx={{ mb: 3 }}>
          Bursa'dan Sofranıza
        </Typography>

        <Typography
          color="text.secondary"
          sx={{ lineHeight: 1.9 }}
        >
          VitaBerry olarak Bursa’daki kendi bahçemizde
          yetiştirdiğimiz yaban mersinlerini sizlerle
          buluşturuyoruz. Üretimden paketlemeye kadar
          her aşamada ürünlerimize özen gösteriyoruz.
          Amacımız, bahçemizden gelen bu eşsiz lezzeti
          sofralarınıza ulaştırmak.
        </Typography>
      </Box>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            md: 'repeat(3, 1fr)',
          },
          gap: 3,
        }}
      >
        {features.map((feature) => (
          <Card
            key={feature.title}
            variant="outlined"
            sx={{ p: 4, borderRadius: 3 }}
          >
            <Typography
              variant="h6"
              sx={{ color: '#49654D', mb: 2 }}
            >
              {feature.title}
            </Typography>

            <Typography color="text.secondary">
              {feature.description}
            </Typography>
          </Card>
        ))}
      </Box>

      <Box sx={{ textAlign: 'center', mt: 5 }}>
        <Button
          component={Link}
          to="/urunler"
          variant="contained"
          size="large"
        >
          Ürünlerimizi Keşfedin
        </Button>
      </Box>
    </Container>
  );
}