
import {
  Box,
  Card,
  CardContent,
  CardMedia,
  Typography,
  Button,
  CircularProgress,
  Alert,
} from '@mui/material';

import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined';

import fallbackImage from '../assets/images/hero.png';

import { Link } from 'react-router-dom';

import useCart from '../hooks/useCart';

import { formatProductQuantity } from '../utils/productDisplay';

const productImages = import.meta.glob(
  '../assets/images/blueberry-*.png',
  {
    eager: true,
    import: 'default',
  }
);

function ProductCard({ product }) {
  const { addToCart } = useCart();
  const weightLabel = formatProductQuantity(
  product.weight,
  product.unit
);
  const image =
    productImages[`../assets/images/${product.image}`]
    || fallbackImage;

  return (
    <Card
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        border: '1px solid #E5DFD0',
        boxShadow: 'none',
        overflow: 'hidden',
        transition: 'transform 0.3s, box-shadow 0.3s',
        '&:hover': {
          transform: 'translateY(-6px)',
          boxShadow: '0 10px 25px rgba(16, 38, 60, 0.12)',
        },
      }}
    >
      <Box sx={{ position: 'relative' }}>
        <Box
  component={Link}
  to={`/urunler/${product.id}`}
  sx={{ display: 'block' }}
>
  <CardMedia
  component="img"
  image={image}
  alt={`${product.name} - ${weightLabel}`}
  sx={{
    width: '100%',
    height: 280,
    objectFit: 'contain',
    objectPosition: 'center',
    backgroundColor: '#FFFFFF',
    cursor: 'pointer',
  }}
/>
</Box>

        <Box
          sx={{
            position: 'absolute',
            top: 15,
            left: 15,
            bgcolor: 'secondary.main',
            color: '#FFFFFF',
            px: 2,
            py: 0.7,
            borderRadius: 1,
            fontSize: '0.75rem',
          }}
        >
          Kendi Bahçemizden
        </Box>
      </Box>

      <CardContent
        sx={{
          p: 3,
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <Typography
          variant="overline"
          sx={{
            letterSpacing: 2,
            color: 'secondary.main',
          }}
        >
          VITABERRY PREMIUM
        </Typography>

        <Typography
  component={Link}
  to={`/urunler/${product.id}`}
  variant="h3"
  sx={{
    fontSize: '1.5rem',
    mb: 1,
    '&:hover': {
      color: 'secondary.main',
    },
  }}
>
  {product.name}
</Typography>

        <Typography color="text.secondary">
          {weightLabel} · Bursa
        </Typography>

        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ mt: 2, mb: 3 }}
        >
          {product.description}
        </Typography>

        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 1,
            mt: 'auto',
            mb: 2,
          }}
        >
          <Typography
            sx={{
              fontSize: '1.5rem',
              fontWeight: 700,
            }}
          >
            {product.price.toLocaleString('tr-TR', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })} TL
          </Typography>

          <Typography
            variant="body2"
            color={product.stock > 0
              ? 'success.main'
              : 'error.main'}
          >
            {product.stock > 0
              ? 'Stokta var'
              : 'Tükendi'}
          </Typography>
        </Box>

        <Button
          fullWidth
          variant="contained"
          startIcon={<ShoppingBagOutlinedIcon />}
          disabled={product.stock === 0}
          onClick={() => addToCart(product, 1)}
          sx={{ py: 1.5 }}
        >
          Sepete Ekle
        </Button>
      </CardContent>
    </Card>
  );
}

export default ProductCard;
