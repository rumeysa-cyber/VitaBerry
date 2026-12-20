import { useState, useRef, useEffect } from 'react';
import { formatProductQuantity } from '../utils/productDisplay';

import {
  Box,
  Paper,
  TextField,
  IconButton,
  Typography,
  List,
  ListItemButton,
  ListItemText,
  Button,
  CircularProgress,
} from '@mui/material';

import SearchIcon from '@mui/icons-material/Search';

import { useNavigate } from 'react-router-dom';
import { getProducts } from '../api/productApi';

export default function ProductSearch({ onOpen }) {
  const navigate = useNavigate();

  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const wrapperRef = useRef(null);
  const inputRef = useRef(null);
  const closeTimer = useRef(null);
  const pinned = useRef(false);

  function cancelClose() {
    clearTimeout(closeTimer.current);
  }

  function openSearch() {
    cancelClose();
    onOpen?.();
    setOpen(true);
  }

  function closeSearch() {
    cancelClose();
    pinned.current = false;
    setOpen(false);
    setSearch('');
  }

  function scheduleClose() {
  cancelClose();

  if (pinned.current) return;

  closeTimer.current = setTimeout(() => {
    if (!pinned.current) {
      setOpen(false);
      setSearch('');
    }
  }, 1000);
}

  function pinSearch() {
    cancelClose();
    pinned.current = true;
  }

  function handleSearchClick() {
    pinSearch();
    openSearch();

    requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
  }

  useEffect(() => {
    return () => clearTimeout(closeTimer.current);
  }, []);

  useEffect(() => {
    if (!open) return;

    let active = true;

    setLoading(true);
    setError('');

    getProducts()
      .then((data) => {
        if (active) setProducts(data);
      })
      .catch(() => {
        if (active) setError('Ürünler yüklenemedi.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    function handleOutsideClick(event) {
      if (!wrapperRef.current?.contains(event.target)) {
        clearTimeout(closeTimer.current);
        pinned.current = false;
        setOpen(false);
        setSearch('');
      }
    }

    document.addEventListener(
      'pointerdown',
      handleOutsideClick
    );

    return () => {
      active = false;

      document.removeEventListener(
        'pointerdown',
        handleOutsideClick
      );
    };
  }, [open]);

  const results = search.trim()
    ? products.filter((product) =>
        `${product.name} ${product.weight} ${product.description ?? ''}`
          .toLocaleLowerCase('tr-TR')
          .includes(
            search.trim().toLocaleLowerCase('tr-TR')
          )
      )
    : [];

  function handleSubmit(event) {
    event.preventDefault();

    if (!search.trim()) return;

    const query = search.trim();

    closeSearch();

    navigate(
      `/urunler?q=${encodeURIComponent(query)}`
    );
  }

  return (
    <Box
      ref={wrapperRef}
      onMouseEnter={openSearch}
      onMouseLeave={scheduleClose}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          closeSearch();
        }
      }}
      sx={{
        position: 'relative',
        display: 'flex',
      }}
    >
      <IconButton
        aria-label="Ara"
        aria-expanded={open}
        color="primary"
        onClick={handleSearchClick}
        sx={{ width: 40, height: 40 }}
      >
        <SearchIcon sx={{ fontSize: 23 }} />
      </IconButton>

      {open && (
        <Paper
          elevation={4}
          sx={{
            position: 'absolute',
            top: '100%',
            right: { xs: -80, sm: 0 },
            width: 340,
            maxWidth: 'calc(100vw - 32px)',
            p: 2,
            zIndex: 1500,
            borderRadius: 2,
            border: '1px solid #E5DFD0',
          }}
        >
          <Box component="form" onSubmit={handleSubmit}>
            <TextField
              inputRef={inputRef}
              fullWidth
              size="small"
              placeholder="Ürün ara..."
              value={search}
              onFocus={pinSearch}
              onClick={pinSearch}
              onChange={(event) =>
                setSearch(event.target.value)
              }
            />

            {loading ? (
              <Box sx={{ textAlign: 'center', py: 2 }}>
                <CircularProgress size={24} />
              </Box>
            ) : error ? (
              <Typography
                color="error"
                sx={{ mt: 2 }}
              >
                {error}
              </Typography>
            ) : search.trim() ? (
              <>
                {results.length > 0 ? (
                  <List sx={{ py: 0, mt: 1 }}>
                    {results.slice(0, 5).map((product) => (
                      <ListItemButton
                        key={product.id}
                        divider
                        onClick={() => {
                          closeSearch();
                          navigate(`/urunler/${product.id}`);
                        }}
                      >
                        <ListItemText
                          secondary={
  formatProductQuantity(
    product.weight,
    product.unit
  )
}
                        />

                        <Typography
                          sx={{
                            ml: 2,
                            fontWeight: 600,
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {Number(product.price)
                            .toLocaleString('tr-TR', {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                          {' TL'}
                        </Typography>
                      </ListItemButton>
                    ))}
                  </List>
                ) : (
                  <Typography
                    color="text.secondary"
                    sx={{ py: 2 }}
                  >
                    Ürün bulunamadı.
                  </Typography>
                )}

                <Button
                  type="submit"
                  fullWidth
                  variant="outlined"
                  sx={{ mt: 2 }}
                >
                  Tüm Sonuçları Gör
                </Button>
              </>
            ) : (
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mt: 2 }}
              >
                Aramak istediğiniz ürünü yazınız.
              </Typography>
            )}
          </Box>
        </Paper>
      )}
    </Box>
  );
}