// Anything a user typed (like their name) must be escaped before going into HTML
function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function layout(title, body) {
  return `
  <div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;padding:24px;border:1px solid #eee;border-radius:8px">
    <h2 style="margin-top:0">${title}</h2>
    ${body}
    <hr style="border:none;border-top:1px solid #eee;margin:24px 0" />
    <p style="color:#888;font-size:12px">My Marketplace</p>
  </div>`;
}

export function otpEmail({ name, code }) {
  return {
    subject: `${code} is your verification code`,
    text: `Hi ${name}, your verification code is ${code}. It expires in 10 minutes. If you didn't sign up, ignore this email.`,
    html: layout(
      "Verify your email",
      `<p>Hi ${escapeHtml(name)},</p>
       <p>Your verification code is:</p>
       <p style="font-size:32px;letter-spacing:8px;font-weight:bold">${code}</p>
       <p>It expires in 10 minutes. If you didn't sign up, you can ignore this email.</p>`
    ),
  };
}

export function resetEmail({ name, link }) {
  return {
    subject: "Reset your password",
    text: `Hi ${name}, reset your password using this link (valid for 15 minutes): ${link}`,
    html: layout(
      "Reset your password",
      `<p>Hi ${escapeHtml(name)},</p>
       <p>Click the button below to choose a new password. The link works once and expires in 15 minutes.</p>
       <p><a href="${link}" style="display:inline-block;background:#2563eb;color:#fff;padding:10px 18px;border-radius:6px;text-decoration:none">Reset password</a></p>
       <p style="font-size:12px;color:#666">If the button doesn't work, paste this into your browser:<br>${link}</p>
       <p>If you didn't ask for this, you can ignore this email. Your password won't change.</p>`
    ),
  };
}

export function sellerOrderEmail({ sellerName, buyerName, orderId, items }) {
  const earning = items.reduce((sum, i) => sum + i.sellerAmount, 0);

  const rows = items
    .map(
      (i) => `<tr>
        <td style="padding:6px 0">${i.quantity} × ${escapeHtml(i.name)}</td>
        <td style="padding:6px 0;text-align:right">Rs. ${i.sellerAmount}</td>
      </tr>`
    )
    .join("");

  const textLines = items.map((i) => `- ${i.quantity} x ${i.name}: Rs. ${i.sellerAmount}`).join("\n");

  return {
    subject: `New paid order #${orderId}`,
    text: `Hi ${sellerName}, ${buyerName} paid for order #${orderId}.\n${textLines}\nYou earn Rs. ${earning} (after platform fee).`,
    html: layout(
      "🎉 You have a new paid order",
      `<p>Hi ${escapeHtml(sellerName)},</p>
       <p><strong>${escapeHtml(buyerName)}</strong> just paid for order <strong>#${orderId}</strong>.</p>
       <table style="width:100%;border-collapse:collapse">${rows}
         <tr><td style="padding-top:10px;border-top:1px solid #eee"><strong>You earn</strong></td>
             <td style="padding-top:10px;border-top:1px solid #eee;text-align:right"><strong>Rs. ${earning}</strong></td></tr>
       </table>
       <p style="font-size:12px;color:#666">Amounts are after the platform fee and are paid out by the admin.</p>
       <p><a href="${process.env.APP_URL}/seller">Open seller dashboard</a></p>`
    ),
  };
}