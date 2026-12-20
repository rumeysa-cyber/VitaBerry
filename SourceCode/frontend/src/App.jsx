
import { Routes, Route } from 'react-router-dom';
import { Box, Container, Typography } from '@mui/material';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import ScrollToTop from './components/ScrollToTop';
import Cart from './pages/Cart';
import Login from './pages/Login';
import Register from './pages/Register';
import ProtectedRoute from './components/ProtectedRoute';
import Checkout from './pages/Checkout';
import Addresses from './pages/Addresses';
import OrderSuccess from './pages/OrderSuccess';
import Orders from './pages/Orders';
import AdminOrders from './pages/AdminOrders';
import AdminProducts from './pages/AdminProducts';
import AdminDashboard from './pages/AdminDashboard';
import AdminQuestions from './pages/AdminQuestions';
import Account from './pages/Account';
import Garden from './pages/Garden';
import About from './pages/About';
import Contact from './pages/Contact';
import DeliveryReturns from './pages/DeliveryReturns';

function PlaceholderPage({ title }) {
  return (
    <Container sx={{ py: 8 }}>
      <Typography variant="h3">
        {title}
      </Typography>

      <Typography sx={{ mt: 2 }}>
        Bu sayfa hazırlanıyor.
      </Typography>
    </Container>
  );
}

function App() {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <ScrollToTop />
<Navbar />

      <Box component="main" sx={{ flexGrow: 1 }}>
        <Routes>
          <Route path="/" element={<Home />} />

          <Route path="/urunler" element={<Products />} />
          <Route path="/urunler/:id" element={<ProductDetail />} />

          <Route path="/bahcemiz" element={<Garden />} />

<Route path="/hakkimizda" element={<About />} />

          <Route path="/hakkimizda"
            element={<PlaceholderPage title="Hakkımızda" />} />

          <Route path="/iletisim" element={<Contact />} />

<Route
  path="/teslimat-iade"
  element={<DeliveryReturns />}
/>

          <Route path="/giris" element={<Login />} />
          <Route path="/kayit" element={<Register />} />

          <Route path="/sepet" element={<Cart />} />

          <Route
  path="/siparislerim"
  element={
    <ProtectedRoute role="CUSTOMER">
      <Orders />
    </ProtectedRoute>
  }
/>
<Route
  path="/odeme"
  element={
    <ProtectedRoute role="CUSTOMER">
      <Checkout />
    </ProtectedRoute>
  }
/>
<Route
  path="/siparis-onay/:id"
  element={
    <ProtectedRoute role="CUSTOMER">
      <OrderSuccess />
    </ProtectedRoute>
  }
/>
<Route
  path="/hesabim"
  element={
    <ProtectedRoute role="CUSTOMER">
      <Account />
    </ProtectedRoute>
  }
/>

<Route
  path="/adreslerim"
  element={
    <ProtectedRoute role="CUSTOMER">
      <Addresses />
    </ProtectedRoute>
  }
/>

<Route
  path="/admin"
  element={
    <ProtectedRoute role="ADMIN">
      <AdminDashboard />
    </ProtectedRoute>
  }
/>

<Route
  path="/admin/siparisler"
  element={
    <ProtectedRoute role="ADMIN">
      <AdminOrders />
    </ProtectedRoute>
  }
/>

<Route
  path="/admin/urunler"
  element={
    <ProtectedRoute role="ADMIN">
      <AdminProducts />
    </ProtectedRoute>
  }
/><Route
  path="/admin/sorular"
  element={
    <ProtectedRoute role="ADMIN">
      <AdminQuestions />
    </ProtectedRoute>
  }
/>

          <Route path="/teslimat-iade"
            element={<PlaceholderPage title="Teslimat ve İade" />} />

          <Route path="/gizlilik"
            element={<PlaceholderPage title="Gizlilik Politikası" />} />

          <Route path="/satis-sozlesmesi"
            element={<PlaceholderPage title="Mesafeli Satış Sözleşmesi" />} />

          <Route path="/kvkk"
            element={<PlaceholderPage title="KVKK" />} />

          <Route path="*"
            element={<PlaceholderPage title="Sayfa Bulunamadı" />} />
        </Routes>
      </Box>

      <Footer />
    </Box>
  );
}

export default App;
