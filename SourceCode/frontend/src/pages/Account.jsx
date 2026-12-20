import { useEffect, useState } from 'react';

import {
  Link,
  useNavigate,
} from 'react-router-dom';

import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CircularProgress,
  Container,
  Stack,
  TextField,
  Typography,
} from '@mui/material';

import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import LogoutIcon from '@mui/icons-material/Logout';

import useAuth from '../hooks/useAuth';

import {
  getProfile,
  updateProfile,
  changePassword,
} from '../api/userApi';

export default function Account() {
  const navigate = useNavigate();

  const {
    user,
    logout,
    updateSessionProfile,
  } = useAuth();

  const [profile, setProfile] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
  });

  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profileLoaded, setProfileLoaded] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [error, setError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    let active = true;

    getProfile()
      .then((data) => {
        if (active) {
          setProfile({
            ...data,
            phone: data.phone ?? '',
          });

          setProfileLoaded(true);
        }
      })
      .catch(() => {
        if (active) {
          setError('Hesap bilgileri yüklenemedi.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleProfileChange = (event) => {
    const { name, value } = event.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handlePasswordChange = (event) => {
    const { name, value } = event.target;

    setPasswords((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSaveProfile = async (event) => {
    event.preventDefault();

    setError('');
    setSuccess('');

    if (
      !profile.firstName.trim() ||
      !profile.lastName.trim() ||
      profile.firstName.trim().length > 100 ||
      profile.lastName.trim().length > 100 ||
      profile.phone.length > 30
    ) {
      setError('Lütfen geçerli kişisel bilgiler giriniz.');
      return;
    }

    try {
      setSaving(true);

      const updatedProfile = await updateProfile({
        firstName: profile.firstName.trim(),
        lastName: profile.lastName.trim(),
        phone: profile.phone.trim(),
      });

      setProfile({
        ...updatedProfile,
        phone: updatedProfile.phone ?? '',
      });

      updateSessionProfile(updatedProfile);

      setSuccess('Kişisel bilgileriniz güncellendi.');
    } catch {
      setError('Bilgileriniz güncellenemedi.');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (event) => {
    event.preventDefault();

    setPasswordError('');

    if (!passwords.currentPassword.trim()) {
      setPasswordError('Mevcut şifrenizi giriniz.');
      return;
    }

    if (passwords.newPassword.length < 8) {
      setPasswordError(
        'Yeni şifreniz en az 8 karakter olmalıdır.'
      );
      return;
    }

    if (
      new TextEncoder()
        .encode(passwords.newPassword).length > 72
    ) {
      setPasswordError('Yeni şifreniz çok uzun.');
      return;
    }

    if (
      passwords.newPassword !== passwords.confirmPassword
    ) {
      setPasswordError('Yeni şifreler eşleşmiyor.');
      return;
    }

    if (
      passwords.currentPassword === passwords.newPassword
    ) {
      setPasswordError(
        'Yeni şifre mevcut şifreden farklı olmalıdır.'
      );
      return;
    }

    try {
      setSaving(true);

      await changePassword({
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });

      window.alert(
        'Şifreniz değiştirildi. Yeni şifrenizle tekrar giriş yapınız.'
      );

      logout();
      navigate('/giris', { replace: true });
    } catch {
      setPasswordError(
        'Şifre değiştirilemedi. Mevcut şifrenizi kontrol ediniz.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/', { replace: true });
  };

  return (
    <Container maxWidth="md" sx={{ py: 6 }}>
      <Typography
        variant="h3"
        textAlign="center"
        sx={{ mb: 4 }}
      >
        Hesabım
      </Typography>

      <Card
        variant="outlined"
        sx={{ p: 3, borderRadius: 3, mb: 3 }}
      >
        <Stack
          direction="row"
          spacing={2}
          alignItems="center"
        >
          <Avatar
  sx={{
    width: 64,
    height: 64,
    bgcolor: '#49654D',
    fontSize: 26,
  }}
>
  {user?.firstName?.charAt(0)?.toUpperCase()}
  {user?.lastName?.charAt(0)?.toUpperCase()}
</Avatar>

          <Box>
            <Typography variant="h5">
              Hoş geldiniz, {user?.firstName}
            </Typography>

            <Typography color="text.secondary">
              {user?.email}
            </Typography>
          </Box>
        </Stack>
      </Card>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            sm: '1fr 1fr',
          },
          gap: 2,
          mb: 4,
        }}
      >
        <Button
          component={Link}
          to="/siparislerim"
          variant="outlined"
          startIcon={<ShoppingBagOutlinedIcon />}
          sx={{ py: 2 }}
        >
          Siparişlerim
        </Button>

        <Button
          component={Link}
          to="/adreslerim"
          variant="outlined"
          startIcon={<LocationOnOutlinedIcon />}
          sx={{ py: 2 }}
        >
          Adreslerim
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" sx={{ mb: 3 }}>
          {success}
        </Alert>
      )}

      {loading ? (
        <Box sx={{ textAlign: 'center', py: 6 }}>
          <CircularProgress />
        </Box>
      ) : profileLoaded && (
        <Card
          variant="outlined"
          sx={{ p: 3, borderRadius: 3, mb: 3 }}
        >
          <Typography variant="h5" sx={{ mb: 3 }}>
            Kişisel Bilgilerim
          </Typography>

          <Box
            component="form"
            onSubmit={handleSaveProfile}
          >
            <Stack spacing={3}>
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
                  label="Ad"
                  name="firstName"
                  value={profile.firstName}
                  onChange={handleProfileChange}
                  required
                />

                <TextField
                  label="Soyad"
                  name="lastName"
                  value={profile.lastName}
                  onChange={handleProfileChange}
                  required
                />
              </Box>

              <TextField
                label="E-posta Adresi"
                value={profile.email}
                disabled
                helperText="E-posta adresi değiştirilemez."
              />

              <TextField
                label="Telefon Numarası"
                name="phone"
                type="tel"
                value={profile.phone}
                onChange={handleProfileChange}
              />

              <Button
                type="submit"
                variant="contained"
                disabled={saving}
                sx={{ alignSelf: 'flex-start' }}
              >
                Bilgilerimi Kaydet
              </Button>
            </Stack>
          </Box>
        </Card>
      )}

      <Card
        variant="outlined"
        sx={{ p: 3, borderRadius: 3, mb: 3 }}
      >
        <Stack
          direction="row"
          spacing={2}
          alignItems="center"
          justifyContent="space-between"
        >
          <Typography variant="h5">
            Hesap Güvenliği
          </Typography>

          <Button
            variant="outlined"
            startIcon={<LockOutlinedIcon />}
            disabled={saving}
            onClick={() =>
              setShowPasswordForm((previous) => !previous)
            }
          >
            {showPasswordForm
              ? 'Kapat'
              : 'Şifre Değiştir'}
          </Button>
        </Stack>

        {showPasswordForm && (
          <Box
            component="form"
            onSubmit={handleChangePassword}
            sx={{ mt: 3 }}
          >
            <Stack spacing={3}>
              {passwordError && (
                <Alert severity="error">
                  {passwordError}
                </Alert>
              )}

              <TextField
                label="Mevcut Şifre"
                name="currentPassword"
                type="password"
                autoComplete="current-password"
                value={passwords.currentPassword}
                onChange={handlePasswordChange}
                required
              />

              <TextField
                label="Yeni Şifre"
                name="newPassword"
                type="password"
                autoComplete="new-password"
                value={passwords.newPassword}
                onChange={handlePasswordChange}
                required
                helperText="En az 8 karakter"
              />

              <TextField
                label="Yeni Şifre Tekrar"
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                value={passwords.confirmPassword}
                onChange={handlePasswordChange}
                required
              />

              <Button
                type="submit"
                variant="contained"
                disabled={saving}
                sx={{ alignSelf: 'flex-start' }}
              >
                Şifreyi Güncelle
              </Button>
            </Stack>
          </Box>
        )}
      </Card>

      <Button
        variant="outlined"
        color="error"
        startIcon={<LogoutIcon />}
        onClick={handleLogout}
        disabled={saving}
      >
        Çıkış Yap
      </Button>
    </Container>
  );
}