import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

// ===== USER SIDE =====
import Home from "./pages/Home";
import Login from "./pages/auth/login";
import Register from "./pages/auth/register";
import ForgotPassword from "./pages/auth/forgotPassword";
import ResetPassword from "./pages/auth/resetPassword";
import Profile from "./pages/users/profile";
import SocialLogin from "./pages/auth/socailLogin";
import ProductDetail from "./components/ProductDetail";
import Cart from "./context/Cart";
import Wishlist from "./context/Wishlist";
import Checkout from "./pages/Checkout";
import AddressPage from "./pages/AddressPage";
import CategoryPage from "./pages/CategoryPage";
import UserProfile from "./pages/UserProfile";
import ProductListPage from "./pages/ProductListPage";

// ===== ADMIN SIDE =====
import AdminLayout from "./admin/AdminLayout";
import Dashboard from "./admin/pages/Dashboard";

import ProductManagement from "./admin/pages/ProductManagement";
import UserManagement from "./admin/pages/UserManagement";
import OrderManagement from "./admin/pages/OrderManagement";
import DiscountManagement from "./admin/pages/DiscountManagement";
import { PaymentSuccess, PaymentFailed } from "./pages/PaymentResult";
import ChatManagement from "./admin/pages/ChatManagement";
import ChatWidget from "./components/ChatWidget";

function App() {
  return (
    <Router>
      <Routes>
        {/* ==================== USER SIDE ==================== */}
        <Route path="/" element={<Home />} />

        {/* Auth */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgotPassword" element={<ForgotPassword />} />
        <Route path="/resetPassword" element={<ResetPassword />} />
        <Route path="/oauth-success" element={<SocialLogin />} />

        {/* User */}
        <Route path="/profile" element={<UserProfile />} />

        {/* Product */}
        <Route path="/api/products/:id" element={<ProductDetail />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/wishlist" element={<Wishlist />} />
        <Route path="/search" element={<ProductListPage />} />

        {/* Checkout */}
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/address" element={<AddressPage />} />
        <Route path="/payment/success" element={<PaymentSuccess />} />
        <Route path="/payment/failed" element={<PaymentFailed />} />


        {/* Category */}
        <Route path="/category/:category" element={<CategoryPage />} />

        {/* ==================== ADMIN SIDE ==================== */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route path="/admin/dashboard" element={<Dashboard />} />
          <Route path="products" element={<ProductManagement />} />
          <Route path="users" element={<UserManagement />} />
          <Route path="orders" element={<OrderManagement />} />
          <Route path="discounts" element={<DiscountManagement />} />
          <Route path="chat" element={<ChatManagement />} />
        </Route>
      </Routes>
      <ChatWidget />
    </Router>
  );
}

export default App;
