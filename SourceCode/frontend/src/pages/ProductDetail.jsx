import { useState, useEffect } from 'react';
import { formatProductQuantity } from '../utils/productDisplay';
import {
  Box,
  Container,
  Typography,
  Button,
  IconButton,
  Stack,
  Chip,
  Divider,
  Tabs,
  Tab,
  TextField,
  Breadcrumbs,
  CircularProgress,
  Alert,
} from '@mui/material';

import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined';

import { Link, useParams } from 'react-router-dom';

import { getProductById } from '../api/productApi';
import fallbackImage from '../assets/images/hero.png';

import useCart from '../hooks/useCart';
import ProductQuestions from '../components/ProductQuestions';

const productImages = import.meta.glob(
  '../assets/images/blueberry-*.png',
  {
    eager: true,
    import: 'default',
  }
);

function ProductDetail() {
  const { addToCart } = useCart();
  const { id } = useParams();

  const [product, setProduct] = useState(null);
const [loading, setLoading] = useState(true);
const [error, setError] = useState('');

const [quantity, setQuantity] = useState(1);
const [tab, setTab] = useState(0);

useEffect(() => {
  let cancelled = false;

  async function loadProduct() {
    setLoading(true);
    setError('');
    setProduct(null);
    setQuantity(1);
    setTab(0);

    try {
      const data = await getProductById(id);

      if (!cancelled) {
        setProduct(data);
      }
    } catch (err) {
      console.error('Product detail error:', err);

      if (!cancelled) {
        setError(
          err.response?.status === 404
            ? 'Ürün bulunamadı.'
            : 'Ürün bilgileri yüklenemedi.'
        );
      }
    } finally {
      if (!cancelled) {
        setLoading(false);
      }
    }
  }

  loadProduct();

  return () => {
    cancelled = true;
  };
}, [id]);
if (loading) {
  return (
    <Container sx={{ py: 12, textAlign: 'center' }}>
      <CircularProgress color="secondary" />

      <Typography sx={{ mt: 2 }}>
        Ürün bilgileri yükleniyor...
      </Typography>
    </Container>
  );
}

if (error) {
  return (
    <Container sx={{ py: 8 }}>
      <Alert severity="error">
        {error}
      </Alert>

      <Button
        component={Link}
        to="/urunler"
        variant="outlined"
        sx={{ mt: 3 }}
      >
        Ürünlerimize Dön
      </Button>
    </Container>
  );
}
  if (!product) {
    return (
      <Container sx={{ py: 10, textAlign: 'center' }}>
        <Typography variant="h3" sx={{ mb: 3 }}>
          Ürün bulunamadı
        </Typography>

        <Button
          component={Link}
          to="/urunler"
          variant="contained"
        >
          Ürünlerimize Dön
        </Button>
      </Container>
    );
  }
  const image =
    productImages[`../assets/images/${product.image}`]
    || fallbackImage;
  const weightLabel = formatProductQuantity(
  product.weight,
  product.unit
);
  const selectedQuantity = Math.min(
    quantity,
    product.stock
  );

  const totalPrice = product.price * selectedQuantity;

  function formatPrice(price) {
    return price.toLocaleString('tr-TR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }) + ' TL';
  }

  return (
    <Container maxWidth="lg" sx={{ py: 3 }}>

      {/* Sayfa yolu */}
      <Breadcrumbs sx={{ mb: 2 }}>
        <Link to="/">Ana Sayfa</Link>
        <Link to="/urunler">Ürünlerimiz</Link>
        <Typography color="text.primary">
          {product.name}
        </Typography>
      </Breadcrumbs>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            md: '1fr 1fr',
          },
          gap: { xs: 3, md: 4 },
        }}
      >

        {/* Ürün fotoğrafı */}
        <Box
          component="img"
          src={image}
          alt={`${product.name} ${weightLabel}`}
          sx={{
            width: '100%',
            height: { xs: 280, md: 400 },
            objectFit: 'contain',
            borderRadius: 3,
          }}
        />

        {/* Ürün bilgileri */}
        <Box>
          <Typography
            variant="overline"
            color="secondary.main"
            sx={{ letterSpacing: 3 }}
          >
            VITABERRY PREMIUM
          </Typography>

          <Typography
  variant="h2"
  sx={{
    fontSize: { xs: '1.8rem', md: '2.3rem' },
    mt: 0.5,
    mb: 1,
  }}
