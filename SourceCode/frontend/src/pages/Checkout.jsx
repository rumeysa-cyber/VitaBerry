
import { useState, useEffect, useRef } from 'react';
import {
  getCheckoutSummary,
  createOrder,
} from '../api/orderApi';
import { formatProductQuantity } from '../utils/productDisplay';

import {
  Box,
  Container,
  Typography,
  Paper,
  Button,
  Stack,
  Divider,
  TextField,
  Radio,
  RadioGroup,
  FormControlLabel,
  CircularProgress,
  Alert,
} from '@mui/material';

import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import AddIcon from '@mui/icons-material/Add';
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutlined';

import { Link } from 'react-router-dom';

import useCart from '../hooks/useCart';
import useAuth from '../hooks/useAuth';

import { getAddresses } from '../api/addressApi';

import fallbackImage from '../assets/images/hero.png';

const productImages = import.meta.glob(
  '../assets/images/blueberry-*.png',
  {
    eager: true,
    import: 'default',
  }
);

function formatPrice(price) {
  return Number(price).toLocaleString('tr-TR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }) + ' TL';
}

const summaryRowStyle = {
  display: 'flex',
  flexDirection: 'row',
  justifyContent: 'space-between',
  alignItems: 'center',
  width: '100%',
  gap: 2,
};

function Checkout() {
  const { user } = useAuth();

  const {
    cartItems,
    cartCount,
    cartTotal,
    loading: cartLoading,
    busy: cartBusy,
    error: cartError,
  } = useCart();

  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [addressLoading, setAddressLoading] = useState(true);
  const [addressError, setAddressError] = useState('');
  const [note, setNote] = useState('');

  const [addressMode, setAddressMode] = useState('saved');

  const [manualAddress, setManualAddress] = useState({
    fullName: `${user?.firstName || ''} ${user?.lastName || ''}`.trim(),
    phone: '',
    city: '',
    district: '',
    neighborhood: '',
    addressLine: '',
    postalCode: '',
  });
  const [summary, setSummary] = useState(null);
const [summaryLoading, setSummaryLoading] = useState(true);
const [summaryError, setSummaryError] = useState('');
const [submitting, setSubmitting] = useState(false);
const [orderError, setOrderError] = useState('');
const orderLock = useRef(false);
  
// Load saved addresses
useEffect(() => {
  let cancelled = false;

  async function loadAddresses() {
    try {
      setAddressLoading(true);
      setAddressError('');

      const data = await getAddresses();

      if (cancelled) return;

      setAddresses(data);

      if (data.length > 0) {
        const defaultAddress =
          data.find((address) => address.defaultAddress)
          || data[0];

        setSelectedAddressId(String(defaultAddress.id));
        setAddressMode('saved');
      } else {
        setAddressMode('manual');
      }
    } catch (err) {
      console.error('Adres yükleme hatası:', err);

      if (!cancelled) {
        setAddressError('Adresleriniz yüklenemedi.');
      }
    } finally {
      if (!cancelled) {
        setAddressLoading(false);
      }
    }
  }

  loadAddresses();

  return () => {
    cancelled = true;
  };
}, []);

// Load checkout summary
useEffect(() => {
  let cancelled = false;

  async function loadSummary() {
    if (cartLoading || cartBusy || cartCount === 0) {
      return;
    }

    try {
      setSummaryLoading(true);
      setSummaryError('');
      setSummary(null);

      const data = await getCheckoutSummary();

      if (!cancelled) {
        setSummary(data);
      }
    } catch (err) {
      console.error('Sipariş özeti hatası:', err);

      if (!cancelled) {
        setSummaryError('Sipariş tutarı hesaplanamadı.');
      }
    } finally {
      if (!cancelled) {
        setSummaryLoading(false);
      }
    }
  }

  loadSummary();

  return () => {
    cancelled = true;
  };
}, [cartLoading, cartBusy, cartCount, cartTotal]);

// Manual address form changes
function handleAddressChange(event) {
  const { name, value } = event.target;

  setManualAddress((previous) => ({
    ...previous,
    [name]: value,
  }));
}

  // Address validation
  const manualAddressValid = [
    manualAddress.fullName,
    manualAddress.phone,
    manualAddress.city,
    manualAddress.district,
    manualAddress.neighborhood,
    manualAddress.addressLine,
  ].every((value) => value.trim().length > 0);

  const addressValid =
    addressMode === 'saved'
      ? addresses.some(
          (address) =>
            String(address.id) === selectedAddressId
        )
      : manualAddressValid;


async function handleCreateOrder() {
  if (
    !addressValid ||
    !summary ||
    summaryLoading ||
    summaryError ||
    cartBusy ||
    orderLock.current
  ) {
    return;
  }

  orderLock.current = true;
  setSubmitting(true);
  setOrderError('');

  try {
    let request;

    if (addressMode === 'saved') {
      request = {
        addressId: Number(selectedAddressId),
        note: note.trim(),
      };
    } else {
      const shippingAddress = [
        manualAddress.fullName,
        manualAddress.addressLine,
        manualAddress.neighborhood,
        manualAddress.district,
        manualAddress.city,
        manualAddress.postalCode,
      ]
        .map((value) => value.trim())
        .filter(Boolean)
        .join(', ');

      request = {
        shippingAddress,
        phone: manualAddress.phone.trim(),
        note: note.trim(),
      };
    }

    const order = await createOrder(request);

    window.location.replace(
      `/siparis-onay/${order.id}`
    );
  } catch (err) {
    console.error('Sipariş hatası:', err);

    setOrderError(
      'Sipariş işlemi doğrulanamadı. Lütfen sipariş ve sepet bilgilerinizi kontrol ediniz.'
    );

    orderLock.current = false;
    setSubmitting(false);
  }
}


  // Loading state
  if (cartLoading || addressLoading) {
    return (
      <Container sx={{ py: 10, textAlign: 'center' }}>
        <CircularProgress color="secondary" />

        <Typography sx={{ mt: 2 }}>
          Sipariş bilgileriniz hazırlanıyor...
        </Typography>
      </Container>
    );
  }

  // Error state
  if (cartError || addressError) {
    return (
      <Container maxWidth="sm" sx={{ py: 6 }}>
        <Alert severity="error">
          {cartError || addressError}
        </Alert>

        <Button
          sx={{ mt: 2 }}
          onClick={() => window.location.reload()}
        >
          Tekrar Dene
        </Button>
      </Container>
    );
  }

  // Empty shopping cart
  if (cartItems.length === 0) {
    return (
      <Container
        maxWidth="sm"
        sx={{
          py: 10,
          textAlign: 'center',
        }}
      >
        <ShoppingBagOutlinedIcon
          sx={{
            fontSize: 75,
            color: 'secondary.main',
            mb: 2,
          }}
        />

        <Typography variant="h3" sx={{ mb: 2 }}>
          Sepetiniz Boş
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
    <Container
      maxWidth="lg"
      sx={{
        pt: 5,
        pb: 6,
      }}
    >
      {/* Page title */}
      <Box
        sx={{
          textAlign: 'center',
          mb: 4,
        }}
      >
        <Typography
          variant="overline"
          color="secondary.main"
          sx={{
            display: 'block',
            letterSpacing: 3,
            mb: 0.5,
          }}
        >
          VITABERRY PREMIUM
        </Typography>

        <Typography
          variant="h2"
          sx={{
            fontSize: {
              xs: '2rem',
              md: '2.8rem',
            },
            mb: 1,
          }}
        >
          Alışverişi Tamamla
        </Typography>

        <Typography color="text.secondary">
          Siparişinizi tamamlamak için teslimat
          bilgilerinizi giriniz.
        </Typography>
      </Box>

      {/* Checkout layout */}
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
        {/* Delivery address */}
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2, md: 3 },
            border: '1px solid #E5DFD0',
          }}
        >
          <Stack
            direction="row"
            spacing={1}
            sx={{
              alignItems: 'center',
              mb: 3,
            }}
          >
            <LocationOnOutlinedIcon
              color="secondary"
            />

            <Typography
              variant="h3"
              sx={{
                fontSize: '1.5rem',
              }}
            >
              Teslimat Adresi
            </Typography>
          </Stack>

          {/* Saved addresses */}
          {addresses.length > 0 && (
            <>
              <RadioGroup
                value={
                  addressMode === 'saved'
                    ? selectedAddressId
                    : ''
                }
                onChange={(event) => {
                  setSelectedAddressId(
                    event.target.value
                  );

                  setAddressMode('saved');
                }}
              >
                {addresses.map((address) => (
                  <Box
                    key={address.id}
                    sx={{
                      border: '1px solid',
                      borderColor:
                        addressMode === 'saved' &&
                        selectedAddressId ===
                          String(address.id)
                          ? 'secondary.main'
                          : '#E5DFD0',
                      borderRadius: 2,
                      p: 2,
                      mb: 1.5,
                    }}
                  >
                    <FormControlLabel
                      value={String(address.id)}
                      control={
                        <Radio
                          color="secondary"
                          size="small"
                        />
                      }
                      label={
                        <Stack
                          direction="row"
                          spacing={1}
                          sx={{
                            alignItems: 'center',
                            flexWrap: 'wrap',
                          }}
                        >
                          <Typography
                            sx={{ fontWeight: 600 }}
                          >
                            {address.title}
                          </Typography>

                          {address.defaultAddress && (
                            <Typography
                              variant="caption"
                              color="secondary.main"
                            >
                              Varsayılan
                            </Typography>
                          )}
                        </Stack>
                      }
                    />

                    <Box sx={{ pl: 4 }}>
                      <Typography variant="body2">
                        {address.fullName}
                      </Typography>

                      <Typography
                        variant="body2"
                        color="text.secondary"
                      >
                        {address.neighborhood},{' '}
                        {address.addressLine}
                      </Typography>

                      <Typography
                        variant="body2"
                        color="text.secondary"
                      >
                        {address.district} /{' '}
                        {address.city}
                      </Typography>

                      <Typography
                        variant="body2"
                        color="text.secondary"
                      >
                        {address.phone}
                      </Typography>
                    </Box>
                  </Box>
                ))}
              </RadioGroup>

              <Button
                fullWidth
                variant="outlined"
                startIcon={<AddIcon />}
                onClick={() => setAddressMode('manual')}
                sx={{
                  mt: 1,
                  mb: 2,
                }}
              >
                Farklı Teslimat Adresi Gir
              </Button>
            </>
          )}

          {/* Manual address form */}
          {addressMode === 'manual' && (
            <Box sx={{ p: 0 }}>
              <Typography
                sx={{
                  fontWeight: 600,
                  mb: 2,
                  fontSize: '0.95rem',
                }}
              >
                Yeni Teslimat Adresi
              </Typography>

              <Stack spacing={1.5}>
                <TextField
                  fullWidth
                  required
                  size="small"
                  label="Ad Soyad"
                  name="fullName"
                  autoComplete="name"
                  value={manualAddress.fullName}
                  onChange={handleAddressChange}
                />

                <TextField
                  fullWidth
                  required
                  size="small"
                  label="Telefon Numarası"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  value={manualAddress.phone}
                  onChange={handleAddressChange}
                />

                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: {
                      xs: '1fr',
                      sm: '1fr 1fr',
                    },
                    gap: 1.5,
                  }}
                >
                  <TextField
                    fullWidth
                    required
                    size="small"
                    label="İl"
                    name="city"
                    value={manualAddress.city}
                    onChange={handleAddressChange}
                  />

                  <TextField
                    fullWidth
                    required
                    size="small"
                    label="İlçe"
                    name="district"
                    value={manualAddress.district}
                    onChange={handleAddressChange}
                  />
                </Box>

                <TextField
                  fullWidth
                  required
                  size="small"
                  label="Mahalle"
                  name="neighborhood"
                  value={manualAddress.neighborhood}
                  onChange={handleAddressChange}
                />

                <TextField
                  fullWidth
                  required
                  multiline
                  rows={2}
                  size="small"
                  label="Açık Adres"
                  name="addressLine"
                  value={manualAddress.addressLine}
                  onChange={handleAddressChange}
                />

                <TextField
                  fullWidth
                  size="small"
                  label="Posta Kodu"
                  name="postalCode"
                  autoComplete="postal-code"
                  value={manualAddress.postalCode}
                  onChange={handleAddressChange}
                />
              </Stack>
            </Box>
          )}

          <Divider sx={{ my: 2.5 }} />

          {/* Order note */}
          <Typography
            sx={{
              fontWeight: 600,
              mb: 1.5,
              fontSize: '0.95rem',
            }}
          >
            Sipariş Notu
          </Typography>

          <TextField
            fullWidth
            multiline
            rows={2}
            size="small"
            placeholder="Eklemek istediğiniz bir not var mı?"
            value={note}
            onChange={(event) =>
              setNote(event.target.value)
            }
          />

          <Button
            component={Link}
            to="/sepet"
            variant="outlined"
            sx={{ mt: 2.5 }}
          >
            Sepete Dön
          </Button>
        </Paper>

        {/* Order summary */}
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2, md: 3 },
            border: '1px solid #E5DFD0',
          }}
        >
          <Typography
            variant="h3"
            sx={{
              fontSize: '1.6rem',
              mb: 2.5,
            }}
          >
            Sipariş Özeti
          </Typography>

          <Stack spacing={1.8}>
            {/* Cart products */}
            {cartItems.map((item) => {
              const image =
                productImages[
                  `../assets/images/${item.image}`
                ] || fallbackImage;

              return (
                <Box
                  key={item.id}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.5,
                  }}
                >
                  <Box
                    component="img"
                    src={image}
                    alt={item.name}
                    sx={{
                      width: 65,
                      height: 65,
                      flexShrink: 0,
                      borderRadius: 2,
                      objectFit: 'cover',
                    }}
                  />

                  <Box
                    sx={{
                      flexGrow: 1,
                      minWidth: 0,
                    }}
                  >
                    <Typography
                      variant="body2"
                      sx={{
                        fontWeight: 600,
                      }}
                    >
                      {item.name}
                    </Typography>

                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{
                        display: 'block',
                        my: 0.3,
                      }}
                    >
                      {formatProductQuantity(item.weight, item.unit)}
                      {' × '}
                      {item.quantity}
                    </Typography>

                    <Typography
                      variant="body2"
                      sx={{ fontWeight: 500 }}
                    >
                      {formatPrice(
                        item.price * item.quantity
                      )}
                    </Typography>
                  </Box>
                </Box>
              );
            })}

            <Divider />

            {/* Product quantity */}
            <Box sx={summaryRowStyle}>
              <Typography color="text.secondary">
                Ürün adedi
              </Typography>

              <Typography
                sx={{ textAlign: 'right' }}
              >
                {cartCount}
              </Typography>
            </Box>

            {/* Subtotal */}
            <Box sx={summaryRowStyle}>
              <Typography color="text.secondary">
                Ara toplam
              </Typography>

              <Typography
                sx={{
                  textAlign: 'right',
                  whiteSpace: 'nowrap',
                }}
              >
                {summary && !summaryLoading && !cartBusy
  ? formatPrice(summary.subtotal)
  : '—'}
              </Typography>
            </Box>

            {/* Shipping */}

