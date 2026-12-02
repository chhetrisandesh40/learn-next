"use client";

import { useEffect } from "react";
import useCart from "../hooks/useCart";

// Rendered on the success page: the order is paid, so empty the cart
export default function ClearCart() {
  const { clearCart } = useCart();

  useEffect(() => {
    clearCart();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // run once; clearCart changes on every render

  return null;
}