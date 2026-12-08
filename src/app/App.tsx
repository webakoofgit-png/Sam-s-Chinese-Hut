import { Navigate, Route, Routes } from "react-router-dom";
import {
  Storefront,
  Home,
  Menu,
  FoodDetails,
  Offers,
  Outlets,
  Information,
  Enquiry,
  CartPage,
  Checkout,
  Confirmation,
  Tracking,
  Account,
  Login,
} from "./Storefront";
import { lazy, Suspense } from "react";
const Operations = lazy(() =>
  import("./Operations").then((module) => ({ default: module.Operations })),
);

export function App() {
  return (
    <Suspense fallback={<div className="ops-loading skeleton-block" aria-label="Loading page" />}>
      <Routes>
        <Route element={<Storefront />}>
          <Route index element={<Home />} />
          <Route path="menu" element={<Menu />} />
          <Route path="menu/chinese" element={<Menu category="Chinese" />} />
          <Route path="menu/biryani" element={<Menu category="Biryani" />} />
          <Route path="food/:id" element={<FoodDetails />} />
          <Route path="offers" element={<Offers />} />
          <Route path="outlets" element={<Outlets />} />
          <Route path="franchise-enquiry" element={<Enquiry kind="Franchise" />} />
          <Route path="contact" element={<Enquiry kind="Customer" />} />
          <Route path="about" element={<Information page="about" />} />
          <Route path="privacy" element={<Information page="privacy" />} />
          <Route path="terms" element={<Information page="terms" />} />
          <Route path="refunds" element={<Information page="refunds" />} />
          <Route path="cart" element={<CartPage />} />
          <Route path="checkout" element={<Checkout />} />
          <Route path="confirmation/:id" element={<Confirmation />} />
          <Route path="track/:id?" element={<Tracking />} />
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Login registration />} />
          <Route path="account/:tab?" element={<Account />} />
          <Route path="*" element={<Information page="missing" />} />
        </Route>
        <Route path="admin/:section?" element={<Operations role="admin" />} />
        <Route path="franchise/:section?" element={<Operations role="franchise" />} />
        <Route path="demo" element={<Navigate to="/login" replace />} />
      </Routes>
    </Suspense>
  );
}
