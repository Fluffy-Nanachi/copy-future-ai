import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router";
import App from "./App.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import SignUpPage from "./pages/SignUpPage.jsx";
import Products from "./pages/Products.jsx";
import Cart from "./pages/Cart.jsx";
import AdminPage from "./pages/AdminPage.jsx";
import AdminRoute from "./components/AdminRoute.jsx";
import ProductDetails from "./pages/ProductDetails.jsx";
import { CartProvider } from "./context/CartContext";
import Profile from "./pages/Profile.jsx";
import { ProfileProvider } from "./context/ProfileContext.jsx";
import ResetPassword from "./pages/ResetPassword.jsx";
import AdminOrders from "./pages/AdminOrders.jsx";
import Checkout from "./pages/Checkout.jsx";
import MyOrders from "./pages/MyOrders.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <CartProvider>
      <ProfileProvider>
        <BrowserRouter>
          <Routes>
            {/* Main Pages */}
            <Route path="/" element={<App />} />
            <Route path="/Login" element={<LoginPage />} />
            <Route path="/SignUp" element={<SignUpPage />} />
            <Route path="/Products" element={<Products />} />
            <Route path="/Products/:id" element={<ProductDetails />} />
            <Route path="/Cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/MyOrders" element={<MyOrders />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/Profile" element={<Profile />} />

            {/* Admin Pages */}
            <Route path="/admin/orders" element={<AdminOrders />} />
            <Route
              path="/admin"
              element={
                <AdminRoute>
                  <AdminPage />
                </AdminRoute>
              }
            />

            {/* Catch-all for 404 */}
            <Route
              path="*"
              element={
                <p className="text-center mt-20">404 — Page Not Found</p>
              }
            />
          </Routes>
        </BrowserRouter>
      </ProfileProvider>
    </CartProvider>
  </StrictMode>
);