{summaryError && (
  <Alert severity="error">
    {summaryError}
  </Alert>
)}

{summary && !summaryLoading && !cartBusy && (
  <Alert
    severity={
      Number(summary.remainingForFreeShipping) === 0
        ? 'success'
        : 'info'
    }
  >
    {Number(summary.remainingForFreeShipping) === 0
      ? 'Tebrikler! Siparişinizde kargo ücretsiz.'
      : `Ücretsiz kargo için ${formatPrice(
          summary.remainingForFreeShipping
        )} tutarında daha alışveriş yapın.`}
  </Alert>
)}

            <Box sx={summaryRowStyle}>
              <Typography color="text.secondary">
                Kargo
              </Typography>

              <Typography
                variant="body2"
                sx={{ textAlign: 'right' }}
              >
                {summaryLoading || cartBusy
  ? 'Hesaplanıyor...'
  : !summary
    ? '—'
    : Number(summary.shippingFee) === 0
      ? 'Ücretsiz'
      : formatPrice(summary.shippingFee)}
              </Typography>
            </Box>

            <Divider />

            {/* Total */}
            <Box sx={summaryRowStyle}>
              <Typography
                sx={{
                  fontWeight: 600,
                  fontSize: '0.95rem',
                }}
              >
                Genel Toplam 
              </Typography>

              <Typography
                sx={{
                  fontSize: {
                    xs: '1.15rem',
                    sm: '1.3rem',
                  },
                  fontWeight: 700,
                  textAlign: 'right',
                  whiteSpace: 'nowrap',
                }}
              >
                {summary && !summaryLoading && !cartBusy
  ? formatPrice(summary.totalPrice)
  : '—'}
              </Typography>
            </Box>

            {/* Confirm order button */}
            
{orderError && (
  <Alert severity="error">
    {orderError}
  </Alert>
)}

<Button
  fullWidth
  variant="contained"
  size="large"
  disabled={
    !addressValid ||
    cartBusy ||
    summaryLoading ||
    !summary ||
    Boolean(summaryError) ||
    submitting
  }
  sx={{
    py: 1.3,
    mt: 0.5,
  }}
  onClick={handleCreateOrder}
>
  {submitting
    ? 'Sipariş Oluşturuluyor...'
    : 'Siparişi Onayla'}
</Button>


            {/* Information */}
            <Stack
              direction="row"
              spacing={0.7}
              sx={{
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <CheckCircleOutlineIcon
                color="secondary"
                sx={{
                  fontSize: 16,
                  flexShrink: 0,
                }}
              />

              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ textAlign: 'center' }}
              >
                Teslimat bilgilerinizi kontrol ediniz.
              </Typography>
            </Stack>
          </Stack>
        </Paper>
      </Box>
    </Container>
  );
}

export default Checkout;
