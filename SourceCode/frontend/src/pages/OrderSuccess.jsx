
import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';

import {
  Container,
  Paper,
  Typography,
  Button,
  Stack,
  CircularProgress,
  Alert,
} from '@mui/material';

import CheckCircleOutlineIcon from
  '@mui/icons-material/CheckCircleOutlined';

import { getOrderById } from '../api/orderApi';

function OrderSuccess() {
  const { id } = useParams();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function loadOrder() {
      try {
        const data = await getOrderById(id);

        if (!cancelled) {
          setOrder(data);
        }
      } catch {
        if (!cancelled) {
          setError('Sipariş bilgileri yüklenemedi.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadOrder();

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return (
      <Container sx={{ py: 10, textAlign: 'center' }}>
        <CircularProgress />
      </Container>
    );
  }

  if (error || !order) {
    return (
      <Container sx={{ py: 6 }}>
        <Alert severity="error">
          {error || 'Sipariş bulunamadı.'}
        </Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="sm" sx={{ py: 8 }}>
      <Paper
        elevation={0}
        sx={{
          p: 5,
          textAlign: 'center',
          border: '1px solid #E5DFD0',
          borderRadius: 3,
        }}
      >
        <CheckCircleOutlineIcon
          sx={{
            fontSize: 80,
            color: 'secondary.main',
            mb: 2,
          }}
        />

        <Typography variant="h3" sx={{ mb: 2 }}>
          Siparişiniz Oluşturuldu!
        </Typography>

        <Typography color="text.secondary">
          Sipariş numaranız
        </Typography>

        <Typography variant="h5" sx={{ my: 2 }}>
          #{order.id}
        </Typography>

        <Typography sx={{ mb: 2 }}>
          Sipariş tutarı: {Number(order.totalPrice)
            .toLocaleString('tr-TR', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })} TL
        </Typography>

        <Alert severity="info">
          Ödeme henüz alınmadı.
        </Alert>

        <Stack spacing={2} sx={{ mt: 4 }}>
          <Button
            component={Link}
            to="/urunler"
            variant="contained"
          >
            Alışverişe Devam Et
          </Button>
          <Button
  component={Link}
  to="/siparislerim"
  variant="contained"
>
  Siparişlerimi Görüntüle
</Button>

          <Button
            component={Link}
            to="/"
            variant="outlined"
          >
            Ana Sayfaya Dön
          </Button>
        </Stack>
      </Paper>
    </Container>
  );
}

export default OrderSuccess;
