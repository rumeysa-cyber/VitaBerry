
import { useState } from 'react';

import {
  Box,
  Typography,
  TextField,
  Button,
  Checkbox,
  FormControlLabel,
  Stack,
  Alert,
  CircularProgress,
} from '@mui/material';

function AddressForm({
  initialValues = {},
  onSubmit,
  onCancel,
  submitting = false,
  error = '',
}) {
  const [form, setForm] = useState({
    title: initialValues.title || '',
    fullName: initialValues.fullName || '',
    phone: initialValues.phone || '',
    city: initialValues.city || '',
    district: initialValues.district || '',
    neighborhood: initialValues.neighborhood || '',
    addressLine: initialValues.addressLine || '',
    postalCode: initialValues.postalCode || '',
    defaultAddress: initialValues.defaultAddress || false,
  });

  function handleChange(event) {
    const { name, value, checked, type } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === 'checkbox' ? checked : value,
    }));
  }

  const formValid = [
    form.title,
    form.fullName,
    form.phone,
    form.city,
    form.district,
    form.neighborhood,
    form.addressLine,
  ].every((value) => value.trim().length > 0);

  function handleSubmit(event) {
    event.preventDefault();

    if (!formValid || submitting) return;

    onSubmit({
      title: form.title.trim(),
      fullName: form.fullName.trim(),
      phone: form.phone.trim(),
      city: form.city.trim(),
      district: form.district.trim(),
      neighborhood: form.neighborhood.trim(),
      addressLine: form.addressLine.trim(),
      postalCode: form.postalCode.trim(),
      defaultAddress: form.defaultAddress,
    });
  }

  return (
    <Box component="form" onSubmit={handleSubmit}>
      <Stack spacing={2}>

        {error && (
          <Alert severity="error">
            {error}
          </Alert>
        )}

        <TextField
          fullWidth
          required
          size="small"
          label="Adres Başlığı"
          placeholder="Ev, İş, Yazlık vb."
          name="title"
          value={form.title}
          onChange={handleChange}
          disabled={submitting}
        />

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              sm: '1fr 1fr',
            },
            gap: 2,
          }}
        >
          <TextField
            fullWidth
            required
            size="small"
            label="Ad Soyad"
            name="fullName"
            autoComplete="name"
            value={form.fullName}
            onChange={handleChange}
            disabled={submitting}
          />

          <TextField
            fullWidth
            required
            size="small"
            label="Telefon Numarası"
            name="phone"
            type="tel"
            autoComplete="tel"
            placeholder="05XX XXX XX XX"
            value={form.phone}
            onChange={handleChange}
            disabled={submitting}
          />
        </Box>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              sm: '1fr 1fr',
            },
            gap: 2,
          }}
        >
          <TextField
            fullWidth
            required
            size="small"
            label="İl"
            name="city"
            value={form.city}
            onChange={handleChange}
            disabled={submitting}
          />

          <TextField
            fullWidth
            required
            size="small"
            label="İlçe"
            name="district"
            value={form.district}
            onChange={handleChange}
            disabled={submitting}
          />
        </Box>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              sm: '2fr 1fr',
            },
            gap: 2,
          }}
        >
          <TextField
            fullWidth
            required
            size="small"
            label="Mahalle"
            name="neighborhood"
            value={form.neighborhood}
            onChange={handleChange}
            disabled={submitting}
          />

          <TextField
            fullWidth
            size="small"
            label="Posta Kodu"
            name="postalCode"
            autoComplete="postal-code"
            value={form.postalCode}
            onChange={handleChange}
            disabled={submitting}
          />
        </Box>

        <TextField
          fullWidth
          required
          multiline
          rows={3}
          size="small"
          label="Açık Adres"
          placeholder="Sokak, bina no, kat ve daire no"
          name="addressLine"
          value={form.addressLine}
          onChange={handleChange}
          disabled={submitting}
        />

        <FormControlLabel
          control={
            <Checkbox
              color="secondary"
              size="small"
              name="defaultAddress"
              checked={form.defaultAddress}
              onChange={handleChange}
              disabled={submitting}
            />
          }
          label={
            <Typography variant="body2">
              Varsayılan teslimat adresim olarak kaydet
            </Typography>
          }
        />

        <Box
          sx={{
            display: 'flex',
            justifyContent: 'flex-end',
            alignItems: 'center',
            gap: 1.5,
            pt: 1,
          }}
        >
          <Button
            type="button"
            variant="outlined"
            onClick={onCancel}
            disabled={submitting}
          >
            Vazgeç
          </Button>

          <Button
            type="submit"
            variant="contained"
            disabled={!formValid || submitting}
            startIcon={
              submitting ? (
                <CircularProgress
                  size={16}
                  color="inherit"
                />
              ) : null
            }
          >
            {submitting
              ? 'Kaydediliyor...'
              : 'Adresi Kaydet'}
          </Button>
        </Box>
      </Stack>
    </Box>
  );
}

export default AddressForm;
