import {
  Box,
  Button,
  Card,
  Container,
  Typography,
} from '@mui/material';

import { Link } from 'react-router-dom';

import aboutImage from '../assets/images/hero.png';

export default function About() {
  return (
    <Container maxWidth="lg" sx={{ py: 6 }}>
      <Typography
        variant="h2"
        textAlign="center"
        sx={{ mb: 5 }}
      >
        Hakkımızda
      </Typography>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            md: '1fr 1fr',
          },
          alignItems: 'center',
          gap: 5,
          mb: 6,
        }}
      >
        <Box
          component="img"
          src={aboutImage}
          alt="VitaBerry ürünleri"
          sx={{
            width: '100%',
            height: { xs: 250, md: 400 },
            objectFit: 'cover',
            borderRadius: 3,
          }}
        />

        <Box>
          <Typography variant="h4" sx={{ mb: 3 }}>
            VitaBerry'nin Hikayesi
          </Typography>

          <Typography
            color="text.secondary"
            sx={{ lineHeight: 1.9, mb: 2 }}
          >
            VitaBerry, Bursa’daki kendi bahçemizde
            yetiştirdiğimiz yaban mersinlerini doğrudan
            müşterilerimizle buluşturmak amacıyla doğdu.
          </Typography>

          <Typography
            color="text.secondary"
            sx={{ lineHeight: 1.9 }}
          >
            Ürünlerimizi özenle hazırlıyor, üreticiden
            tüketiciye güvenilir ve kolay bir alışveriş
            deneyimi sunmayı hedefliyoruz.
          </Typography>
        </Box>
      </Box>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            md: '1fr 1fr',
          },
          gap: 3,
        }}
      >
        <Card
          variant="outlined"
          sx={{ p: 4, borderRadius: 3 }}
        >
          <Typography
            variant="h5"
            sx={{ mb: 2, color: '#49654D' }}
          >
            Misyonumuz
          </Typography>

          <Typography color="text.secondary">
            Kendi bahçemizden gelen taze ve kaliteli
            ürünleri müşterilerimizle buluşturmak.
          </Typography>
        </Card>

        <Card
          variant="outlined"
          sx={{ p: 4, borderRadius: 3 }}
        >
          <Typography
            variant="h5"
            sx={{ mb: 2, color: '#49654D' }}
          >
            Vizyonumuz
          </Typography>

          <Typography color="text.secondary">
            Müşteri memnuniyetini ve sürdürülebilir
            üretimi önemseyen güvenilir bir marka olmak.
          </Typography>
        </Card>
      </Box>

      <Box sx={{ mt: 5, textAlign: 'center' }}>
        <Button
          component={Link}
          to="/bahcemiz"
          variant="contained"
          size="large"
        >
          Bahçemizi Keşfedin
        </Button>
      </Box>
    </Container>
  );
}