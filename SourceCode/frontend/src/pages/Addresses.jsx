
import { useState, useEffect, useRef } from 'react';

import {
  Box,
  Container,
  Typography,
  Paper,
  Button,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
  CircularProgress,
  Alert,
  Snackbar,
  Chip,
} from '@mui/material';

import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import AddIcon from '@mui/icons-material/Add';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined';
import CloseIcon from '@mui/icons-material/Close';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';

import AddressForm from '../components/AddressForm';
import useAuth from '../hooks/useAuth';

import {
  getAddresses,
  createAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
} from '../api/addressApi';

function Addresses() {
  const { user } = useAuth();

  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);
  const [formError, setFormError] = useState('');

  const [busy, setBusy] = useState(false);
  const [notification, setNotification] = useState('');

  const [deleteTarget, setDeleteTarget] = useState(null);

  const requestLock = useRef(false);

  // Load saved addresses
  useEffect(() => {
    let cancelled = false;

    async function loadAddresses() {
      try {
        setLoading(true);
        setError('');

        const data = await getAddresses();

        if (!cancelled) {
          setAddresses(data);
        }
      } catch {
        if (!cancelled) {
          setError('Adresleriniz yüklenemedi.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadAddresses();

    return () => {
      cancelled = true;
    };
  }, []);

  // Reload address list
  async function refreshAddresses() {
    try {
      const data = await getAddresses();
      setAddresses(data);
      setError('');
    } catch {
      setError(
        'Adres listesi güncellenemedi. Sayfayı yenileyiniz.'
      );
    }
  }

  // Open new address form
  function openNewAddress() {
    setEditingAddress(null);
    setFormError('');
    setFormOpen(true);
  }

  // Open edit address form
  function openEditAddress(address) {
    setEditingAddress(address);
    setFormError('');
    setFormOpen(true);
  }

  // Close address form
  function closeForm() {
    if (requestLock.current) return;

    setFormOpen(false);
    setEditingAddress(null);
    setFormError('');
  }

  // Create or update address
  async function handleSaveAddress(values) {
    if (requestLock.current) return;

    requestLock.current = true;
    setBusy(true);
    setFormError('');

    try {
      if (editingAddress) {
        await updateAddress(
          editingAddress.id,
          values
        );

        setNotification(
          'Adresiniz başarıyla güncellendi.'
        );
      } else {
        await createAddress(values);

        setNotification(
          'Yeni adresiniz başarıyla kaydedildi.'
        );
      }

      setFormOpen(false);
      setEditingAddress(null);

      await refreshAddresses();
    } catch (err) {
      const message = err.response?.data?.message;

      setFormError(
        typeof message === 'string'
          ? message
          : 'Adres kaydedilemedi. Lütfen tekrar deneyiniz.'
      );
    } finally {
      requestLock.current = false;
      setBusy(false);
    }
  }

  // Delete address
  async function handleDeleteAddress() {
    if (!deleteTarget || requestLock.current) return;

    requestLock.current = true;
    setBusy(true);
    setError('');

    try {
      await deleteAddress(deleteTarget.id);

      setDeleteTarget(null);

      setNotification(
        'Adresiniz başarıyla silindi.'
      );

      await refreshAddresses();
    } catch {
      setDeleteTarget(null);
      setError('Adres silinemedi.');
    } finally {
      requestLock.current = false;
      setBusy(false);
    }
  }

  // Set default address
  async function handleDefaultAddress(id) {
    if (requestLock.current) return;

    requestLock.current = true;
    setBusy(true);
    setError('');

    try {
      await setDefaultAddress(id);

      setNotification(
        'Varsayılan adresiniz güncellendi.'
      );

      await refreshAddresses();
    } catch {
      setError(
        'Varsayılan adres güncellenemedi.'
      );
    } finally {
      requestLock.current = false;
      setBusy(false);
    }
  }

  const sortedAddresses = [...addresses].sort(
    (a, b) =>
      Number(Boolean(b.defaultAddress)) -
      Number(Boolean(a.defaultAddress))
  );

  return (
    <Container
      maxWidth="lg"
      sx={{ pt: 5, pb: 7 }}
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
          Adreslerim
        </Typography>

        <Typography color="text.secondary">
          Kayıtlı teslimat adreslerinizi yönetin.
        </Typography>
      </Box>

      {/* Loading */}
      {loading && (
        <Box
          sx={{
            textAlign: 'center',
            py: 6,
          }}
        >
          <CircularProgress color="secondary" />

          <Typography sx={{ mt: 2 }}>
            Adresleriniz yükleniyor...
          </Typography>
        </Box>
      )}

      {/* Error */}
      {error && (
        <Alert
          severity="error"
          sx={{ mb: 3 }}
          action={
            <Button
              color="inherit"
              size="small"
              onClick={() =>
                window.location.reload()
              }
            >
              Tekrar Dene
            </Button>
          }
        >
          {error}
        </Alert>
      )}

      {!loading && (
        <>
          {/* Header actions */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 2,
              mb: 3,
            }}
          >
            <Typography
              variant="body2"
              color="text.secondary"
            >
              {addresses.length} kayıtlı adresiniz var.
            </Typography>

            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={openNewAddress}
              disabled={busy}
            >
              Yeni Adres Ekle
            </Button>
          </Box>

          {/* Address cards */}
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',
                sm: 'repeat(2, 1fr)',
                lg: 'repeat(3, 1fr)',
              },
              gap: 2.5,
            }}
          >
            {sortedAddresses.map((address) => (
              <Paper
                key={address.id}
                elevation={0}
                sx={{
                  p: 2.5,
                  minWidth: 0,
                  border: '1px solid',
                  borderColor: address.defaultAddress
                    ? 'secondary.main'
                    : '#E5DFD0',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                {/* Card title */}
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    mb: 1.5,
                  }}
                >
                  <LocationOnOutlinedIcon
                    color="secondary"
                    sx={{ fontSize: 22 }}
                  />

                  <Typography
                    sx={{
                      fontWeight: 600,
                      fontSize: '1rem',
                      overflowWrap: 'anywhere',
                    }}
                  >
                    {address.title}
                  </Typography>
                </Box>

                {address.defaultAddress && (
                  <Chip
                    icon={
                      <CheckCircleOutlinedIcon />
                    }
                    label="Varsayılan adres"
                    size="small"
                    color="secondary"
                    variant="outlined"
                    sx={{
                      alignSelf: 'flex-start',
                      mb: 1.5,
                      fontSize: '0.75rem',
                    }}
                  />
                )}

                <Divider sx={{ mb: 1.5 }} />

                {/* Address information */}
                <Box
                  sx={{
                    flexGrow: 1,
                    overflowWrap: 'anywhere',
                  }}
                >
                  <Typography
                    sx={{
                      fontWeight: 600,
                      mb: 0.8,
                    }}
                  >
                    {address.fullName}
                  </Typography>

                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ lineHeight: 1.7 }}
                  >
                    {address.neighborhood},{' '}
                    {address.addressLine}
                  </Typography>

                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ lineHeight: 1.7 }}
                  >
                    {address.postalCode
                      ? `${address.postalCode} `
                      : ''}
                    {address.district} / {address.city}
                  </Typography>

                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mt: 1 }}
                  >
                    {address.phone}
                  </Typography>
                </Box>

                <Divider sx={{ my: 1.5 }} />

                {/* Edit and delete */}
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 1,
                  }}
                >
                  <Button
                    size="small"
                    color="primary"
                    startIcon={<EditOutlinedIcon />}
                    onClick={() =>
                      openEditAddress(address)
                    }
                    disabled={busy}
                  >
                    Düzenle
                  </Button>

                  <Button
                    size="small"
                    color="error"
                    startIcon={<DeleteOutlineIcon />}
                    onClick={() =>
                      setDeleteTarget(address)
                    }
                    disabled={busy}
                  >
                    Sil
                  </Button>
                </Box>

                {!address.defaultAddress && (
                  <Button
                    fullWidth
                    size="small"
                    variant="outlined"
                    color="secondary"
                    onClick={() =>
                      handleDefaultAddress(address.id)
                    }
                    disabled={busy}
                    sx={{ mt: 1.5 }}
                  >
                    Varsayılan Yap
                  </Button>
                )}
              </Paper>
            ))}

            {/* Add new address card */}
            <Paper
              component="button"
              type="button"
              elevation={0}
              onClick={openNewAddress}
              disabled={busy}
              sx={{
                fontFamily: 'inherit',
                bgcolor: 'transparent',
                border: '1px dashed #B5A071',
                minHeight: 230,
                p: 3,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                gap: 1.5,
                cursor: busy ? 'default' : 'pointer',
                transition: 'all 0.2s ease',
                '&:hover': {
                  bgcolor: 'rgba(181, 160, 113, 0.06)',
                  borderColor: 'secondary.main',
                },
              }}
            >
              <Box
                sx={{
                  width: 46,
                  height: 46,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '1px solid #B5A071',
                  borderRadius: '50%',
                }}
              >
                <AddIcon color="secondary" />
              </Box>

              <Typography
                sx={{
                  color: 'primary.main',
                  fontWeight: 600,
                }}
              >
                Yeni Adres Ekle
              </Typography>

              <Typography
                variant="body2"
                color="text.secondary"
              >
                Yeni bir teslimat adresi oluşturun.
              </Typography>
            </Paper>
          </Box>
        </>
      )}

      {/* Address form dialog */}
      <Dialog
        open={formOpen}
        onClose={closeForm}
        fullWidth
        maxWidth="sm"
        disableEscapeKeyDown={busy}
        slotProps={{
          paper: {
            sx: {
              borderRadius: 2,
              border: '1px solid #E5DFD0',
            },
          },
        }}
      >
        <DialogTitle
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            px: 3,
            py: 2,
          }}
        >
          <Typography
            component="span"
            variant="h3"
            sx={{ fontSize: '1.4rem' }}
          >
            {editingAddress
              ? 'Adresi Düzenle'
              : 'Yeni Adres Ekle'}
          </Typography>

          <IconButton
            aria-label="Kapat"
            onClick={closeForm}
            disabled={busy}
            size="small"
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <Divider />

        <DialogContent sx={{ p: 3 }}>
          {formOpen && (
            <AddressForm
              key={editingAddress?.id || 'new'}
              initialValues={
                editingAddress || {
                  fullName:
                    `${user?.firstName || ''} ${user?.lastName || ''}`.trim(),
                  defaultAddress:
                    addresses.length === 0,
                }
              }
              onSubmit={handleSaveAddress}
              onCancel={closeForm}
              submitting={busy}
              error={formError}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => {
          if (!busy) setDeleteTarget(null);
        }}
        maxWidth="xs"
        fullWidth
        disableEscapeKeyDown={busy}
      >
        <DialogTitle>
          Adresi Sil
        </DialogTitle>

        <DialogContent>
          <Typography variant="body2">
            "{deleteTarget?.title}" adresini silmek
            istediğinizden emin misiniz?
          </Typography>

          <Box
            sx={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: 1.5,
              mt: 3,
            }}
          >
            <Button
              variant="outlined"
              onClick={() => setDeleteTarget(null)}
              disabled={busy}
            >
              Vazgeç
            </Button>

            <Button
              variant="contained"
              color="error"
              onClick={handleDeleteAddress}
              disabled={busy}
            >
              {busy ? 'Siliniyor...' : 'Sil'}
            </Button>
          </Box>
        </DialogContent>
      </Dialog>

      {/* Success notification */}
      <Snackbar
        open={Boolean(notification)}
        autoHideDuration={3000}
        onClose={() => setNotification('')}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'center',
        }}
      >
        <Alert
          severity="success"
          variant="filled"
          onClose={() => setNotification('')}
        >
          {notification}
        </Alert>
      </Snackbar>
    </Container>
  );
}

export default Addresses;
