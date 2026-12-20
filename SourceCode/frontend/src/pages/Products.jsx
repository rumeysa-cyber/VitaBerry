
import { useState, useEffect } from 'react';

import {
  Box,
  Container,
  Typography,
  TextField,
  MenuItem,
  InputAdornment,
  FormControlLabel,
  Checkbox,
  Button,
  CircularProgress,
  Alert,
} from '@mui/material';

import SearchIcon from '@mui/icons-material/Search';

import ProductCard from '../components/ProductCard';
import { getProducts } from '../api/productApi';
import { useSearchParams } from 'react-router-dom';


function Products() {
  const [searchParams, setSearchParams] = useSearchParams();

const search = searchParams.get('q') || '';

function setSearch(value) {
  const params = new URLSearchParams(searchParams);

  if (value) {
    params.set('q', value);
  } else {
    params.delete('q');
  }

  setSearchParams(params, { replace: true });
}
  const [sort, setSort] = useState('default');
  const [category, setCategory] = useState('all');
  const [inStock, setInStock] = useState(false);
  const [products, setProducts] = useState([]);
const [loading, setLoading] = useState(true);
const [error, setError] = useState('');

useEffect(() => {
  let cancelled = false;

  async function loadProducts() {
    try {
      const data = await getProducts();

      if (!cancelled) {
        setProducts(data);
      }
    } catch (err) {
      console.error('Product loading error:', err);

      if (!cancelled) {
        setError('Ürünler yüklenirken bir hata oluştu.');
      }
    } finally {
      if (!cancelled) {
        setLoading(false);
      }
    }
  }

  loadProducts();

  return () => {
    cancelled = true;
  };
}, []);

  const filteredProducts = products.filter((product) => {
    const searchText =
      `${product.name} ${product.weight} ${product.description}`
        .toLocaleLowerCase('tr-TR');

    const matchesSearch = searchText.includes(
      search.trim().toLocaleLowerCase('tr-TR')
    );

    const matchesStock = !inStock || product.stock > 0;

    const matchesCategory =
  category === 'all' ||
  product.category === category;

return matchesSearch &&
       matchesStock &&
       matchesCategory;
  });

  const categoryOrder = [
  'meyve',
  'kurutulmuş meyve',
  'dondurulmuş meyve',
  'reçel',
  'kahvaltılık',
  'içecek',
  'atıştırmalık',
  'özel paket',
];

const getCategoryRank = (category) => {
  const index = categoryOrder.indexOf(category);

  return index === -1
    ? categoryOrder.length
    : index;
};

const sortedProducts = [...filteredProducts].sort((a, b) => {
  if (sort === 'price-asc') {
    return Number(a.price) - Number(b.price);
  }

  if (sort === 'price-desc') {
    return Number(b.price) - Number(a.price);
  }

  const categoryDifference =
    getCategoryRank(a.category) -
    getCategoryRank(b.category);

  if (categoryDifference !== 0) {
    return categoryDifference;
  }

  const nameDifference = a.name.localeCompare(
    b.name,
    'tr-TR'
  );

  if (nameDifference !== 0) {
    return nameDifference;
  }

  return Number(a.weight) - Number(b.weight);
});
  function resetFilters() {
  setSearch('');
  setSort('default');
  setInStock(false);
  setCategory('all');
}
if (loading) {
  return (
    <Box sx={{ textAlign: 'center', py: 12 }}>
      <CircularProgress color="secondary" />

      <Typography sx={{ mt: 2 }}>
        Ürünler yükleniyor...
      </Typography>
    </Box>
  );
}

if (error) {
  return (
    <Container maxWidth="md" sx={{ py: 8 }}>
      <Alert severity="error">
        {error}
      </Alert>

      <Button
        sx={{ mt: 3 }}
        variant="outlined"
        onClick={() => window.location.reload()}
      >
        Tekrar Dene
      </Button>
    </Container>
  );
}
  return (
    <>
      {/* Sayfa başlığı */}
      <Box
        sx={{
          bgcolor: 'background.default',
          textAlign: 'center',
          py: { xs: 5, md: 8 },
          borderBottom: '1px solid #E5DFD0',
        }}
      >
        <Container maxWidth="md">
          <Typography
            variant="overline"
            sx={{
              letterSpacing: 4,
              color: 'secondary.main',
            }}
          >
            VITABERRY PREMIUM
          </Typography>

          <Typography
            variant="h2"
            sx={{
              fontSize: { xs: '2.3rem', md: '3.5rem' },
              mt: 1,
              mb: 2,
            }}
          >
            Ürünlerimiz
          </Typography>

          <Box
            sx={{
              width: 60,
              height: 2,
              bgcolor: '#B5A071',
              mx: 'auto',
              mb: 3,
            }}
          />

          <Typography color="text.secondary">
            Kendi bahçemizden sofranıza gelen tazelik.
          </Typography>
        </Container>
      </Box>

      {/* Ürün listeleme alanı */}
      <Box sx={{ bgcolor: '#FAF9F5', py: 6 }}>
        <Container maxWidth="lg">

          {/* Arama ve sıralama */}
          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', md: 'row' },
              alignItems: { xs: 'stretch', md: 'center' },
              gap: 2,
              mb: 3,
            }}
          >
            <TextField
  select
  label="Kategori"
  value={category}
  onChange={(event) => setCategory(event.target.value)}
  size="small"
  sx={{
    minWidth: 180,
    bgcolor: '#FFFFFF',
  }}
