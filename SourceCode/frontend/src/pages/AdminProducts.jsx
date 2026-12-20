import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { formatProductQuantity } from '../utils/productDisplay';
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
  FormControlLabel,
  Stack,
  Switch,
  TextField,
  Typography,
  MenuItem,
} from '@mui/material';

import {
  getAdminProducts,
  getAdminProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../api/productApi';
import AdminNavigation from '../components/AdminNavigation';

const initialForm = {
  name: '',
  weight: '',
  unit: 'g',
  price: '',
  stock: '',
  description: '',
  image: '',
  category: '',
  active: true,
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

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [formError, setFormError] = useState('');
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(initialForm);

  const loadProducts = async () => {
    setLoading(true);

    try {
      const data = await getAdminProducts();
      setProducts(data);
    } catch {
      setError('Ürünler yüklenemedi.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleChange = (event) => {
    const { name, value, checked, type } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleCreate = () => {
    setEditingId(null);
    setForm({ ...initialForm });
    setFormError('');
    setOpen(true);
  };

  const handleEdit = async (product) => {
    try {
      setSaving(true);
      setError('');

      const currentProduct =
        await getAdminProductById(product.id);

      setEditingId(currentProduct.id);

      setForm({
        name: currentProduct.name ?? '',
        weight: currentProduct.weight ?? '',
        unit: currentProduct.unit ?? 'g',
        price: currentProduct.price ?? '',
        stock: currentProduct.stock ?? '',
        description: currentProduct.description ?? '',
        image: currentProduct.image ?? '',
        category: currentProduct.category ?? '',
        active: currentProduct.active ?? true,
      });

      setFormError('');
      setOpen(true);
    } catch {
      setError('Ürün bilgileri yüklenemedi.');
    } finally {
      setSaving(false);
    }
  };

  const handleSave = async () => {
    setFormError('');

    if (
      !form.name.trim() ||
      form.weight === '' ||
      form.price === '' ||
      form.stock === '' ||
      !Number.isInteger(Number(form.weight)) ||
      !Number.isInteger(Number(form.stock)) ||
      !Number.isFinite(Number(form.price)) ||
      Number(form.weight) <= 0 ||
      Number(form.price) <= 0 ||
      Number(form.stock) < 0
    ) {
      setFormError(
        'Ürün adı, gramaj, fiyat ve stok bilgilerini doğru giriniz.'
      );
      return;
    }

    const payload = {
      ...form,
      name: form.name.trim(),
      weight: Number(form.weight),
      price: Number(form.price),
      stock: Number(form.stock),
    };

    try {
      setSaving(true);
      setError('');
      setSuccess('');

      if (editingId !== null) {
        await updateProduct(editingId, payload);
        setSuccess('Ürün başarıyla güncellendi.');
      } else {
        await createProduct(payload);
        setSuccess('Yeni ürün başarıyla eklendi.');
      }

      setOpen(false);
      await loadProducts();
    } catch {
      setFormError('Ürün kaydedilemedi.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeactivate = async (product) => {
    if (
      !window.confirm(
        `${product.name} ürünü pasif hale getirilsin mi?`
      )
    ) {
      return;
    }

    try {
      setSaving(true);
      setError('');
      setSuccess('');

      await deleteProduct(product.id);

      setSuccess('Ürün pasif hale getirildi.');
      await loadProducts();
    } catch {
      setError('Ürün pasifleştirilemedi.');
    } finally {
      setSaving(false);
    }
  };

  return (

    <Container maxWidth="lg" sx={{ py: 6 }}>
        <AdminNavigation />
      <Button
        component={Link}
        to="/admin"
        variant="outlined"
        sx={{ mb: 3 }}
      >
        Sipariş Yönetimi
      </Button>

      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 2,
          mb: 4,
        }}
      >
        <Box>
          <Typography variant="h3">
            Ürün ve Stok Yönetimi
          </Typography>

          <Typography color="text.secondary">
            Ürünlerinizi, fiyatlarınızı ve stoklarınızı yönetin.
          </Typography>
        </Box>

        <Button
          variant="contained"
          color="success"
          onClick={handleCreate}
          disabled={saving}
        >
          + Yeni Ürün Ekle
        </Button>
      </Box>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            sm: 'repeat(3, 1fr)',
          },
          gap: 2,
          mb: 4,
        }}
      >
        {[
          {
            label: 'Toplam Ürün',
            value: products.length,
          },
          {
            label: 'Aktif Ürün',
            value: products.filter((p) => p.active).length,
          },
          {
            label: 'Toplam Stok',
            value: products.reduce(
              (sum, p) => sum + Number(p.stock ?? 0),
              0
            ),
          },
        ].map((stat) => (
          <Card
            key={stat.label}
            variant="outlined"
            sx={{ p: 3, borderRadius: 3 }}
          >
            <Typography color="text.secondary">
              {stat.label}
            </Typography>

            <Typography variant="h4">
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

      {loading ? (
        <Box sx={{ textAlign: 'center', py: 6 }}>
          <CircularProgress />
        </Box>
      ) : (
        <Stack spacing={2}>
          {products.length === 0 && (
            <Alert severity="info">
              Henüz ürün bulunmuyor.
            </Alert>
          )}

          {products.map((product) => (
            <Card
              key={product.id}
              variant="outlined"
              sx={{
                p: 3,
                borderRadius: 3,
                display: 'flex',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 3,
              }}
            >
              {product.image && (
                <Box
                  component="img"
                  src={product.image}
                  alt={product.name}
                  sx={{
                    width: 100,
                    height: 100,
                    objectFit: 'cover',
                    borderRadius: 2,
                  }}
                />
              )}

              <Box sx={{ flex: 1, minWidth: 180 }}>
                <Typography variant="h6">
                  {product.name}
                </Typography>

                {product.weight > 0 && (
                  <Typography color="text.secondary">
                    {formatProductQuantity(product.weight, product.unit)}
                  </Typography>
                )}

                <Typography fontWeight={600} sx={{ mt: 1 }}>
                  {formatPrice(product.price)}
                </Typography>
              </Box>

              <Box>
                <Typography color="text.secondary">
                  Mevcut Stok
                </Typography>

                <Typography
                  variant="h5"
                  color={
                    product.stock === 0
                      ? 'error.main'
                      : product.stock <= 5
                        ? 'warning.main'
                        : 'success.main'
                  }
                >
                  {product.stock} adet
                </Typography>
              </Box>

              <Chip
                label={product.active ? 'Aktif' : 'Pasif'}
                color={product.active ? 'success' : 'default'}
              />

              <Stack direction="row" spacing={1}>
                <Button
                  variant="outlined"
                  disabled={saving}
                  onClick={() => handleEdit(product)}
                >
                  Düzenle
                </Button>

                {product.active && (
                  <Button
                    variant="outlined"
                    color="error"
                    disabled={saving}
                    onClick={() => handleDeactivate(product)}
                  >
                    Pasifleştir
                  </Button>
                )}
              </Stack>
            </Card>
          ))}
        </Stack>
      )}

      <Dialog
        open={open}
        onClose={() => !saving && setOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>
          {editingId !== null
            ? 'Ürünü Düzenle'
            : 'Yeni Ürün Ekle'}
        </DialogTitle>

        <DialogContent>
          <Stack spacing={3} sx={{ pt: 2 }}>
            {formError && (
              <Alert severity="error">{formError}</Alert>
            )}

            <TextField
              label="Ürün Adı"
              name="name"
              value={form.name}
              onChange={handleChange}
              fullWidth
              required
            />

            <TextField
  select
  label="Ölçü Birimi"
  name="unit"
  value={form.unit}
  onChange={handleChange}
  required
>
  <MenuItem value="g">Gram (g)</MenuItem>
  <MenuItem value="ml">Mililitre (ml)</MenuItem>
  <MenuItem value="set">Set</MenuItem>
</TextField>

<TextField
  label={`Miktar (${form.unit})`}
  name="weight"
  type="number"
  value={form.weight}
  onChange={handleChange}
  required
/>

            <TextField
              label="Fiyat (TL)"
              name="price"
              type="number"
              value={form.price}
              onChange={handleChange}
              required
            />

            <TextField
              label="Stok (adet)"
              name="stock"
              type="number"
              value={form.stock}
              onChange={handleChange}
              required
            />

            <TextField
              label="Kategori"
              name="category"
              value={form.category}
              onChange={handleChange}
            />

            <TextField
              label="Görsel Yolu"
              name="image"
              value={form.image}
              onChange={handleChange}
            />

            <TextField
              label="Ürün Açıklaması"
              name="description"
              value={form.description}
              onChange={handleChange}
              multiline
              rows={4}
            />

            <FormControlLabel
              control={
                <Switch
                  name="active"
                  checked={form.active}
                  onChange={handleChange}
                  color="success"
                />
              }
              label="Ürün satışa açık"
            />
          </Stack>
        </DialogContent>

        <DialogActions>
          <Button
            disabled={saving}
            onClick={() => setOpen(false)}
          >
            Vazgeç
          </Button>

          <Button
            variant="contained"
            color="success"
            disabled={saving}
            onClick={handleSave}
          >
            {saving ? 'Kaydediliyor...' : 'Kaydet'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}