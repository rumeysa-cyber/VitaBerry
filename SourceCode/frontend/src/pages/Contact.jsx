import {
  Box,
  Button,
  Card,
  Container,
  Typography,
} from '@mui/material';

import { Link } from 'react-router-dom';

const contactEmail =
  import.meta.env.VITE_CONTACT_EMAIL;

const contactPhone =
  import.meta.env.VITE_CONTACT_PHONE;

export default function Contact() {
  return (
    <Container maxWidth="md" sx={{ py: 6 }}>
      <Typography
        variant="h2"
        textAlign="center"
        sx={{ mb: 2 }}
      >
        İletişim
      </Typography>

      <Typography
        textAlign="center"
        color="text.secondary"
        sx={{ mb: 5 }}
      >
        Sorularınız ve görüşleriniz bizim için değerli.
      </Typography>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            sm: '1fr 1fr',
          },
          gap: 3,
          mb: 4,
        }}
      >
        <Card
          variant="outlined"
          sx={{ p: 4, borderRadius: 3 }}
        >
          <Typography variant="h5" sx={{ mb: 2 }}>
            VitaBerry
          </Typography>

          <Typography color="text.secondary">
            Bursa, Türkiye
          </Typography>

          {contactEmail && (
            <Button
              href={`mailto:${contactEmail}`}
              sx={{ mt: 2, display: 'block' }}
            >
              {contactEmail}
            </Button>
          )}

          {contactPhone && (
            <Button
              href={`tel:${contactPhone}`}
              sx={{ mt: 1, display: 'block' }}
            >
              {contactPhone}
            </Button>
          )}
        </Card>

        <Card
          variant="outlined"
          sx={{ p: 4, borderRadius: 3 }}
        >
          <Typography variant="h5" sx={{ mb: 2 }}>
            Ürünlerimiz Hakkında
          </Typography>

          <Typography color="text.secondary">
            Ürünlerle ilgili merak ettiklerinizi ürün
            detay sayfalarındaki Soru ve Cevap
            bölümünden bize iletebilirsiniz.
          </Typography>

          <Button
            component={Link}
            to="/urunler"
            variant="outlined"
            sx={{ mt: 3 }}
          >
            Ürünlerimizi İnceleyin
          </Button>
        </Card>
      </Box>

      <Box
        sx={{
          textAlign: 'center',
          bgcolor: '#E8EDE3',
          p: 4,
          borderRadius: 3,
        }}
      >
        <Typography variant="h5" sx={{ mb: 2 }}>
          Siparişinizi Takip Edin
        </Typography>

        <Typography color="text.secondary" sx={{ mb: 3 }}>
          Mevcut siparişlerinizin durumunu hesabınız
          üzerinden görüntüleyebilirsiniz.
        </Typography>

        <Button
          component={Link}
          to="/siparislerim"
          variant="contained"
        >
          Siparişlerim
        </Button>
      </Box>
    </Container>
  );
}