>
  {product.name}
</Typography>

          <Typography color="text.secondary">
            {weightLabel} · Bursa, Türkiye
          </Typography>

         <Typography
  sx={{
    fontSize: '1.6rem',
    fontWeight: 700,
    my: 1.5,
  }}
>
  {formatPrice(product.price)}
</Typography>

          <Chip
            label={
              product.stock > 0
                ? 'Stokta var'
                : 'Tükendi'
            }
            color={product.stock > 0 ? 'success' : 'error'}
            variant="outlined"
          />

          <Divider sx={{ my: 1.5 }} />

          <Typography
            color="text.secondary"
            sx={{ lineHeight: 1.6, mb: 2 }}
          >
            {product.description}
          </Typography>

          <Typography sx={{ fontWeight: 600, mb: 1 }}>
            Adet
          </Typography>

          {/* Adet seçimi */}
          <Stack
            direction="row"
            alignItems="center"
            spacing={2}
            sx={{ mb: 3 }}
          >
            <IconButton
              aria-label="Adedi azalt"
              onClick={() =>
                setQuantity(Math.max(1, selectedQuantity - 1))
              }
              disabled={selectedQuantity <= 1}
              sx={{ border: '1px solid #B5A071' }}
            >
              <RemoveIcon />
            </IconButton>

            <Typography sx={{ fontWeight: 600 }}>
              {selectedQuantity}
            </Typography>

            <IconButton
              aria-label="Adedi artır"
              onClick={() =>
                setQuantity(
                  Math.min(product.stock, selectedQuantity + 1)
                )
              }
              disabled={selectedQuantity >= product.stock}
              sx={{ border: '1px solid #B5A071' }}
            >
              <AddIcon />
            </IconButton>
          </Stack>

          <Typography color="text.secondary">
            Toplam tutar
          </Typography>

          <Typography
            sx={{
              fontSize: '1.6rem',
              fontWeight: 700,
              mb: 3,
            }}
          >
            {formatPrice(totalPrice)}
          </Typography>

          <Button
            fullWidth
            variant="contained"
            size="large"
            disabled={product.stock <= 0}
            startIcon={<ShoppingBagOutlinedIcon />}
            onClick={() => addToCart(product, selectedQuantity)}
            sx={{ py: 1.2 }}
          >
            Sepete Ekle
          </Button>
        </Box>
      </Box>

      {/* Alt bilgi sekmeleri */}
      <Box sx={{ mt: 3, mb: 3 }}>
        <Tabs
          value={tab}
          onChange={(_, newValue) => setTab(newValue)}
          variant="scrollable"
          scrollButtons="auto"
        >
          <Tab label="Ürün Bilgileri" />
          <Tab label="Saklama Koşulları" />
          <Tab label="Soru-Cevap" />
        </Tabs>

        <Divider />

        <Box
          sx={{
            bgcolor: '#FFFFFF',
            p: { xs: 3, md: 4 },
            minHeight: 150,
          }}
        >
          {tab === 0 && (
            <>
              <Typography variant="h6" sx={{ mb: 2 }}>
                Ürün Hakkında
              </Typography>

              <Typography
                color="text.secondary"
                sx={{ lineHeight: 1.8 }}
              >
                {product.description}
              </Typography>

              <Typography sx={{ mt: 2 }}>
                Gramaj: {weightLabel}
              </Typography>

              <Typography sx={{ mt: 1 }}>
                Üretim yeri: Bursa, Türkiye
              </Typography>
            </>
          )}

          {tab === 1 && (
            <>
              <Typography variant="h6" sx={{ mb: 2 }}>
                Saklama Koşulları
              </Typography>

              <Typography
                color="text.secondary"
                sx={{ lineHeight: 2 }}
              >
                Buzdolabında saklayınız.
                Tüketmeden hemen önce yıkayınız.
                Tazeliğini korumak için kuru şekilde
                muhafaza ediniz.
              </Typography>
            </>
          )}

          {tab === 2 && (
  <ProductQuestions
    key={product.id}
    productId={product.id}
  />
)}
        </Box>
      </Box>
    </Container>
  );
}

export default ProductDetail;
