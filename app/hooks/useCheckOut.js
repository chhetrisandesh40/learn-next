"use client";

import { useState } from "react";
import { api } from "../lib/api";

// Build a hidden form and submit it, so the browser POSTs to eSewa
function redirectToEsewa({ url, fields }) {
  const form = document.createElement("form");
  form.method = "POST";
  form.action = url;

  Object.entries(fields).forEach(([name, value]) => {
    const input = document.createElement("input");
    input.type = "hidden";
    input.name = name;
    input.value = value;
    form.appendChild(input);
  });

  document.body.appendChild(form);
  form.submit();
}

export default function useCheckout() {
  const [processing, setProcessing] = useState(false);

  async function checkout(cartItems) {
    setProcessing(true);
    try {
      // Send ONLY ids and quantities. The server decides the prices.
      const data = await api("/api/checkout", {
        method: "POST",
        body: {
          items: cartItems.map(({ productId, quantity }) => ({ productId, quantity })),
        },
      });
      redirectToEsewa(data); // the browser leaves our site here
    } catch (err) {
      setProcessing(false);
      throw err;
    }
  }

  return { checkout, processing };
}