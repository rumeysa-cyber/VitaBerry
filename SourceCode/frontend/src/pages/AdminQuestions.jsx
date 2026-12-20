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

import AdminNavigation from '../components/AdminNavigation';

import {
  getAllQuestions,
  answerQuestion,
  deleteQuestion,
  deleteQuestionAnswer,
} from '../api/questionApi';

export default function AdminQuestions() {
  const [questions, setQuestions] = useState([]);
  const [filter, setFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [formError, setFormError] = useState('');

  const [selectedQuestion, setSelectedQuestion] =
    useState(null);

  const [answer, setAnswer] = useState('');

  useEffect(() => {
    let active = true;

    getAllQuestions()
      .then((data) => {
        if (active) setQuestions(data);
      })
      .catch(() => {
        if (active) {
          setError('Sorular yüklenemedi.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleOpen = (question) => {
    setSelectedQuestion(question);
    setAnswer(question.answer || '');
    setFormError('');
  };

  const handleClose = () => {
    if (saving) return;

    setSelectedQuestion(null);
    setAnswer('');
    setFormError('');
  };


  const handleSave = async () => {
    if (
      !selectedQuestion ||
      !answer.trim() ||
      answer.trim().length > 2000
    ) {
      setFormError(
        'Cevap boş olamaz ve en fazla 2000 karakter olabilir.'
      );
      return;
    }

    try {
      setSaving(true);
      setError('');
      setSuccess('');
      setFormError('');

      const updatedQuestion = await answerQuestion(
        selectedQuestion.id,
        answer.trim()
      );

      setQuestions((previous) =>
        previous.map((question) =>
          question.id === updatedQuestion.id
            ? updatedQuestion
            : question
        )
      );

      setSuccess('Cevabınız başarıyla yayınlandı.');

      setSelectedQuestion(null);
      setAnswer('');
    } catch {
      setFormError('Cevap kaydedilemedi.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteQuestion = async (id) => {
  if (!window.confirm(
    'Bu soru ve varsa cevabı tamamen silinecek. Emin misiniz?'
  )) {
    return;
  }

  try {
    setSaving(true);
    setError('');
    setSuccess('');

    await deleteQuestion(id);

    setQuestions((previous) =>
      previous.filter((question) => question.id !== id)
    );

    setSuccess('Soru başarıyla silindi.');
  } catch {
    setError('Soru silinemedi.');
  } finally {
    setSaving(false);
  }
};

const handleDeleteAnswer = async (id) => {
  if (!window.confirm(
    'Bu sorunun cevabı silinsin mi?'
  )) {
    return;
  }

  try {
    setSaving(true);
    setError('');
    setSuccess('');

    const updatedQuestion =
      await deleteQuestionAnswer(id);

    setQuestions((previous) =>
      previous.map((question) =>
        question.id === id ? updatedQuestion : question
      )
    );

    setSuccess('Cevap başarıyla silindi.');
  } catch {
    setError('Cevap silinemedi.');
  } finally {
    setSaving(false);
  }
};

  const answeredCount = questions.filter(
    (question) => Boolean(question.answer)
  ).length;

  const pendingCount = questions.length - answeredCount;

  const filteredQuestions = questions.filter((question) => {
    if (filter === 'PENDING') {
      return !question.answer;
    }

    if (filter === 'ANSWERED') {
      return Boolean(question.answer);
    }

    return true;
  });

  return (
    <Container maxWidth="lg" sx={{ py: 6 }}>
      <AdminNavigation />

      <Typography variant="h3" sx={{ mb: 1 }}>
        Soru ve Cevap Yönetimi
      </Typography>

      <Typography color="text.secondary" sx={{ mb: 4 }}>
        Müşterilerin ürünler hakkında sorduğu soruları yönetin.
      </Typography>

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
            label: 'Toplam Soru',
            value: questions.length,
            color: 'text.primary',
          },
          {
            label: 'Cevap Bekleyen',
            value: pendingCount,
            color: 'warning.main',
          },
          {
            label: 'Cevaplanan',
            value: answeredCount,
            color: 'success.main',
          },
        ].map((item) => (
          <Card
            key={item.label}
            variant="outlined"
            sx={{ p: 3, borderRadius: 3 }}
          >
            <Typography color="text.secondary">
              {item.label}
            </Typography>

            <Typography
              variant="h4"
              color={item.color}
              sx={{ mt: 1 }}
            >
              {item.value}
            </Typography>
          </Card>
        ))}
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

      <TextField
        select
        label="Soru Durumu"
        value={filter}
        onChange={(event) => setFilter(event.target.value)}
        sx={{ minWidth: 220, mb: 3 }}
      >
        <MenuItem value="ALL">Tüm Sorular</MenuItem>
        <MenuItem value="PENDING">Cevap Bekleyen</MenuItem>
        <MenuItem value="ANSWERED">Cevaplanan</MenuItem>
      </TextField>

      {loading ? (
        <Box sx={{ textAlign: 'center', py: 6 }}>
          <CircularProgress />
        </Box>
      ) : (
        <Stack spacing={3}>
          {filteredQuestions.length === 0 && (
            <Alert severity="info">
              Gösterilecek soru bulunmuyor.
            </Alert>
          )}

          {filteredQuestions.map((item) => (
            <Card
              key={item.id}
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
                  <Typography variant="h6">
                    {item.productName}
                  </Typography>

                  <Typography
                    variant="caption"
                    color="text.secondary"
                  >
                    Ürün #{item.productId}
                    {' — '}
                    {new Date(item.createdAt)
                      .toLocaleDateString('tr-TR')}
                  </Typography>
                </Box>

                <Chip
                  label={
                    item.answer
                      ? 'Cevaplandı'
                      : 'Cevap Bekliyor'
                  }
                  color={
                    item.answer ? 'success' : 'warning'
                  }
                />
              </Stack>

              <Divider sx={{ my: 2 }} />

              <Typography fontWeight={600} sx={{ mb: 1 }}>
                Müşteri Sorusu
              </Typography>

              <Typography sx={{ whiteSpace: 'pre-wrap' }}>
                {item.question}
              </Typography>

              {item.answer && (
                <Box
                  sx={{
                    bgcolor: '#F0F3ED',
                    p: 2,
                    mt: 3,
                    borderRadius: 2,
                  }}
                >
                  <Typography
                    fontWeight={600}
                    color="success.main"
                    sx={{ mb: 1 }}
                  >
                    VitaBerry Cevabı
                  </Typography>

                  <Typography
                    sx={{ whiteSpace: 'pre-wrap' }}
                  >
                    {item.answer}
                  </Typography>
                </Box>
              )}

             <Box
  sx={{
    display: 'flex',
    flexWrap: 'wrap',
    gap: 2,
    mt: 3,
  }}
>
  <Button
    variant={item.answer ? 'outlined' : 'contained'}
    color="success"
    disabled={saving}
    onClick={() => handleOpen(item)}
  >
    {item.answer ? 'Cevabı Düzenle' : 'Cevapla'}
  </Button>

  {item.answer && (
    <Button
      variant="outlined"
      color="warning"
      disabled={saving}
      onClick={() => handleDeleteAnswer(item.id)}
    >
      Cevabı Sil
    </Button>
  )}

  <Button
    variant="outlined"
    color="error"
    disabled={saving}
    onClick={() => handleDeleteQuestion(item.id)}
  >
    Soruyu Sil
  </Button>
</Box>
            </Card>
          ))}
        </Stack>
      )}

      <Dialog
        open={Boolean(selectedQuestion)}
        onClose={handleClose}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Müşteri Sorusunu Cevapla</DialogTitle>

        <DialogContent>
          <Typography fontWeight={600} sx={{ mb: 2 }}>
            {selectedQuestion?.question}
          </Typography>

          {formError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {formError}
            </Alert>
          )}

          <TextField
            label="Cevabınız"
            value={answer}
            onChange={(event) =>
              setAnswer(event.target.value)
            }
            multiline
            rows={5}
            fullWidth
            disabled={saving}
            helperText={`${answer.length}/2000`}
            sx={{ mt: 1 }}
          />
        </DialogContent>

        <DialogActions>
          <Button
            onClick={handleClose}
            disabled={saving}
          >
            Vazgeç
          </Button>

          <Button
            variant="contained"
            color="success"
            disabled={
              saving ||
              !answer.trim() ||
              answer.length > 2000
            }
            onClick={handleSave}
          >
            {saving ? 'Kaydediliyor...' : 'Cevabı Yayınla'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}