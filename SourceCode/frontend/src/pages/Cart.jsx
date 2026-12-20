
import {
  Box,
  Container,
  Typography,
  Button,
  IconButton,
  Stack,
  Divider,
  Paper,
CircularProgress,
Alert,
} from '@mui/material';

import { formatProductQuantity } from '../utils/productDisplay';

import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import DeleteIcon from '@mui/icons-material/Delete';
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined';

import { Link } from 'react-router-dom';
import useCart from '../hooks/useCart';

import fallbackImage from '../assets/images/hero.png';

const productImages = import.meta.glob(
  '../assets/images/blueberry-*.{png,jpg,jpeg,webp}',
  {
    eager: true,
    import: 'default',
  }
);

function formatPrice(price) {
  return price.toLocaleString('tr-TR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }) + ' TL';
}

function Cart() {
 const {
  cartItems,
  cartCount,
  cartTotal,
  updateQuantity,
  removeFromCart,
  clearCart,
  loading,
  busy,
  error,
} = useCart();
  const shippingCost = cartItems.length > 0 ? 100 : 0;
  const grandTotal = cartTotal + shippingCost;
if (loading) {
  return (
    <Container sx={{ py: 10, textAlign: 'center' }}>
      <CircularProgress color="secondary" />

      <Typography sx={{ mt: 2 }}>
        Sepetiniz yükleniyor...
      </Typography>
    </Container>
  );
}

if (error && cartItems.length === 0) {
  return (
    <Container maxWidth="sm" sx={{ py: 5 }}>
      <Alert severity="error">{error}</Alert>

      <Button
        sx={{ mt: 2 }}
        onClick={() => window.location.reload()}
      >
        Tekrar Dene
      </Button>
    </Container>
  );
}
  // Sepet boş olduğunda
  if (cartItems.length === 0) {
    return (
      <Container
        maxWidth="sm"
        sx={{ py: 10, textAlign: 'center' }}
      >
        <ShoppingBagOutlinedIcon
          sx={{
            fontSize: 85,
            color: 'secondary.main',
            mb: 3,
          }}
        />

        <Typography variant="h3" sx={{ mb: 2 }}>
          Sepetiniz Boş
        </Typography>

        <Typography
          color="text.secondary"
          sx={{ mb: 4 }}
        >
          VitaBerry'nin taze yaban mersinlerini
          keşfetmeye ne dersiniz?
        </Typography>

        <Button
          component={Link}
          to="/urunler"
          variant="contained"
        >
          Alışverişe Başla
        </Button>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>

      {/* Sayfa başlığı */}
      <Box sx={{ textAlign: 'center', mb: 4 }}>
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
            fontSize: { xs: '2rem', md: '2.8rem' },
            mb: 1,
          }}
        >
          Alışveriş Sepetim
        </Typography>

        <Typography color="text.secondary">
          Sepetinizde {cartCount} adet ürün bulunmaktadır.
        </Typography>
      </Box>

      {/* Sepet ve sipariş özeti */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            md: '2fr 1fr',
          },
          gap: 3,
          alignItems: 'start',
        }}
      >

        {/* Sol taraf: Ürünler */}
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2, md: 3 },
            border: '1px solid #E5DFD0',
          }}
        >
          {cartItems.map((item) => {
            const image =
              productImages[
                `../assets/images/${item.image}`
              ] || fallbackImage;

            return (
              <Box key={item.id}>
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: 2,
                    py: 2,
                  }}
                >

                  {/* Ürün fotoğrafı */}
                  <Box
                    component={Link}
                    to={`/urunler/${item.id}`}
                  >
                    <Box
                      component="img"
                      src={image}
                      alt={`${item.name} ${formatProductQuantity(item.weight, item.unit)}`}
                      sx={{
                        width: { xs: 80, sm: 110 },
                        height: { xs: 80, sm: 110 },
                        objectFit: 'cover',
                        borderRadius: 2,
                        display: 'block',
                      }}
                    />
                  </Box>

                  {/* Ürün bilgileri */}
                  <Box sx={{ flexGrow: 1 }}>
                    <Typography
                      component={Link}
                      to={`/urunler/${item.id}`}
                      sx={{
                        fontWeight: 600,
                        '&:hover': {
                          color: 'secondary.main',
                        },
                      }}
                    >
                      {item.name}
                    </Typography>

                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ my: 0.5 }}
                    >
                      {formatProductQuantity(item.weight, item.unit)}
                    </Typography>

                    <Typography variant="body2">
                      {formatPrice(item.price)}
                    </Typography>

                    {/* Adet değiştirme */}
                    <Stack
  direction="row"
  spacing={1}
  sx={{
    mt: 1.5,
    alignItems: 'center',
  }}
