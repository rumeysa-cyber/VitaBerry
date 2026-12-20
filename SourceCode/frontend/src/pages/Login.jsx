
import { useState } from 'react';

import {
  Box,
  Container,
  Typography,
  TextField,
  Button,
  Alert,
  CircularProgress,
  InputAdornment,
  IconButton,
  Divider,
} from '@mui/material';

import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';

import { Link, useNavigate } from 'react-router-dom';

import useAuth from '../hooks/useAuth';

function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();

    setError('');
    setLoading(true);

    try {
      const user = await login({
        email: email.trim(),
        password,
      });

      if (user.role === 'ADMIN') {
        navigate('/admin', { replace: true });
      } else {
        navigate('/', { replace: true });
      }

    } catch (err) {
      if (err.response?.status === 401 ||
          err.response?.status === 403) {

        setError('E-posta adresiniz veya şifreniz hatalı.');

      } else {
        setError(
          'Giriş yapılırken bir hata oluştu. Lütfen tekrar deneyin.'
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
                  xs: '2rem',
                  md: '2.5rem',
                },
              }}
            >
              Hoş Geldiniz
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
              Hesabınıza giriş yaparak
              alışverişinize devam edin.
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

            <TextField
              fullWidth
              required
              type="email"
              label="E-posta Adresi"
              value={email}
              autoComplete="email"
              onChange={(event) =>
                setEmail(event.target.value)
              }
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <EmailOutlinedIcon
                        color="secondary"
                      />
                    </InputAdornment>
                  ),
                },
              }}
              sx={{ mb: 3 }}
            />

            <TextField
              fullWidth
              required
              label="Şifre"
              type={showPassword ? 'text' : 'password'}
              value={password}
              autoComplete="current-password"
              onChange={(event) =>
                setPassword(event.target.value)
              }
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockOutlinedIcon
                        color="secondary"
                      />
                    </InputAdornment>
                  ),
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
                'Giriş Yap'
              )}
            </Button>

          </Box>

          <Divider sx={{ my: 4 }} />

          <Typography
            sx={{ textAlign: 'center' }}
            color="text.secondary"
          >
            Henüz hesabınız yok mu?

            <Button
              component={Link}
              to="/kayit"
              color="secondary"
            >
              Hesap Oluştur
            </Button>
          </Typography>

        </Box>
      </Container>
    </Box>
  );
}

export default Login;
