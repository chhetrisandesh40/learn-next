import crypto from "crypto";

const productCode = process.env.ESEWA_PRODUCT_CODE;
const secretKey = process.env.ESEWA_SECRET_KEY;
const APP_URL = process.env.APP_URL;

function sign(message) {
  return crypto.createHmac("sha256", secretKey).update(message).digest("base64");
}

// Fields for the form we POST to eSewa
export function buildPaymentForm({ total, transactionUuid }) {
  const totalAmount = String(total);

  // Order matters: total_amount, transaction_uuid, product_code
  const signature = sign(
    `total_amount=${totalAmount},transaction_uuid=${transactionUuid},product_code=${productCode}`
  );

  return {
    url: process.env.ESEWA_FORM_URL,
    fields: {
      amount: totalAmount,
      tax_amount: "0",
      product_service_charge: "0",
      product_delivery_charge: "0",
      total_amount: totalAmount, // = amount + tax + service + delivery
      transaction_uuid: transactionUuid,
      product_code: productCode,
      success_url: `${APP_URL}/api/payment/esewa/success`,
      failure_url: `${APP_URL}/api/payment/esewa/failure?uuid=${transactionUuid}`,
      signed_field_names: "total_amount,transaction_uuid,product_code",
      signature,
    },
  };
}

// ?data=<base64> → object (or null if it isn't valid)
export function decodeCallback(dataParam) {
  try {
    return JSON.parse(Buffer.from(dataParam, "base64").toString("utf-8"));
  } catch {
    return null;
  }
}

// Re-create the signature from the fields eSewa says it signed
export function verifyCallbackSignature(payload) {
  if (!payload?.signature || !payload?.signed_field_names) return false;

  const message = payload.signed_field_names
    .split(",")
    .map((field) => `${field}=${payload[field]}`)
    .join(",");

  const expected = Buffer.from(sign(message));
  const received = Buffer.from(String(payload.signature));

  return expected.length === received.length && crypto.timingSafeEqual(expected, received);
}

// Server-to-server check: ask eSewa directly what happened to this transaction
export async function checkStatus({ total, transactionUuid }) {
  const url =
    `${process.env.ESEWA_STATUS_URL}` +
    `?product_code=${encodeURIComponent(productCode)}` +
    `&total_amount=${total}` +
    `&transaction_uuid=${encodeURIComponent(transactionUuid)}`;

  try {
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

// eSewa may send "1,000.0" → 1000
export function parseAmount(value) {
  return Number(String(value).replace(/,/g, ""));
}