>
                      <IconButton
                        size="small"
                        aria-label="Adedi azalt"
                        disabled={busy || item.quantity <= 1}
                        onClick={() =>
                          updateQuantity(
                            item.id,
                            item.quantity - 1
                          )
                        }
                        sx={{ border: '1px solid #B5A071' }}
                      >
                        <RemoveIcon fontSize="small" />
                      </IconButton>

                      <Typography sx={{ minWidth: 20, textAlign: 'center' }}>
                        {item.quantity}
                      </Typography>

                      <IconButton
                        size="small"
                        aria-label="Adedi artır"
                        disabled={busy || item.quantity >= item.stock}
                        onClick={() =>
                          updateQuantity(
                            item.id,
                            item.quantity + 1
                          )
                        }
                        sx={{ border: '1px solid #B5A071' }}
                      >
                        <AddIcon fontSize="small" />
                      </IconButton>
                    </Stack>
                  </Box>

                  {/* Toplam fiyat ve silme */}
                  <Box sx={{ textAlign: 'right' }}>
                    <Typography sx={{ fontWeight: 700 }}>
                      {formatPrice(
                        item.price * item.quantity
                      )}
                    </Typography>

                    <IconButton
                      aria-label="Ürünü sepetten kaldır"
                      color="error"
                      onClick={() =>
                        removeFromCart(item.id)
                      }
                      sx={{ mt: 1 }}
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Box>
                </Box>

                <Divider />
              </Box>
            );
          })}

          <Stack
  direction="row"
  sx={{
    justifyContent: 'space-between',
    alignItems: 'center',
  }}
>
            <Button
              component={Link}
              to="/urunler"
              variant="outlined"
            >
              Alışverişe Devam Et
            </Button>

            <Button
              color="error"
              onClick={() => {
                if (
                  window.confirm(
                    'Sepetinizi tamamen temizlemek istiyor musunuz?'
                  )
                ) {
                  clearCart();
                }
              }}
            >
              Sepeti Temizle
            </Button>
          </Stack>
        </Paper>

        {/* Sağ taraf: Sipariş özeti */}
        <Paper
          elevation={0}
          sx={{
            p: 3,
            border: '1px solid #E5DFD0',
          }}
        >
          <Typography
            variant="h3"
            sx={{ fontSize: '1.6rem', mb: 3 }}
          >
            Sipariş Özeti
          </Typography>

          <Stack spacing={2}>
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
              }}
            >
              <Typography color="text.secondary">
                Ürün adedi
              </Typography>

              <Typography>
                {cartCount}
              </Typography>
            </Box>

            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
              }}
            >
              <Typography color="text.secondary">
                Ara toplam
              </Typography>

              <Typography>
                {formatPrice(cartTotal)}
              </Typography>
            </Box>

            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                gap: 2,
              }}
            >
              <Typography color="text.secondary">
                Kargo ücreti
              </Typography>

              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ textAlign: 'right' }}
              >
                {formatPrice(shippingCost)}
              </Typography>
            </Box>

            <Divider />

            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <Typography sx={{ fontWeight: 600 }}>
               Genel toplam
              </Typography>

              <Typography
                sx={{
                  fontSize: '1.4rem',
                  fontWeight: 700,
                }}
              >
                {formatPrice(grandTotal)}
              </Typography>
            </Box>

            <Button
  fullWidth
  variant="contained"
  size="large"
  component={Link}
  to="/odeme"
  disabled={busy}
  sx={{ py: 1.5 }}
>
  Alışverişi Tamamla
</Button>
<Typography
  variant="caption"
  color="text.secondary"
  sx={{ textAlign: 'center' }}
>
         Kargo ücreti toplam tutara dahildir.            
          </Typography>
          </Stack>
        </Paper>
      </Box>
    </Container>
  );
}

export default Cart;
