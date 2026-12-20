import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import {
  Alert,
  Box,
  Button,
  Card,
  Chip,
  CircularProgress,
  Container,
  Divider,
  Stack,
  Typography,
} from '@mui/material';

import AdminNavigation from '../components/AdminNavigation';
import { getAllOrders } from '../api/orderApi';
import { getAdminProducts } from '../api/productApi';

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

const formatPrice = (price) =>
  Number(price).toLocaleString('tr-TR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }) + ' TL';

const formatWeight = (weight) =>
  weight >= 1000
    ? `${weight / 1000} kg`
    : `${weight} g`;

const dateKey = (date) =>
  `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;

export default function AdminDashboard() {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    Promise.all([
      getAllOrders(),
      getAdminProducts(),
    ])
      .then(([ordersData, productsData]) => {
        if (!active) return;

        setOrders(ordersData);
        setProducts(productsData);
      })
      .catch(() => {
        if (active) {
          setError('Panel verileri yüklenemedi.');
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const deliveredOrders = orders.filter(
    (order) => order.status === 'DELIVERED'
  );

  const totalRevenue = deliveredOrders.reduce(
    (total, order) => total + Number(order.totalPrice),
    0
  );

  const activeProducts = products.filter(
    (product) => product.active
  );

  const pendingOrders = orders.filter(
    (order) => order.status === 'PENDING'
  );

  const lowStockProducts = activeProducts.filter(
    (product) => product.stock <= 5
  );

  const recentOrders = [...orders]
    .sort(
      (a, b) =>
        new Date(b.createdAt) - new Date(a.createdAt)
    )
    .slice(0, 5);

  const lastSevenDays = Array.from(
    { length: 7 },
    (_, index) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - index));

      const dailyOrders = orders.filter(
        (order) =>
          order.status !== 'CANCELLED' &&
          dateKey(new Date(order.createdAt)) === dateKey(date)
      );

      return {
        label: date.toLocaleDateString('tr-TR', {
          day: 'numeric',
          month: 'short',
        }),
        count: dailyOrders.length,
      };
    }
  );

  const maxDailyOrders = Math.max(
    1,
    ...lastSevenDays.map((day) => day.count)
  );

  const statistics = [
    {
      label: 'Teslim Edilen Siparişlerin Tutarı',
      value: formatPrice(totalRevenue),
      color: 'success.main',
    },
    {
      label: 'Toplam Sipariş',
      value: orders.length,
      color: 'text.primary',
    },
    {
      label: 'Onay Bekleyen Sipariş',
      value: pendingOrders.length,
      color: 'warning.main',
    },
    {
      label: 'Aktif Ürün',
      value: activeProducts.length,
      color: 'primary.main',
    },
    {
      label: 'Teslim Edilen Sipariş',
      value: deliveredOrders.length,
      color: 'success.main',
    },
    {
      label: 'Düşük Stoklu Ürün',
      value: lowStockProducts.length,
      color: 'error.main',
    },
  ];

  return (
    <Container maxWidth="lg" sx={{ py: 6 }}>
      <AdminNavigation />

      <Typography variant="h3" sx={{ mb: 1 }}>
        Yönetim Paneli
      </Typography>

      <Typography color="text.secondary" sx={{ mb: 4 }}>
        Hoş geldiniz, VitaBerry Admin.
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {loading ? (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      ) : !error && (
        <>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: 'repeat(2, 1fr)',
                md: 'repeat(3, 1fr)',
              },
              gap: 3,
              mb: 4,
            }}
          >
            {statistics.map((stat) => (
              <Card
                key={stat.label}
                variant="outlined"
                sx={{
                  p: 3,
                  borderRadius: 3,
                }}
              >
                <Typography
                  color="text.secondary"
                  sx={{ mb: 1 }}
                >
                  {stat.label}
                </Typography>

                <Typography
                  variant="h4"
                  color={stat.color}
                  fontWeight={600}
                  sx={{ overflowWrap: 'anywhere' }}
                >
                  {stat.value}
                </Typography>
              </Card>
            ))}
          </Box>

          {/* Sipariş grafiği */}

          <Card
            variant="outlined"
            sx={{ p: 3, borderRadius: 3, mb: 4 }}
          >
            <Typography variant="h5" sx={{ mb: 3 }}>
              Son 7 Günün Siparişleri
            </Typography>

            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-around',
                alignItems: 'flex-end',
                gap: 1,
                height: 200,
              }}
            >
              {lastSevenDays.map((day) => (
                <Box
                  key={day.label}
                  sx={{
                    flex: 1,
                    textAlign: 'center',
                  }}
                >
                  <Typography variant="body2">
                    {day.count}
                  </Typography>

                  <Box
                    sx={{
                      height:
                        day.count > 0
                          ? (day.count / maxDailyOrders) * 140
                          : 0,
                      minHeight: day.count > 0 ? 8 : 0,
                      bgcolor: '#49654D',
                      borderRadius: '6px 6px 0 0',
                      width: '60%',
                      maxWidth: 45,
                      mx: 'auto',
                      mt: 1,
                    }}
                  />

                  <Typography
                    variant="caption"
                    color="text.secondary"
                  >
                    {day.label}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Card>

          {/* Son siparişler */}

          <Card
            variant="outlined"
            sx={{ p: 3, borderRadius: 3, mb: 4 }}
          >
            <Stack
              direction="row"
              alignItems="center"
              justifyContent="space-between"
              sx={{ mb: 3 }}
            >
              <Typography variant="h5">
                Son Siparişler
              </Typography>

              <Button
                component={Link}
                to="/admin/siparisler"
              >
                Tümünü Gör
              </Button>
            </Stack>

            {recentOrders.length === 0 && (
              <Typography color="text.secondary">
                Henüz sipariş bulunmuyor.
              </Typography>
            )}

            {recentOrders.map((order) => (
              <Box key={order.id}>
                <Box
                  sx={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 2,
                    py: 2,
                  }}
                >
                  <Box>
                    <Typography fontWeight={600}>
                      Sipariş #{order.id}
                    </Typography>

                    <Typography color="text.secondary">
                      {order.customerName}
                    </Typography>
                  </Box>

                  <Typography>
                    {formatPrice(order.totalPrice)}
                  </Typography>

                  <Chip
                    label={statusLabels[order.status]}
                    color={statusColors[order.status]}
                    size="small"
                  />
                </Box>

                <Divider />
              </Box>
            ))}
          </Card>

          {/* Stok uyarıları */}

          <Card
            variant="outlined"
            sx={{ p: 3, borderRadius: 3 }}
          >
            <Stack
              direction="row"
              alignItems="center"
              justifyContent="space-between"
              sx={{ mb: 3 }}
            >
              <Typography variant="h5">
                Stok Uyarıları
              </Typography>

              <Button
                component={Link}
                to="/admin/urunler"
              >
                Stokları Yönet
              </Button>
            </Stack>

            {lowStockProducts.length === 0 ? (
              <Alert severity="success">
                Düşük stoklu ürün bulunmuyor.
              </Alert>
            ) : (
              <Stack spacing={2}>
                {lowStockProducts.map((product) => (
                  <Alert
                    key={product.id}
                    severity={
                      product.stock === 0
                        ? 'error'
                        : 'warning'
                    }
                  >
                    {product.name}
                    {product.weight > 0 &&
                      ` (${formatWeight(product.weight)})`}
                    {' — '}
                    {product.stock === 0
                      ? 'Stok tükendi'
                      : `Sadece ${product.stock} adet kaldı`}
                  </Alert>
                ))}
              </Stack>
            )}
          </Card>
        </>
      )}
    </Container>
  );
}