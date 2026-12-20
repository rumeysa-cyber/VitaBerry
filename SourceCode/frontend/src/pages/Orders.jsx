
import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';

import {
  Box,
  Container,
  Typography,
  Paper,
  Button,
  Stack,
  Divider,
  Chip,
  Alert,
  CircularProgress,
} from '@mui/material';

import {
  getOrders,
  cancelOrder,
} from '../api/orderApi';

const orderStatuses = {
  PENDING: {
    label: 'Onay Bekliyor',
    color: 'warning',
  },
  CONFIRMED: {
    label: 'Onaylandı',
    color: 'info',
  },
  PREPARING: {
    label: 'Hazırlanıyor',
    color: 'info',
  },
  SHIPPED: {
    label: 'Kargoya Verildi',
    color: 'primary',
  },
  DELIVERED: {
    label: 'Teslim Edildi',
    color: 'success',
  },
  CANCELLED: {
    label: 'İptal Edildi',
    color: 'error',
  },
};

function formatPrice(price) {
  return Number(price).toLocaleString('tr-TR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }) + ' TL';
}

function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notification, setNotification] = useState('');
  const [expandedId, setExpandedId] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);

  const requestLock = useRef(false);

  useEffect(() => {
    let cancelled = false;

    async function loadOrders() {
      try {
        const data = await getOrders();

        if (!cancelled) {
          setOrders(data);
        }
      } catch {
        if (!cancelled) {
          setError('Siparişleriniz yüklenemedi.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadOrders();

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleCancelOrder(id) {
    if (requestLock.current) return;

    const confirmed = window.confirm(
      'Siparişinizi iptal etmek istediğinize emin misiniz?'
    );

    if (!confirmed) return;

    requestLock.current = true;
    setCancellingId(id);
    setError('');
    setNotification('');

    try {
      const updatedOrder = await cancelOrder(id);

      setOrders((previous) =>
        previous.map((order) =>
          order.id === id ? updatedOrder : order
        )
      );

      setNotification(
        'Siparişiniz başarıyla iptal edildi.'
      );
    } catch {
      setError(
        'Sipariş iptali gerçekleştirilemedi.'
      );
    } finally {
      requestLock.current = false;
      setCancellingId(null);
    }
  }

  if (loading) {
    return (
      <Container sx={{ py: 10, textAlign: 'center' }}>
        <CircularProgress color="secondary" />
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ py: 6 }}>

      <Box sx={{ textAlign: 'center', mb: 5 }}>
        <Typography variant="h2" sx={{ mb: 1 }}>
          Siparişlerim
        </Typography>

        <Typography color="text.secondary">
          Geçmiş siparişlerinizi görüntüleyin
          ve durumlarını takip edin.
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {notification && (
        <Alert severity="success" sx={{ mb: 3 }}>
          {notification}
        </Alert>
      )}

      {!error && orders.length === 0 && (
        <Paper
          elevation={0}
          sx={{ p: 5, textAlign: 'center' }}
        >
          <Typography variant="h5" sx={{ mb: 2 }}>
            Henüz siparişiniz bulunmuyor.
          </Typography>

          <Button
            component={Link}
            to="/urunler"
            variant="contained"
          >
            Alışverişe Başla
          </Button>
        </Paper>
      )}

      <Stack spacing={3}>
        {orders.map((order) => {
          const status = orderStatuses[order.status];
          const expanded = expandedId === order.id;

          const canCancel =
            order.status === 'PENDING' ||
            order.status === 'CONFIRMED';

          return (
            <Paper
              key={order.id}
              elevation={0}
              sx={{
                p: { xs: 2, md: 3 },
                border: '1px solid #E5DFD0',
                borderRadius: 3,
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 2,
                }}
              >
                <Box>
                  <Typography variant="h5">
                    Sipariş #{order.id}
                  </Typography>

                  <Typography
                    variant="body2"
                    color="text.secondary"
                  >
                    {new Date(order.createdAt)
                      .toLocaleDateString('tr-TR')}
                  </Typography>
                </Box>

                <Chip
                  label={status?.label || order.status}
                  color={status?.color || 'default'}
                  size="small"
                />
              </Box>

              <Divider sx={{ my: 2 }} />

              <Stack spacing={1}>
                {order.items.map((item) => (
                  <Box
                    key={item.id}
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: 2,
                    }}
                  >
                    <Typography>
                      {item.productName}
{item.weight > 0 &&
  ` (${item.weight >= 1000
    ? `${item.weight / 1000} kg`
    : `${item.weight} g`})`}
{' × '}
{item.quantity}
                    </Typography>

                    <Typography>
                      {formatPrice(item.subtotal)}
                    </Typography>
                  </Box>
                ))}
              </Stack>

              <Divider sx={{ my: 2 }} />

              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                }}
              >
                <Typography fontWeight={600}>
                  Genel Toplam
                </Typography>

                <Typography fontWeight={700}>
                  {formatPrice(order.totalPrice)}
                </Typography>
              </Box>

              {expanded && (
                <Box sx={{ mt: 3 }}>
                  <Divider sx={{ mb: 2 }} />

                  <Typography fontWeight={600}>
                    Teslimat Adresi
                  </Typography>

                  <Typography sx={{ mt: 1 }}>
                    {order.shippingAddress}
                  </Typography>

                  <Typography sx={{ mb: 2 }}>
                    {order.phone}
                  </Typography>

                  <Typography>
                    Ara toplam: {formatPrice(
                      order.subtotal
                    )}
                  </Typography>

                  <Typography>
                    Kargo: {Number(order.shippingFee) === 0
                      ? 'Ücretsiz'
                      : formatPrice(order.shippingFee)}
                  </Typography>

                  {order.note && (
                    <Typography sx={{ mt: 2 }}>
                      Sipariş notu: {order.note}
                    </Typography>
                  )}
                </Box>
              )}

              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={2}
                sx={{ mt: 3 }}
              >
                <Button
                  variant="outlined"
                  onClick={() =>
                    setExpandedId(
                      expanded ? null : order.id
                    )
                  }
                >
                  {expanded
                    ? 'Detayları Gizle'
                    : 'Sipariş Detayı'}
                </Button>

                {canCancel && (
                  <Button
                    color="error"
                    variant="outlined"
                    disabled={cancellingId !== null}
                    onClick={() =>
                      handleCancelOrder(order.id)
                    }
                  >
                    {cancellingId === order.id
                      ? 'İptal Ediliyor...'
                      : 'Siparişi İptal Et'}
                  </Button>
                )}
              </Stack>
            </Paper>
          );
        })}
      </Stack>
    </Container>
  );
}

export default Orders;
