
import { useState, useEffect } from 'react';

import {
  Box,
  Container,
  Typography,
  Button,
  CircularProgress,
  Alert,
} from '@mui/material';

import { Link } from 'react-router-dom';

import ProductCard from './ProductCard';
import { getProducts } from '../api/productApi';

function FeaturedProducts() {
  const [products, setProducts] = useState([]);
const [loading, setLoading] = useState(true);
const [error, setError] = useState('');

useEffect(() => {
  let cancelled = false;

  async function loadProducts() {
    try {
      const data = await getProducts();

      if (!cancelled) {
        const featuredIds = [1, 8, 2];

const featured = featuredIds
  .map((id) => data.find((product) => product.id === id))
  .filter(Boolean);

const remaining = data.filter(
  (product) => !featuredIds.includes(product.id)
);

setProducts([...featured, ...remaining]);
      }
    } catch (err) {
      console.error('Product loading error:', err);

      if (!cancelled) {
        setError('Ürünler yüklenemedi.');
      }
    } finally {
      if (!cancelled) {
        setLoading(false);
      }
    }
  }

  loadProducts();

  return () => {
    cancelled = true;
  };
}, []);
  return (
    <Box
      sx={{
        bgcolor: '#FAF9F5',
        py: { xs: 3, md: 4 },
      }}
    >
      <Container maxWidth="lg">
        <Box
  sx={{
    textAlign: 'center',
    mb: 3,
  }}
>
          <Typography
            variant="overline"
            sx={{
              letterSpacing: 4,
              color: 'secondary.main',
            }}
          >
            BURSA'NIN TOPRAKLARINDAN
          </Typography>

          <Typography
            variant="h2"
            sx={{
              mt: 1,
              mb: 2,
              fontSize: {
                xs: '2rem',
                md: '3.2rem',
              },
            }}
          >
            Tazeliği Keşfedin
          </Typography>

          <Box
            sx={{
              width: 70,
              height: 2,
              bgcolor: '#B5A071',
              mx: 'auto',
              mb: 2,
            }}
          />

          <Typography color="text.secondary">
            Kendi bahçemizden sofranıza gelen
            eşsiz yaban mersini lezzeti.
          </Typography>
        </Box>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              sm: 'repeat(2, 1fr)',
              md: 'repeat(3, 1fr)',
            },
            gap: 4,
          }}
        >
          {loading ? (
  <Box sx={{ gridColumn: '1 / -1', textAlign: 'center', py: 4 }}>
    <CircularProgress color="secondary" />
  </Box>
) : error ? (
  <Alert severity="error" sx={{ gridColumn: '1 / -1' }}>
    {error}
  </Alert>
) : products.length === 0 ? (
  <Typography sx={{ gridColumn: '1 / -1', textAlign: 'center' }}>
    Henüz ürün bulunmuyor.
  </Typography>
) : (
  products.slice(0, 3).map((product) => (
    <ProductCard
      key={product.id}
      product={product}
    />
  ))
)}
        </Box>

        <Box
          sx={{
            textAlign: 'center',
            mt: 5,
          }}
        >
          <Button
            component={Link}
            to="/urunler"
            variant="outlined"
            size="large"
            sx={{ px: 5, py: 1.5 }}
          >
            Tüm Ürünlerimizi Gör
          </Button>
        </Box>
      </Container>
    </Box>
  );
}

export default FeaturedProducts;
