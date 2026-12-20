
import { useState } from 'react';

import {
  Box,
  Container,
  Typography,
  TextField,
  Button,
  Alert,
  CircularProgress,
  Divider,
  IconButton,
  InputAdornment,
} from '@mui/material';

import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';

import { Link, useNavigate } from 'react-router-dom';

import useAuth from '../hooks/useAuth';

function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (!form.firstName.trim() ||
        !form.lastName.trim()) {
      setError('Ad ve soyad boş bırakılamaz.');
      return;
    }

    if (form.password.length < 8) {
      setError('Şifreniz en az 8 karakter olmalıdır.');
      return;
    }

    if (new TextEncoder().encode(form.password).length > 72) {
      setError('Şifreniz izin verilen uzunluğu aşıyor.');
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError('Girdiğiniz şifreler eşleşmiyor.');
      return;
    }

    setLoading(true);

    try {
      await register({
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
      });

      navigate('/', { replace: true });

    } catch (err) {

      if (err.response?.status === 409) {
        setError(
          'Bu e-posta adresiyle daha önce hesap oluşturulmuş.'
        );
      } else if (err.response?.status === 400) {
        setError(
          'Lütfen bilgilerinizi kontrol edin.'
        );
      } else {
        setError(
          'Kayıt sırasında bir hata oluştu. Lütfen tekrar deneyin.'
        );
      }

    } finally {
      setLoading(false);
    }
  }

  return (
    <Box
      sx={{
        bgcolor: '#FAF9F5',
        py: { xs: 5, md: 9 },
      }}
    >
      <Container maxWidth="sm">
        <Box
          sx={{
            bgcolor: '#FFFFFF',
            border: '1px solid #E5DFD0',
            borderRadius: 3,
            p: { xs: 3, md: 5 },
          }}
        >

          <Box sx={{ textAlign: 'center', mb: 4 }}>

            <Typography
              variant="overline"
              color="secondary.main"
              sx={{ letterSpacing: 4 }}
            >
              VITABERRY PREMIUM
            </Typography>

            <Typography
              variant="h3"
              sx={{
                mt: 1,
                mb: 2,
                fontSize: {
                  xs: '1.8rem',
                  md: '2.3rem',
                },
              }}
            >
              VitaBerry Ailesine Katılın
            </Typography>

            <Box
              sx={{
                width: 50,
                height: 2,
                bgcolor: '#B5A071',
                mx: 'auto',
                mb: 3,
              }}
            />

            <Typography color="text.secondary">
              Doğal lezzetlerle tanışmak için
              hesabınızı oluşturun.
            </Typography>

          </Box>

          {error && (
            <Alert severity="error" sx={{ mb: 3 }}>
              {error}
            </Alert>
          )}

          <Box
            component="form"
            onSubmit={handleSubmit}
          >

            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: {
                  xs: '1fr',
                  sm: '1fr 1fr',
                },
                gap: 2,
                mb: 3,
              }}
            >

              <TextField
                fullWidth
                required
                name="firstName"
                label="Adınız"
                value={form.firstName}
                onChange={handleChange}
                autoComplete="given-name"
              />

              <TextField
                fullWidth
                required
                name="lastName"
                label="Soyadınız"
                value={form.lastName}
                onChange={handleChange}
                autoComplete="family-name"
              />

            </Box>

            <TextField
              fullWidth
              required
              type="email"
              name="email"
              label="E-posta Adresi"
              value={form.email}
              onChange={handleChange}
              autoComplete="email"
              sx={{ mb: 3 }}
            />

            <TextField
              fullWidth
              type="tel"
              name="phone"
              label="Telefon Numarası"
              value={form.phone}
              onChange={handleChange}
              autoComplete="tel"
              sx={{ mb: 3 }}
            />

            <TextField
              fullWidth
              required
              name="password"
              label="Şifre"
              type={showPassword ? 'text' : 'password'}
              value={form.password}
              onChange={handleChange}
              autoComplete="new-password"
              helperText="En az 8 karakter olmalıdır."
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        aria-label={
                          showPassword
                            ? 'Şifreyi gizle'
                            : 'Şifreyi göster'
                        }
                        onClick={() =>
                          setShowPassword(!showPassword)
                        }
                        edge="end"
                      >
                        {showPassword
                          ? <VisibilityOffIcon />
                          : <VisibilityIcon />}
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
              sx={{ mb: 3 }}
            />

            <TextField
              fullWidth
              required
              name="confirmPassword"
              label="Şifre Tekrar"
              type={showPassword ? 'text' : 'password'}
              value={form.confirmPassword}
              onChange={handleChange}
              autoComplete="new-password"
              sx={{ mb: 3 }}
            />

            <Button
              fullWidth
              type="submit"
              variant="contained"
              size="large"
              disabled={loading}
              sx={{ py: 1.5 }}
            >
              {loading ? (
                <CircularProgress
                  size={24}
                  color="inherit"
                />
              ) : (
                'Hesap Oluştur'
              )}
            </Button>

          </Box>

          <Divider sx={{ my: 4 }} />

          <Typography
            textAlign="center"
            color="text.secondary"
          >
            Zaten hesabınız var mı?

            <Button
              component={Link}
              to="/giris"
              color="secondary"
            >
              Giriş Yap
            </Button>
          </Typography>

        </Box>
      </Container>
    </Box>
  );
}

export default Register;
