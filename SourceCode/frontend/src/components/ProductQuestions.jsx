import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import {
  Alert,
  Box,
  Button,
  Card,
  CircularProgress,
  Divider,
  Stack,
  TextField,
  Typography,
} from '@mui/material';

import useAuth from '../hooks/useAuth';

import {
  getProductQuestions,
  askQuestion,
} from '../api/questionApi';

export default function ProductQuestions({ productId }) {
  const { user, isCustomer } = useAuth();

  const [questions, setQuestions] = useState([]);
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (!productId) return;

    let active = true;

    setLoading(true);
    setError('');
    setSuccess('');
    setQuestion('');

    getProductQuestions(productId)
      .then((data) => {
        if (active) {
          setQuestions(data);
        }
      })
      .catch(() => {
        if (active) {
          setError('Ürün soruları yüklenemedi.');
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
  }, [productId]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!question.trim()) {
      setError('Lütfen sorunuzu yazınız.');
      return;
    }

    if (question.trim().length > 1000) {
      setError('Sorunuz en fazla 1000 karakter olabilir.');
      return;
    }

    try {
      setSending(true);
      setError('');
      setSuccess('');

      await askQuestion(productId, question.trim());

      setQuestion('');

      setSuccess(
        'Sorunuz başarıyla gönderildi. Cevaplandığında bu sayfada yayınlanacaktır.'
      );
    } catch {
      setError('Sorunuz gönderilemedi. Lütfen tekrar deneyiniz.');
    } finally {
      setSending(false);
    }
  };

  return (
    <Box sx={{ mt: 6, mb: 6 }}>
      <Divider sx={{ mb: 4 }} />

      <Typography variant="h4" sx={{ mb: 1 }}>
        Ürün Soru ve Cevapları
      </Typography>

      <Typography color="text.secondary" sx={{ mb: 4 }}>
        Ürünümüzle ilgili merak ettiklerinizi bize sorabilirsiniz.
      </Typography>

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

      {isCustomer && (
        <Card
          variant="outlined"
          sx={{
            p: 3,
            mb: 4,
            borderRadius: 3,
          }}
        >
          <Box component="form" onSubmit={handleSubmit}>
            <TextField
              label="Sorunuz"
              placeholder="Ürün hakkında ne öğrenmek istiyorsunuz?"
              value={question}
              onChange={(event) =>
                setQuestion(event.target.value)
              }
              multiline
              rows={3}
              fullWidth
              disabled={sending}
              helperText={`${question.length}/1000`}
            />

            <Button
              type="submit"
              variant="contained"
              disabled={
                sending ||
                !question.trim() ||
                question.length > 1000
              }
              sx={{ mt: 2 }}
            >
              {sending ? 'Gönderiliyor...' : 'Soru Sor'}
            </Button>
          </Box>
        </Card>
      )}

      {!user && (
        <Alert
          severity="info"
          sx={{ mb: 4 }}
          action={
            <Button
              component={Link}
              to="/giris"
              size="small"
            >
              Giriş Yap
            </Button>
          }
        >
          Soru sorabilmek için giriş yapmalısınız.
        </Alert>
      )}

      <Typography variant="h6" sx={{ mb: 2 }}>
        Cevaplanan Sorular ({questions.length})
      </Typography>

      {loading ? (
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <CircularProgress />
        </Box>
      ) : questions.length === 0 ? (
        <Typography color="text.secondary">
          Henüz cevaplanmış soru bulunmuyor.
        </Typography>
      ) : (
        <Stack spacing={2}>
          {questions.map((item) => (
            <Card
              key={item.id}
              variant="outlined"
              sx={{ p: 3, borderRadius: 3 }}
            >
              <Typography fontWeight={600}>
                Soru: {item.question}
              </Typography>

              <Typography
                variant="caption"
                color="text.secondary"
              >
                {new Date(item.createdAt)
                  .toLocaleDateString('tr-TR')}
              </Typography>

              <Box
                sx={{
                  mt: 2,
                  p: 2,
                  bgcolor: '#F0F3ED',
                  borderRadius: 2,
                }}
              >
                <Typography
                  fontWeight={600}
                  sx={{ color: '#49654D', mb: 1 }}
                >
                  VitaBerry
                </Typography>

                <Typography sx={{ whiteSpace: 'pre-wrap' }}>
                  {item.answer}
                </Typography>
              </Box>
            </Card>
          ))}
        </Stack>
      )}
    </Box>
  );
}