>
  <MenuItem value="all">Tüm Kategoriler</MenuItem>
  <MenuItem value="meyve">Taze Meyve</MenuItem>
  <MenuItem value="kurutulmuş meyve">Kurutulmuş Meyve</MenuItem>
  <MenuItem value="dondurulmuş meyve">Dondurulmuş Meyve</MenuItem>
  <MenuItem value="reçel">Reçeller</MenuItem>
  <MenuItem value="kahvaltılık">Kahvaltılıklar</MenuItem>
  <MenuItem value="içecek">İçecekler</MenuItem>
  <MenuItem value="atıştırmalık">Atıştırmalıklar</MenuItem>
  <MenuItem value="özel paket">Özel Paketler</MenuItem>
</TextField>


            <TextField
              placeholder="Ürün ara..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              size="small"
              slotProps={{
                htmlInput: {
                  'aria-label': 'Ürün ara',
                },
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon />
                    </InputAdornment>
                  ),
                },
              }}
              sx={{
                flexGrow: 1,
                bgcolor: '#FFFFFF',
              }}
            />

            <TextField
              select
              label="Sıralama"
              value={sort}
              onChange={(event) => setSort(event.target.value)}
              size="small"
              sx={{
                minWidth: 220,
                bgcolor: '#FFFFFF',
              }}
            >
              <MenuItem value="default">
                Varsayılan sıralama
              </MenuItem>

              <MenuItem value="price-asc">
                En düşük fiyat
              </MenuItem>

              <MenuItem value="price-desc">
                En yüksek fiyat
              </MenuItem>
            </TextField>

            <FormControlLabel
              control={
                <Checkbox
                  checked={inStock}
                  onChange={(event) =>
                    setInStock(event.target.checked)
                  }
                  color="secondary"
                />
              }
              label="Sadece stoktakiler"
            />
          </Box>

          {/* Ürün sayısı */}
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              mb: 4,
            }}
          >
            <Typography color="text.secondary" variant="body2">
              {sortedProducts.length} ürün bulundu
            </Typography>

            <Button
              onClick={resetFilters}
              size="small"
              color="secondary"
            >
              Filtreleri Temizle
            </Button>
          </Box>

          {/* Ürün kartları */}
          {sortedProducts.length > 0 ? (
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: {
                  xs: '1fr',
                  sm: 'repeat(2, 1fr)',
                  md: 'repeat(3, 1fr)',
                },
                gap: 4,
              }}
            >
              {sortedProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                />
              ))}
            </Box>
          ) : (
            <Box
              sx={{
                textAlign: 'center',
                py: 10,
              }}
            >
              <SearchIcon
                sx={{
                  fontSize: 60,
                  color: 'secondary.main',
                  mb: 2,
                }}
              />

              <Typography variant="h5" sx={{ mb: 2 }}>
                Ürün bulunamadı
              </Typography>

              <Typography color="text.secondary" sx={{ mb: 3 }}>
                Farklı bir kelimeyle arama yapmayı deneyin.
              </Typography>

              <Button
                variant="outlined"
                onClick={resetFilters}
              >
                Tüm Ürünleri Göster
              </Button>
            </Box>
          )}
        </Container>
      </Box>
    </>
  );
}

export default Products;
