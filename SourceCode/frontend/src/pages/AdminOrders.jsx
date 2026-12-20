import { useEffect, useState } from 'react';

import {
  Alert,
  Box,
  Button,
  Card,
  Chip,
  CircularProgress,
  Container,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';

import {
  getAllOrders,
  updateOrderStatus,
} from '../api/orderApi';
import { Link } from 'react-router-dom';
import AdminNavigation from '../components/AdminNavigation';

<Button
  component={Link}
  to="/admin/urunler"
  variant="outlined"
  sx={{ mb: 3 }}
>
  Ürün ve Stok Yönetimi
</Button>

const statusLabels = {
  PENDING: 'Onay Bekliyor',
  CONFIRMED: 'Onaylandı',
  PREPARING: 'Hazırlanıyor',
  SHIPPED: 'Kargoya Verildi',
  DELIVERED: 'Teslim Edildi',
  CANCELLED: 'İptal Edildi',
};

const statusColors = {
  PENDING: 'warning',
  CONFIRMED: 'info',
  PREPARING: 'secondary',
  SHIPPED: 'primary',
  DELIVERED: 'success',
  CANCELLED: 'error',
};

const nextStatus = {
  PENDING: 'CONFIRMED',
  CONFIRMED: 'PREPARING',
  PREPARING: 'SHIPPED',
  SHIPPED: 'DELIVERED',
};

const actionLabels = {
  PENDING: 'Siparişi Onayla',
  CONFIRMED: 'Hazırlamaya Başla',
  PREPARING: 'Kargoya Ver',
  SHIPPED: 'Teslim Edildi Olarak İşaretle',
};

const formatPrice = (price) =>
  Number(price).toLocaleString('tr-TR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }) + ' TL';

const formatWeight = (weight) =>
  weight >= 1000
    ? `${weight / 1000} kg`
    : `${weight} g`;

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [selectedOrder, setSelectedOrder] =
    useState(null);

  useEffect(() => {
    let active = true;

    getAllOrders()
      .then((data) => {
        if (active) setOrders(data);
      })
      .catch(() => {
        if (active) setError('Siparişler yüklenemedi.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleStatusChange = async (id, status) => {
    if (
      status === 'CANCELLED' &&
      !window.confirm('Siparişi iptal etmek istediğinize emin misiniz?')
    ) {
      return;
    }

    try {
      setUpdating(true);
      setError('');
      setSuccess('');

      const updatedOrder =
        await updateOrderStatus(id, status);

      setOrders((previous) =>
        previous.map((order) =>
          order.id === id ? updatedOrder : order
        )
      );

      setSelectedOrder((previous) =>
        previous?.id === id ? updatedOrder : previous
      );

      setSuccess('Sipariş durumu güncellendi.');
    } catch {
      setError('Sipariş durumu güncellenemedi.');
    } finally {
      setUpdating(false);
    }
  };

  const filteredOrders =
    filter === 'ALL'
      ? orders
      : orders.filter((order) => order.status === filter);

  const statistics = [
    {
      label: 'Toplam Sipariş',
      value: orders.length,
    },
    {
      label: 'Onay Bekleyen',
      value: orders.filter(
        (order) => order.status === 'PENDING'
      ).length,
    },
    {
      label: 'Hazırlanan',
      value: orders.filter(
        (order) => order.status === 'PREPARING'
      ).length,
    },
    {
      label: 'Teslim Edilen',
      value: orders.filter(
        (order) => order.status === 'DELIVERED'
      ).length,
    },
  ];

  return (
    
    <Container maxWidth="lg" sx={{ py: 6 }}>
     <AdminNavigation />   
      <Typography variant="h3" sx={{ mb: 1 }}>
        Sipariş Yönetimi
      </Typography>

      <Typography color="text.secondary" sx={{ mb: 4 }}>
        Müşteri siparişlerini görüntüleyin ve yönetin.
      </Typography>
      

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr 1fr',
            md: 'repeat(4, 1fr)',
          },
          gap: 2,
          mb: 4,
        }}
      >
        {statistics.map((stat) => (
          <Card
            key={stat.label}
            variant="outlined"
            sx={{ p: 3, borderRadius: 3 }}
          >
            <Typography color="text.secondary">
              {stat.label}
            </Typography>

            <Typography variant="h4" sx={{ mt: 1 }}>
              {stat.value}
            </Typography>
          </Card>
        ))}
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" sx={{ mb: 2 }}>
          {success}
        </Alert>
      )}

      <TextField
        select
        label="Sipariş Durumu"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        sx={{ minWidth: 220, mb: 3 }}
      >
        <MenuItem value="ALL">Tüm Siparişler</MenuItem>

        {Object.entries(statusLabels).map(([key, label]) => (
          <MenuItem key={key} value={key}>
            {label}
          </MenuItem>
        ))}
      </TextField>

      {loading ? (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      ) : (
        <Stack spacing={3}>
          {filteredOrders.length === 0 && (
            <Alert severity="info">
              Gösterilecek sipariş bulunamadı.
            </Alert>
          )}

          {filteredOrders.map((order) => (
            <Card
              key={order.id}
              variant="outlined"
              sx={{ p: 3, borderRadius: 3 }}
            >
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                spacing={2}
              >
                <Box>
                  <Typography variant="h5">
                    Sipariş #{order.id}
                  </Typography>

                  <Typography color="text.secondary">
                    {new Date(order.createdAt)
                      .toLocaleDateString('tr-TR')}
                  </Typography>
                </Box>

                <Chip
                  label={statusLabels[order.status]}
                  color={statusColors[order.status]}
                />
              </Stack>

              <Divider sx={{ my: 2 }} />

              <Typography sx={{ fontWeight: 600 }}>
                {order.customerName}
              </Typography>

              <Typography color="text.secondary">
                {order.customerEmail}
              </Typography>

              <Stack spacing={1} sx={{ my: 3 }}>
                {order.items.map((item) => (
                  <Stack
                    key={item.id}
                    direction="row"
                    justifyContent="space-between"
                    spacing={2}
                  >
                    <Typography>
                      {item.productName}
                      {item.weight > 0 &&
                        ` (${formatWeight(item.weight)})`}
                      {' × '}
                      {item.quantity}
                    </Typography>

                    <Typography>
                      {formatPrice(item.subtotal)}
                    </Typography>
                  </Stack>
                ))}
              </Stack>

              <Divider sx={{ my: 2 }} />

              <Stack
                direction="row"
                justifyContent="space-between"
              >
                <Typography fontWeight={600}>
                  Genel Toplam
                </Typography>

                <Typography fontWeight={600}>
                  {formatPrice(order.totalPrice)}
                </Typography>
              </Stack>

              <Box
                sx={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 2,
                  mt: 3,
                }}
              >
                <Button
                  variant="outlined"
                  onClick={() => setSelectedOrder(order)}
                >
                  Sipariş Detayı
                </Button>

                {nextStatus[order.status] && (
                  <Button
                    variant="contained"
                    color="success"
                    disabled={updating}
                    onClick={() =>
                      handleStatusChange(
                        order.id,
                        nextStatus[order.status]
                      )
                    }
                  >
                    {actionLabels[order.status]}
                  </Button>
                )}

                {['PENDING', 'CONFIRMED', 'PREPARING']
                  .includes(order.status) && (
                  <Button
                    variant="outlined"
                    color="error"
                    disabled={updating}
                    onClick={() =>
                      handleStatusChange(
                        order.id,
                        'CANCELLED'
                      )
                    }
                  >
                    İptal Et
                  </Button>
                )}
              </Box>
            </Card>
          ))}
        </Stack>
      )}

      <Dialog
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        fullWidth
        maxWidth="sm"
      >
        {selectedOrder && (
          <>
            <DialogTitle>
              Sipariş #{selectedOrder.id} – Detaylar
            </DialogTitle>

            <DialogContent>
              <Stack spacing={2}>
                <Typography>
                  <strong>Müşteri:</strong>{' '}
                  {selectedOrder.customerName}
                </Typography>

                <Typography>
                  <strong>E-posta:</strong>{' '}
                  {selectedOrder.customerEmail}
                </Typography>

                <Typography>
                  <strong>Telefon:</strong>{' '}
                  {selectedOrder.phone}
                </Typography>

                <Typography>
                  <strong>Teslimat Adresi:</strong>{' '}
                  {selectedOrder.shippingAddress}
                </Typography>

                <Typography>
                  <strong>Sipariş Notu:</strong>{' '}
                  {selectedOrder.note || 'Not bulunmuyor.'}
                </Typography>

                <Typography>
                  <strong>Sipariş Durumu:</strong>{' '}
                  {statusLabels[selectedOrder.status]}
                </Typography>
              </Stack>
            </DialogContent>

            <DialogActions>
              <Button
                onClick={() => setSelectedOrder(null)}
              >
                Kapat
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Container>
  );
}