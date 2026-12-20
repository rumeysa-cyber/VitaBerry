
import { Box, Container, Typography } from '@mui/material';

import SpaIcon from '@mui/icons-material/Spa';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import VerifiedUserOutlinedIcon from '@mui/icons-material/VerifiedUserOutlined';

const benefits = [
  {
    icon: SpaIcon,
    title: 'Kendi Bahçemizden',
    description: "Bursa'da kendi üretimimiz",
  },
  {
    icon: FavoriteBorderIcon,
    title: 'Özenle Toplanan',
    description: 'Dalından gelen tazelik',
  },
  {
    icon: Inventory2OutlinedIcon,
    title: 'Özenli Paketleme',
    description: 'Tazeliği koruyan ambalaj hedefi',
  },
  {
    icon: VerifiedUserOutlinedIcon,
    title: 'Güvenli Alışveriş',
    description: 'Güvenli ödeme altyapısı hedefi',
  },
];

function Benefits() {
  return (
    <Box
      sx={{
        bgcolor: '#FFFFFF',
        py: 5,
        borderBottom: '1px solid #E5DFD0',
      }}
    >
      <Container maxWidth="xl">
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: 'repeat(2, 1fr)',
              md: 'repeat(4, 1fr)',
            },
            gap: 4,
          }}
        >
          {benefits.map((item) => {
            const Icon = item.icon;

            return (
              <Box
                key={item.title}
                sx={{
                  textAlign: 'center',
                  px: 1,
                }}
              >
                <Icon
                  sx={{
                    fontSize: 42,
                    color: 'secondary.main',
                    mb: 1.5,
                  }}
                />

                <Typography
                  variant="subtitle1"
                  sx={{
                    fontWeight: 600,
                    mb: 0.5,
                  }}
                >
                  {item.title}
                </Typography>

                <Typography
                  variant="body2"
                  color="text.secondary"
                >
                  {item.description}
                </Typography>
              </Box>
            );
          })}
        </Box>
      </Container>
    </Box>
  );
}

export default Benefits;
