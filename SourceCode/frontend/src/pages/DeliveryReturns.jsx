import {
  Box,
  Button,
  Card,
  Container,
  Typography,
} from '@mui/material';

import { Link } from 'react-router-dom';

const sections = [
  {
    title: 'Sipariş Hazırlama',
    description:
      'Siparişiniz onaylandıktan sonra hazırlanma aşamasına geçer. Siparişinizin güncel durumunu hesabınız üzerinden takip edebilirsiniz.',
  },
  {
    title: 'Kargo ve Teslimat',
    description:
      'Ürünleriniz sipariş sırasında belirlediğiniz teslimat adresine gönderilir. Uygulanacak kargo ücreti sipariş tamamlanmadan önce gösterilir.',
  },
  {
    title: 'Sipariş İptali',
    description:
      'Onay bekleyen veya onaylanmış siparişlerinizi Siparişlerim sayfasındaki iptal seçeneği üzerinden iptal edebilirsiniz.',
  },
  {
    title: 'Teslimat Sonrası Destek',
    description:
      'Teslimat ve ürünlerle ilgili sorunlarda iletişim kanallarımız üzerinden destek alabilirsiniz. Ticari satışa geçildiğinde ayrıntılı iade koşulları ayrıca yayınlanacaktır.',
  },
];

export default function DeliveryReturns() {
  return (
    <Container maxWidth="md" sx={{ py: 6 }}>
      <Typography
        variant="h2"
        textAlign="center"
        sx={{ mb: 2 }}
      >
        Teslimat ve İade
      </Typography>

      <Typography
        color="text.secondary"
        textAlign="center"
        sx={{ mb: 5 }}
      >
        Sipariş ve teslimat süreci hakkında bilgiler.
      </Typography>

      <Box
        sx={{
          display: 'grid',
          gap: 3,
        }}
      >
        {sections.map((section) => (
          <Card
            key={section.title}
            variant="outlined"
            sx={{ p: 4, borderRadius: 3 }}
          >
            <Typography
              variant="h5"
              sx={{ mb: 2, color: '#49654D' }}
            >
              {section.title}
            </Typography>

            <Typography
              color="text.secondary"
              sx={{ lineHeight: 1.8 }}
            >
              {section.description}
            </Typography>
          </Card>
        ))}
      </Box>

      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          flexWrap: 'wrap',
          gap: 2,
          mt: 5,
        }}
      >
        <Button
          component={Link}
          to="/siparislerim"
          variant="contained"
        >
          Siparişlerim
        </Button>

        <Button
          component={Link}
          to="/iletisim"
          variant="outlined"
        >
          İletişime Geç
        </Button>
      </Box>
    </Container>
  );
}