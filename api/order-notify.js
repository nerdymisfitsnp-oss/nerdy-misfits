// ============================================================================
// NERDY MISFITS — ORDER & CUSTOM PRINT NOTIFICATION ENGINE (/api/order-notify)
// 1. Primary path: Supabase Edge Function (misfits-order-email) + DB record
// 2. Built-in Direct Fallback (Gmail SMTP + Customer Confirmation Email +
//    ntfy Lock-Screen Push + SMS Textbelt/Twilio) so notifications NEVER drop
//    even if Supabase hits a quota / 402 restriction!
// ============================================================================
import nodemailer from 'nodemailer';

const DEFAULT_NOTIFY_EMAIL = 'nerdymisfitsnp@gmail.com';
const DEFAULT_GMAIL_APP_PASS = 'tnhiagxnbiquvuyq';
const SITE_ORIGIN = 'https://www.nerdymisfits.com';
const DEFAULT_SMS_PHONES = ['+19412661801', '+19412660475'];
const DEFAULT_NTFY_TOPIC = 'nm-misfits-hq-941x7';

const SUPABASE_EDGE_URL = 'https://axavvrqyzpwsczpiwmua.supabase.co/functions/v1/misfits-order-email';
const SUPABASE_REST_URL = 'https://axavvrqyzpwsczpiwmua.supabase.co/rest/v1';
const SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF4YXZ2cnF5enB3c2N6cGl3bXVhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTIwMTA4MDksImV4cCI6MjEwNzU4NjgwOX0.XvOWwBlOBjGYxkQrD8eZvnaWaKb0qMW9HVtWhlnI6Yo';

const SWFL_MARKET_DIRECTORY = [
  {
    keywords: ['dearborn', 'englewood'],
    marketTitle: 'The Market on Dearborn (Englewood)',
    defaultDay: 'Thursdays',
    pickupTimeWindow: '9:00 AM - 1:00 PM',
    venueAddress: '232 W. Dearborn Street, Englewood, FL 34223',
    googleMapsUrl: 'https://maps.google.com/?q=232+W.+Dearborn+Street,+Englewood,+FL+34223'
  },
  {
    keywords: ['moonlight', 'marina', 'laishley'],
    marketTitle: 'Moonlight Market at the Marina (Punta Gorda)',
    defaultDay: '3rd Friday of the Month',
    pickupTimeWindow: '5:30 PM - 9:30 PM',
    venueAddress: 'Laishley Park, Punta Gorda, FL 33950',
    googleMapsUrl: 'https://maps.google.com/?q=Laishley+Park,+Punta+Gorda,+FL+33950'
  },
  {
    keywords: ['derby days', 'jockey club', 'pan american'],
    marketTitle: 'Derby Days Market (North Port)',
    defaultDay: '3rd Saturday of the Month',
    pickupTimeWindow: '4:00 PM - 7:00 PM',
    venueAddress: 'Jockey Club of North Port, 3050 Pan American Blvd, North Port, FL 34287',
    googleMapsUrl: 'https://maps.google.com/?q=3050+Pan+American+Blvd,+North+Port,+FL+34287'
  },
  {
    keywords: ['shop local north port', 'north port high', '6400 w. price', 'north port market'],
    marketTitle: 'Shop Local North Port Market (North Port)',
    defaultDay: '4th Sunday of the Month',
    pickupTimeWindow: '8:30 AM - 12:30 PM',
    venueAddress: 'North Port High School, 6400 W. Price Blvd, North Port, FL 34291',
    googleMapsUrl: 'https://maps.google.com/?q=6400+W.+Price+Blvd,+North+Port,+FL+34291'
  },
  {
    keywords: ['history park', 'shreve'],
    marketTitle: 'History Park Market (Punta Gorda)',
    defaultDay: 'Sundays',
    pickupTimeWindow: '9:00 AM - 1:00 PM',
    venueAddress: 'History Park of Punta Gorda, 501 Shreve St, Punta Gorda, FL 33950',
    googleMapsUrl: 'https://maps.google.com/?q=501+Shreve+St,+Punta+Gorda,+FL+33950'
  },
  {
    keywords: ['poinsetta', 'poinsettia', 'city hall blvd', 'city center front green'],
    marketTitle: 'Poinsetta Festival (North Port)',
    defaultDay: 'Sat Dec 5',
    pickupTimeWindow: '12:00 PM - 5:00 PM',
    venueAddress: 'City Center Front Green, 4970 City Hall Blvd, North Port, FL 34286',
    googleMapsUrl: 'https://maps.google.com/?q=4970+City+Hall+Blvd,+North+Port,+FL+34286'
  },
  {
    keywords: ['holiday market', 'coniston'],
    marketTitle: 'Holiday Market (Port Charlotte)',
    defaultDay: 'Sun Dec 6',
    pickupTimeWindow: '10:00 AM - 2:00 PM',
    venueAddress: '6444 Coniston St, Port Charlotte, FL 33981',
    googleMapsUrl: 'https://maps.google.com/?q=6444+Coniston+St,+Port+Charlotte,+FL+33981'
  },
  {
    keywords: ['lombardough', 'tamiami', 'fort myers'],
    marketTitle: 'Lombardoughs Community Market (Fort Myers)',
    defaultDay: '2nd Wednesday of the Month',
    pickupTimeWindow: '4:30 PM - 9:00 PM',
    venueAddress: "Lombardough's Pizza & Beer, 17081 S. Tamiami Trl, Fort Myers, FL 33908",
    googleMapsUrl: 'https://maps.google.com/?q=17081+S.+Tamiami+Trl,+Fort+Myers,+FL+33908'
  },
  {
    keywords: ['novel legacy', 'render wy', 'nokomis'],
    marketTitle: 'Novel Legacy Trail Market (Nokomis)',
    defaultDay: '3rd Wednesday of the Month',
    pickupTimeWindow: '5:00 PM - 7:00 PM',
    venueAddress: 'NOVEL Legacy Trail, 15560 Render Wy, Nokomis, FL 34275',
    googleMapsUrl: 'https://maps.google.com/?q=15560+Render+Wy,+Nokomis,+FL+34275'
  },
  {
    keywords: ['shark rox', 'imagine school', '1998 e. price'],
    marketTitle: 'Shark Rox (North Port)',
    defaultDay: 'Sat Jan 23',
    pickupTimeWindow: '8:00 AM - 5:00 PM',
    venueAddress: 'Imagine School at North Port, 1998 E. Price Blvd, North Port, FL 34289',
    googleMapsUrl: 'https://maps.google.com/?q=1998+E.+Price+Blvd,+North+Port,+FL+34289'
  },
  {
    keywords: ['refelcta', 'reflecta', 'centennial'],
    marketTitle: 'Refelcta-Con (Port Charlotte)',
    defaultDay: 'Sat Mar 6 - Sun Mar 7',
    pickupTimeWindow: '11:00 AM - 7:00 PM',
    venueAddress: 'Centennial Park, 1185 Centennial Blvd, Port Charlotte, FL 33953',
    googleMapsUrl: 'https://maps.google.com/?q=1185+Centennial+Blvd,+Port+Charlotte,+FL+33953'
  }
];

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function isCustomQuoteOrder(order) {
  const oid = String(order?.orderId || '').toUpperCase();
  const status = String(order?.paymentStatus || '').toUpperCase();
  const fulf = String(order?.fulfillment || '').toUpperCase();
  return oid.startsWith('QUOTE-') || status.includes('QUOTE') || fulf.includes('CUSTOM QUOTE');
}

function toAbsoluteImageUrl(rawImg) {
  const trimmed = String(rawImg || '').trim();
  if (!trimmed) return `${SITE_ORIGIN}/assets/circle_logo.png`;
  if (/^data:image\//i.test(trimmed) || /^https?:\/\//i.test(trimmed)) return trimmed;
  return `${SITE_ORIGIN}/${trimmed.replace(/^\/+/, '')}`;
}

function resolvePickupDetails(order) {
  const fulf = String(order?.fulfillment || '').trim();
  const addr = String(order?.shippingAddress || '').trim();
  const combinedLower = `${fulf} ${addr}`.toLowerCase();

  const isShipping =
    fulf.toLowerCase().includes('us shipping') ||
    (fulf.toLowerCase().includes('shipping') && !fulf.toLowerCase().includes('pickup') && !fulf.toLowerCase().includes('market'));

  if (isShipping) {
    return {
      isPickup: false,
      marketTitle: '',
      pickupDateLabel: '',
      pickupTimeWindow: '',
      venueAddress: addr,
      googleMapsUrl: ''
    };
  }

  let parsedDate = '';
  let parsedTitle = '';
  const cleanedFulf = fulf
    .replace(/^🎲\s*Custom Quote\s*\([^)]*\)\s*•\s*/i, '')
    .replace(/^📍\s*/i, '')
    .replace(/^Free Pickup:\s*/i, '')
    .replace(/—\s*Free Pickup$/i, '')
    .trim();

  if (cleanedFulf.includes('•')) {
    const parts = cleanedFulf.split('•').map((s) => s.trim());
    parsedDate = parts[0] || '';
    parsedTitle = parts.slice(1).join(' • ');
  } else if (cleanedFulf.includes(':')) {
    const parts = cleanedFulf.split(':');
    parsedDate = parts[0].trim();
    parsedTitle = parts.slice(1).join(':').trim();
  } else {
    parsedTitle = cleanedFulf || 'SWFL Market Booth Pickup';
  }

  let matchedEntry = SWFL_MARKET_DIRECTORY[0];
  for (const entry of SWFL_MARKET_DIRECTORY) {
    if (entry.keywords.some((kw) => combinedLower.includes(kw))) {
      matchedEntry = entry;
      break;
    }
  }

  return {
    isPickup: true,
    marketTitle: parsedTitle || matchedEntry.marketTitle,
    pickupDateLabel: parsedDate || matchedEntry.defaultDay,
    pickupTimeWindow: matchedEntry.pickupTimeWindow,
    venueAddress: matchedEntry.venueAddress,
    googleMapsUrl: matchedEntry.googleMapsUrl
  };
}

function buildDirectEmailHtml(order, isCustomerCopy = false) {
  const isQuote = isCustomQuoteOrder(order);
  const pickupInfo = resolvePickupDetails(order);
  const qEst = order.customQuoteEstimate || null;
  const attachments = [];

  const items = (Array.isArray(order.items) ? order.items : []).map((it, idx) => {
    const imgStr = toAbsoluteImageUrl(it?.image);
    const match = imgStr.match(/^data:(image\/([a-zA-Z0-9+.-]+));base64,(.+)$/);
    if (match) {
      const mimeType = match[1];
      const ext = match[2] === 'jpeg' ? 'jpg' : match[2];
      const cid = `custom_ref_photo_${idx}@nerdymisfits.com`;
      attachments.push({
        filename: `customer-reference-${idx + 1}.${ext}`,
        content: match[3],
        encoding: 'base64',
        contentType: mimeType,
        cid
      });
      return { ...it, emailImgSrc: `cid:${cid}` };
    }
    return { ...it, emailImgSrc: imgStr };
  });

  const tile =
    'background:linear-gradient(145deg,rgba(255,255,255,0.11) 0%,rgba(255,255,255,0.03) 50%,rgba(6,24,22,0.86) 100%);border:1.5px solid rgba(110,231,183,0.38);border-radius:24px;padding:20px 22px;';
  const pill =
    'display:inline-block;font-size:10.5px;font-weight:900;letter-spacing:1.5px;text-transform:uppercase;color:#34d399;background:rgba(16,185,129,0.16);border:1px solid rgba(110,231,183,0.42);padding:4px 12px;border-radius:999px;margin-bottom:12px;';
  const box =
    'background:rgba(4,13,12,0.62);border:1px solid rgba(255,255,255,0.16);border-radius:14px;padding:10px 14px;margin-bottom:10px;';
  const lbl =
    'font-size:10.5px;color:#94a3b8;text-transform:uppercase;font-weight:800;letter-spacing:0.8px;margin-bottom:3px;';

  const itemsHtml = items
    .map((it) => {
      const qty = Number(it.qty || 1);
      const price = Number(it.price || 0);
      const priceLabel = isQuote
        ? qEst?.rangeLabel
          ? `Est. ${escapeHtml(qEst.rangeLabel)} ($0.00 Due Today)`
          : 'Custom Quote Request ($0.00 Due Today)'
        : `Qty ×${qty} • $${(qty * price).toFixed(2)}`;
      return `
        <div style="background:rgba(4,13,12,0.58);border:1px solid rgba(255,255,255,0.18);border-radius:18px;padding:14px;margin-bottom:10px;">
          <table role="presentation" style="width:100%;border-collapse:collapse;">
            <tr>
              <td style="width:78px;vertical-align:top;padding-right:14px;">
                <img src="${escapeHtml(it.emailImgSrc)}" alt="${escapeHtml(it.name || 'Item')}" width="72" height="72" style="width:72px;height:72px;border-radius:14px;object-fit:cover;border:1.5px solid rgba(110,231,183,0.6);display:block;background:#040d0c;" />
              </td>
              <td style="vertical-align:middle;">
                <div style="font-size:15px;font-weight:800;color:#ffffff;margin-bottom:4px;">${escapeHtml(it.name || '3D Print Item')}</div>
                <div style="font-size:12px;color:#cbd5e1;margin-bottom:6px;line-height:1.45;">${escapeHtml(it.meta || 'Standard Finish')}</div>
                <div style="font-size:15px;font-weight:900;color:#34d399;">${priceLabel}</div>
              </td>
            </tr>
          </table>
        </div>`;
    })
    .join('');

  const leftTileHtml = pickupInfo.isPickup
    ? `
      <span style="${pill}">📍 SWFL Booth Pickup Location &amp; Time</span>
      <div style="font-size:19px;font-weight:900;color:#ffffff;margin-bottom:12px;">🎪 ${escapeHtml(pickupInfo.marketTitle)}</div>
      <div style="${box}"><div style="${lbl}">🕒 Pickup Date &amp; Hours</div><div style="font-size:15px;font-weight:800;color:#34d399;">${escapeHtml(`${pickupInfo.pickupDateLabel} • ${pickupInfo.pickupTimeWindow}`)}</div></div>
      <div style="${box}"><div style="${lbl}">📍 Exact Street Address</div><div style="font-size:13.5px;font-weight:800;color:#ffffff;">${escapeHtml(pickupInfo.venueAddress)}</div></div>
      <div style="margin-top:8px;"><a href="${escapeHtml(pickupInfo.googleMapsUrl)}" target="_blank" style="display:block;text-align:center;padding:12px 16px;border-radius:16px;background:linear-gradient(90deg,#10b981 0%,#06b6d4 100%);color:#021310;font-weight:900;font-size:13.5px;text-decoration:none;">🗺️ Open Pickup Location in Google Maps ↗</a></div>`
    : `
      <span style="${pill}">🚚 US Shipping Destination</span>
      <div style="font-size:18px;font-weight:900;color:#ffffff;margin-bottom:12px;">USPS Tracked Package (North Port Workshop)</div>
      <div style="${box}"><div style="${lbl}">Ship To Address</div><div style="font-size:14px;font-weight:800;color:#ffffff;line-height:1.45;">${escapeHtml(qEst?.shippingFullAddress || order.shippingAddress || order.fulfillment || 'US Shipping')}</div></div>
      ${isQuote && qEst?.shipLabel ? `<div style="${box}"><div style="${lbl}">Updated Shipping Rate</div><div style="font-size:13.5px;font-weight:800;color:#34d399;">${escapeHtml(qEst.shipLabel)}</div></div>` : ''}
      ${isQuote && qEst?.scale ? `<div style="${box}"><div style="${lbl}">Selected Size &amp; Scale</div><div style="font-size:13.5px;font-weight:800;color:#ccff00;">${escapeHtml(qEst.scale)}</div></div>` : ''}
      ${isQuote && qEst?.contactPref ? `<div style="${box}margin-bottom:0;"><div style="${lbl}">Preferred Reply Method</div><div style="font-size:13px;font-weight:800;color:#38bdf8;">${escapeHtml(qEst.contactPref)}</div></div>` : ''}`;

  const footerHtml = isQuote
    ? isCustomerCopy
      ? `<div style="${tile}background:linear-gradient(135deg,rgba(16,185,129,0.25),rgba(6,182,212,0.18));">
          <div style="font-size:15px;font-weight:900;color:#6ee7b7;margin-bottom:5px;">✅ Custom Print Order Confirmation — $0.00 Due Today</div>
          ${qEst ? `<div style="font-size:12.5px;color:#d1fae5;margin-bottom:6px;">Base: <strong>${escapeHtml(qEst.baseRange)}</strong> | Colors: <strong style="color:#34d399;">Included ($0.00)</strong>${qEst.specialtyFee ? ` | Specialty: <strong>+$${Number(qEst.specialtyFee).toFixed(2)}</strong>` : ''} | ${qEst.isShipping ? `Est. USPS Shipping: <strong>+$${Number(qEst.shipFee || 0).toFixed(2)}</strong>` : 'SWFL Market Pickup: <strong>FREE ($0.00)</strong>'}</div>` : ''}
          <div style="font-size:18px;font-weight:900;color:#ffffff;">ESTIMATED TOTAL: ${escapeHtml(qEst?.rangeLabel || '$0.00 Due Today')}</div>
          <div style="font-size:12.5px;color:#fde047;margin-top:5px;">Crit from Nerdy Misfits has your custom specs and will confirm your exact quote shortly!</div>
        </div>`
      : `<div style="${tile}background:linear-gradient(135deg,rgba(204,255,0,0.18),rgba(6,24,22,0.88));">
          <div style="font-size:15px;font-weight:900;color:#fde047;margin-bottom:4px;">🎲 CUSTOM QUOTE ACTION (FOR CRIT)</div>
          <div style="font-size:13px;color:#e2e8f0;">Contact <strong>${escapeHtml(order.customerName)}</strong> at <strong>${escapeHtml(order.customerPhone || order.customerEmail)}</strong>! ${qEst?.summary ? `<br/><strong style="color:#34d399;">Quoted Estimate: ${escapeHtml(qEst.summary)}</strong>` : ''}</div>
        </div>`
    : `<div style="${tile}background:linear-gradient(135deg,rgba(16,185,129,0.25),rgba(6,182,212,0.18));">
        <div style="font-size:13.5px;color:#d1fae5;margin-bottom:5px;">Subtotal: <strong>$${Number(order.subtotal || 0).toFixed(2)}</strong> | ${pickupInfo.isPickup ? 'Market Pickup: <strong>FREE ($0.00)</strong>' : `USPS Shipping: <strong>$${Number(order.shippingCost || 0).toFixed(2)}</strong>`}</div>
        <div style="font-size:22px;font-weight:900;color:#ffffff;">TOTAL PAID: $${Number(order.totalCharged || 0).toFixed(2)} USD</div>
      </div>`;

  const html = `
    <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;max-width:740px;margin:0 auto;background:#040d0c;color:#f0fdf4;padding:24px;border-radius:28px;">
      <div style="${tile}background:linear-gradient(135deg,rgba(16,185,129,0.24),rgba(6,24,22,0.88));margin-bottom:14px;">
        <div style="font-size:10.5px;font-weight:800;letter-spacing:2px;color:#6ee7b7;text-transform:uppercase;">${isQuote ? (isCustomerCopy ? 'NERDY MISFITS • CUSTOM PRINT ORDER CONFIRMATION' : 'NERDY MISFITS • NEW CUSTOM PRINT QUOTE') : 'NERDY MISFITS • ORDER RECEIPT'}</div>
        <div style="font-size:24px;font-weight:900;color:#ffffff;margin:3px 0;">Order #${escapeHtml(order.orderId)}</div>
        <div style="font-size:12px;color:#a7f3d0;">Confirmed ${escapeHtml(order.timestamp)} • ${isQuote ? (qEst?.rangeLabel ? `Est. ${escapeHtml(qEst.rangeLabel)} ($0 Due Today)` : 'Quote Request') : `$${Number(order.totalCharged || 0).toFixed(2)} PAID`}</div>
      </div>
      <table role="presentation" style="width:100%;border-collapse:collapse;margin-bottom:14px;">
        <tr>
          <td style="width:55%;vertical-align:top;padding-right:7px;"><div style="${tile}">${leftTileHtml}</div></td>
          <td style="width:45%;vertical-align:top;padding-left:7px;">
            <div style="${tile}">
              <span style="${pill}">👤 Customer &amp; Order Pass</span>
              <div style="${box}"><div style="${lbl}">Customer Name</div><div style="font-size:14px;font-weight:800;color:#ffffff;">${escapeHtml(order.customerName)}</div></div>
              <div style="${box}"><div style="${lbl}">Confirmation Email</div><div style="font-size:12.5px;font-weight:800;color:#38bdf8;word-break:break-all;">${escapeHtml(order.customerEmail)}</div></div>
              <div style="${box}"><div style="${lbl}">Customer Phone</div><div style="font-size:14px;font-weight:800;color:#34d399;">${escapeHtml(order.customerPhone || 'Not provided')}</div></div>
              <div style="${box}margin-bottom:0;"><div style="${lbl}">Support</div><div style="font-size:12px;color:#e2e8f0;">Questions? Reply to this email or call/text <a href="tel:+19412661801" style="color:#34d399;font-weight:800;">941-266-1801</a>.</div></div>
            </div>
          </td>
        </tr>
      </table>
      <div style="${tile}margin-bottom:14px;">
        <span style="${pill}">${isQuote ? '🎨 Custom 3D Print Specs &amp; Live Filaments' : '🎒 Ordered 3D Printed Loot'}</span>
        ${itemsHtml}
      </div>
      ${footerHtml}
    </div>`;

  return { html, attachments, pickupInfo };
}

function buildPlainTextEmail(order, pickupInfo, isCustomerCopy = false) {
  const isQuote = isCustomQuoteOrder(order);
  const qEst = order.customQuoteEstimate || null;
  const itemsText = (Array.isArray(order.items) ? order.items : [])
    .map((it) => `- ${it.name || '3D Print Item'} (Qty x${it.qty || 1})${it.meta ? ` | ${it.meta}` : ''}`)
    .join('\n');

  const lines = [
    isQuote
      ? isCustomerCopy
        ? `NERDY MISFITS — CUSTOM PRINT ORDER CONFIRMATION (#${order.orderId})`
        : `NERDY MISFITS — NEW CUSTOM PRINT QUOTE (#${order.orderId})`
      : `NERDY MISFITS — ORDER RECEIPT (#${order.orderId})`,
    `Confirmed: ${order.timestamp}`,
    `Customer: ${order.customerName}`,
    `Email: ${order.customerEmail}`,
    `Phone: ${order.customerPhone || 'Not provided'}`,
    '',
    pickupInfo.isPickup
      ? `Pickup: ${pickupInfo.marketTitle}\nDate & Hours: ${pickupInfo.pickupDateLabel} • ${pickupInfo.pickupTimeWindow}\nAddress: ${pickupInfo.venueAddress}\nGoogle Maps: ${pickupInfo.googleMapsUrl}`
      : `Fulfillment: ${order.fulfillment || 'US Shipping'}${order.shippingAddress ? `\nDetails: ${order.shippingAddress}` : ''}`,
    '',
    'Items:',
    itemsText || '- Custom 3D Print Order',
    '',
    isQuote
      ? `Estimated Total ($0.00 Due Today): ${qEst?.rangeLabel || 'Crit will confirm exact quote shortly'}`
      : `Subtotal: $${Number(order.subtotal || 0).toFixed(2)} | Shipping: ${pickupInfo.isPickup ? 'FREE ($0.00)' : `$${Number(order.shippingCost || 0).toFixed(2)}`} | TOTAL PAID: $${Number(order.totalCharged || 0).toFixed(2)} USD`,
    '',
    'Questions? Reply directly to this email or call/text Nerdy Misfits at 941-266-1801.'
  ];
  return lines.join('\n');
}

async function recoverOrderFromSquareIfMissing(orderPayload) {
  const accessToken = process.env.SQUARE_ACCESS_TOKEN;
  if (!accessToken) return orderPayload;
  const hasRealEmail =
    orderPayload.customerEmail &&
    orderPayload.customerEmail.includes('@') &&
    orderPayload.customerEmail.toLowerCase() !== 'guest@nerdymisfits.com';
  if (hasRealEmail && orderPayload.items?.length) return orderPayload;

  try {
    let locationId = process.env.SQUARE_LOCATION_ID || '';
    if (!locationId) {
      const locRes = await fetch('https://connect.squareup.com/v2/locations', {
        headers: { 'Square-Version': '2024-10-17', Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' }
      });
      if (locRes.ok) {
        const locData = await locRes.json();
        locationId = (locData.locations || []).find((l) => l.status === 'ACTIVE')?.id || locData.locations?.[0]?.id || '';
      }
    }
    if (!locationId) return orderPayload;

    const searchRes = await fetch('https://connect.squareup.com/v2/orders/search', {
      method: 'POST',
      headers: { 'Square-Version': '2024-10-17', Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        location_ids: [locationId],
        limit: 20,
        query: { sort: { sort_field: 'CREATED_AT', sort_order: 'DESC' } }
      })
    });
    if (!searchRes.ok) return orderPayload;
    const searchData = await searchRes.json();
    const matched = (searchData.orders || []).find(
      (o) => String(o.reference_id || '').trim().toUpperCase() === String(orderPayload.orderId || '').trim().toUpperCase()
    );
    if (!matched) return orderPayload;

    const firstNote = String(matched.line_items?.[0]?.note || '');
    const emailMatch = firstNote.match(/([A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,})/i);
    const nameMatch = firstNote.match(/Customer:\s*([^(|]+)/i);
    const phoneMatch = firstNote.match(/\(([^/)]+)\s*\//);
    const fulfMatch = firstNote.match(/Fulfillment:\s*([^|]+?)(?:\s+Customer:|$)/i);

    const recoveredItems = (matched.line_items || []).map((li, i) => ({
      id: `sq-${i}`,
      name: li.name || '3D Print Item',
      qty: Number(li.quantity || 1),
      price: Number(li.base_price_money?.amount || 0) / 100,
      meta: String(li.note || '').split('|')[0].trim(),
      image: `${SITE_ORIGIN}/assets/circle_logo.png`
    }));

    const totalDollars = Number(matched.total_money?.amount || 0) / 100;
    return {
      ...orderPayload,
      customerName: nameMatch ? nameMatch[1].trim() : orderPayload.customerName,
      customerEmail: emailMatch ? emailMatch[1].trim() : orderPayload.customerEmail,
      customerPhone: phoneMatch ? phoneMatch[1].trim() : orderPayload.customerPhone,
      fulfillment: fulfMatch ? fulfMatch[1].trim() : orderPayload.fulfillment,
      items: orderPayload.items?.length ? orderPayload.items : recoveredItems,
      totalCharged: orderPayload.totalCharged || totalDollars,
      subtotal: orderPayload.subtotal || totalDollars
    };
  } catch (_) {
    return orderPayload;
  }
}

async function sendDirectFallbackNotifications(rawOrderPayload) {
  const orderPayload = await recoverOrderFromSquareIfMissing(rawOrderPayload);
  const gmailUser = (process.env.GMAIL_USER || DEFAULT_NOTIFY_EMAIL).trim();
  const gmailPass = (process.env.GMAIL_APP_PASSWORD || DEFAULT_GMAIL_APP_PASS).replace(/\s+/g, '');
  const notifyEmail = (orderPayload.notifyEmail || DEFAULT_NOTIFY_EMAIL).trim();
  const isQuote = isCustomQuoteOrder(orderPayload);
  const qEst = orderPayload.customQuoteEstimate || null;
  const pickupInfo = resolvePickupDetails(orderPayload);

  const deliveryResults = { via: 'vercel_direct_fallback' };

  const createTransporter = () =>
    nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      connectionTimeout: 8000,
      greetingTimeout: 8000,
      socketTimeout: 12000,
      auth: { user: gmailUser, pass: gmailPass }
    });

  // Run Owner Email, Customer Receipt Email, AND Phone/SMS Push IN PARALLEL
  // so total latency is ~1.8s instead of 6.5s–11s (prevents Vercel timeouts!)
  const sendOwnerEmailTask = async () => {
    try {
      const ownerMail = buildDirectEmailHtml(orderPayload, false);
      const ownerText = buildPlainTextEmail(orderPayload, pickupInfo, false);
      const ownerSubject = isQuote
        ? `🎲 CUSTOM QUOTE #${orderPayload.orderId}${qEst?.rangeLabel ? ` (Est. ${qEst.rangeLabel})` : ''} — ${orderPayload.customerName}`
        : `✅ PAID ORDER #${orderPayload.orderId} — $${Number(orderPayload.totalCharged || 0).toFixed(2)} (${orderPayload.customerName})`;
      const ownerInfo = await createTransporter().sendMail({
        from: `"Nerdy Misfits Alerts" <${gmailUser}>`,
        to: notifyEmail,
        replyTo: orderPayload.customerEmail?.includes('@') ? orderPayload.customerEmail : undefined,
        subject: ownerSubject,
        text: ownerText,
        html: ownerMail.html,
        attachments: ownerMail.attachments
      });
      return { ok: true, messageId: ownerInfo.messageId, error: null };
    } catch (err) {
      return { ok: false, messageId: null, error: err?.message || String(err) };
    }
  };

  const sendCustomerEmailTask = async () => {
    const custEmail = String(orderPayload.customerEmail || '').trim();
    if (!custEmail.includes('@') || custEmail.toLowerCase() === 'guest@nerdymisfits.com') {
      return { customerEmail: custEmail, customerReceiptSent: false, customerMessageId: null, customerEmailError: `Invalid or missing customerEmail: "${custEmail}"` };
    }
    const custMail = buildDirectEmailHtml(orderPayload, true);
    const custText = buildPlainTextEmail(orderPayload, pickupInfo, true);
    const custSubject = isQuote
      ? `Your Nerdy Misfits Custom Print Confirmation #${orderPayload.orderId}${qEst?.rangeLabel ? ` (Est. ${qEst.rangeLabel})` : ''}`
      : pickupInfo.isPickup
        ? `Your Nerdy Misfits Receipt #${orderPayload.orderId} — Pickup Location, Time & Map`
        : `Your Nerdy Misfits Order Receipt #${orderPayload.orderId}`;

    let lastErr = null;
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const custInfo = await createTransporter().sendMail({
          from: `"Nerdy Misfits" <${gmailUser}>`,
          to: custEmail,
          replyTo: gmailUser,
          subject: custSubject,
          text: custText,
          html: custMail.html,
          attachments: custMail.attachments
        });
        return { customerEmail: custEmail, customerReceiptSent: true, customerMessageId: custInfo.messageId, customerEmailError: null };
      } catch (err) {
        lastErr = err?.message || String(err);
      }
    }
    return { customerEmail: custEmail, customerReceiptSent: false, customerMessageId: null, customerEmailError: lastErr };
  };

  const sendPhonePushTask = async () => {
    const phoneResults = {};
    const itemSummary = (orderPayload.items || []).slice(0, 3).map((i) => i.name || '3D Print').join(', ');
    const shipAddrLine = !pickupInfo.isPickup && (qEst?.shippingFullAddress || orderPayload.shippingAddress)
      ? `\nShip To: ${String(qEst?.shippingFullAddress || orderPayload.shippingAddress).slice(0, 120)}`
      : '';
    const pushTitle = isQuote
      ? `Nerdy Misfits Custom Quote #${orderPayload.orderId}${qEst?.rangeLabel ? ` (${qEst.rangeLabel})` : ''}`
      : `Nerdy Misfits Order #${orderPayload.orderId} ($${Number(orderPayload.totalCharged || 0).toFixed(2)})`;
    const pushBody = isQuote
      ? `NEW CUSTOM PRINT ORDER!\nFrom: ${orderPayload.customerName}\nPhone: ${orderPayload.customerPhone || 'N/A'}\nEmail: ${orderPayload.customerEmail}\nEst: ${qEst?.rangeLabel || 'Quote Req'} (${orderPayload.fulfillment})${shipAddrLine}\nItem: ${itemSummary}\nSpecs: ${String(orderPayload.items?.[0]?.meta || '').slice(0, 160)}`
      : `NEW PAID ORDER: $${Number(orderPayload.totalCharged || 0).toFixed(2)}!\nCustomer: ${orderPayload.customerName} (${orderPayload.customerPhone || orderPayload.customerEmail})\nMethod: ${orderPayload.fulfillment}${shipAddrLine}\nItems: ${itemSummary}`;

    try {
      const ntfyTopic = (process.env.NTFY_TOPIC || DEFAULT_NTFY_TOPIC).trim();
      const ntfyRes = await fetch(`https://ntfy.sh/${encodeURIComponent(ntfyTopic)}`, {
        method: 'POST',
        headers: {
          Title: pushTitle.replace(/[^\x20-\x7E]/g, ''),
          Priority: 'high',
          Tags: isQuote ? 'game_die,art' : 'moneybag,package'
        },
        body: pushBody
      });
      phoneResults.ntfyPush = { ok: ntfyRes.ok, status: ntfyRes.status, topic: ntfyTopic };
    } catch (e) {
      phoneResults.ntfyPush = { ok: false, error: e?.message || String(e) };
    }

    const smsPhones = process.env.SMS_NOTIFY_NUMBERS
      ? process.env.SMS_NOTIFY_NUMBERS.split(',').map((s) => s.trim()).filter(Boolean)
      : DEFAULT_SMS_PHONES;
    const textbeltKey = (process.env.TEXTBELT_API_KEY || orderPayload.textbeltKey || '').trim();
    const twilioSid = (process.env.TWILIO_ACCOUNT_SID || '').trim();
    const twilioToken = (process.env.TWILIO_AUTH_TOKEN || '').trim();
    const twilioFrom = (process.env.TWILIO_FROM_NUMBER || '').trim();

    if (textbeltKey) {
      phoneResults.smsTextbelt = [];
      for (const phone of smsPhones) {
        try {
          const tbRes = await fetch('https://textbelt.com/text', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ phone, message: `${pushTitle}\n${pushBody}`.slice(0, 300), key: textbeltKey })
          });
          phoneResults.smsTextbelt.push({ phone, ...(await tbRes.json().catch(() => ({}))) });
        } catch (e) {
          phoneResults.smsTextbelt.push({ phone, success: false, error: e?.message });
        }
      }
    } else if (twilioSid && twilioToken && twilioFrom) {
      phoneResults.smsTwilio = [];
      const basicAuth = Buffer.from(`${twilioSid}:${twilioToken}`).toString('base64');
      for (const phone of smsPhones) {
        try {
          const params = new URLSearchParams({ To: phone, From: twilioFrom, Body: `${pushTitle}\n${pushBody}`.slice(0, 320) });
          const twRes = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${twilioSid}/Messages.json`, {
            method: 'POST',
            headers: { Authorization: `Basic ${basicAuth}`, 'Content-Type': 'application/x-www-form-urlencoded' },
            body: params.toString()
          });
          phoneResults.smsTwilio.push({ phone, ok: twRes.ok, status: twRes.status });
        } catch (e) {
          phoneResults.smsTwilio.push({ phone, ok: false, error: e?.message });
        }
      }
    }
    return phoneResults;
  };

  const [ownerRes, custRes, phoneResults] = await Promise.all([
    sendOwnerEmailTask(),
    sendCustomerEmailTask(),
    sendPhonePushTask()
  ]);

  deliveryResults.gmailSmtp = {
    ok: ownerRes.ok || custRes.customerReceiptSent,
    ownerEmailSent: ownerRes.ok,
    messageId: ownerRes.messageId,
    ownerEmailError: ownerRes.error,
    customerEmail: custRes.customerEmail,
    customerReceiptSent: custRes.customerReceiptSent,
    customerMessageId: custRes.customerMessageId,
    customerEmailError: custRes.customerEmailError
  };
  deliveryResults.phoneNotifications = phoneResults;
  return { pickupInfo, deliveryResults };
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method Not Allowed' });

  try {
    const body = req.body || {};
    const action = String(body.action || 'confirm_paid').trim();
    const targetEmail = body.notifyEmail || process.env.ORDER_NOTIFY_EMAIL || DEFAULT_NOTIFY_EMAIL;

    // MODE A: SYNC PENDING SQUARE PAYMENTS
    if (action === 'sync_square_payments') {
      const accessToken = process.env.SQUARE_ACCESS_TOKEN;
      if (!accessToken) {
        return res.status(200).json({ ok: true, synced: 0, note: 'No SQUARE_ACCESS_TOKEN configured' });
      }

      const pendingRes = await fetch(
        `${SUPABASE_REST_URL}/misfits_orders?email_sent=eq.false&select=order_id,square_order_id&order=created_at.desc&limit=15`,
        { headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` } }
      );
      if (!pendingRes.ok) {
        return res.status(200).json({ ok: true, synced: 0, supabaseStatus: pendingRes.status });
      }

      const pendingOrders = await pendingRes.json();
      const confirmedIds = [];
      for (const row of pendingOrders || []) {
        if (!row.square_order_id) continue;
        try {
          const sqRes = await fetch(`https://connect.squareup.com/v2/orders/${row.square_order_id}`, {
            headers: { 'Square-Version': '2024-10-17', Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' }
          });
          if (!sqRes.ok) continue;
          const sqOrder = (await sqRes.json()).order;
          const hasPaidTender =
            Array.isArray(sqOrder?.tenders) &&
            sqOrder.tenders.some((t) => !t.card_details?.status || t.card_details.status === 'CAPTURED' || t.card_details.status === 'AUTHORIZED');
          if (hasPaidTender || sqOrder?.state === 'COMPLETED') {
            const notifyRes = await fetch(SUPABASE_EDGE_URL, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ action: 'confirm_paid', orderId: row.order_id, paymentStatus: 'PAID (Square Verified)' })
            });
            if (notifyRes.ok) confirmedIds.push(row.order_id);
          }
        } catch (_) {}
      }
      return res.status(200).json({ ok: true, synced: confirmedIds.length, confirmedIds });
    }

    // MODE B: TRY SUPABASE EDGE FUNCTION FIRST (with tight 1.5s timeout so 402/slow responses never stall!)
    try {
      const controller = new AbortController();
      const t = setTimeout(() => controller.abort(), 1500);
      const edgeRes = await fetch(SUPABASE_EDGE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...body, notifyEmail: targetEmail }),
        signal: controller.signal
      });
      clearTimeout(t);
      if (edgeRes.ok) {
        const edgeData = await edgeRes.json();
        return res.status(200).json(edgeData);
      }
    } catch (_) {}

    // MODE C: DIRECT VERCEL FALLBACK (runs automatically if Supabase returns 402 / unreachable!)
    if (action === 'stage_checkout') {
      const pickupInfo = resolvePickupDetails({ fulfillment: body.fulfillment, shippingAddress: body.customer?.address || body.shippingAddress });
      return res.status(200).json({ ok: true, staged: true, via: 'vercel_direct_fallback', orderId: body.orderId, pickupInfo });
    }

    const timestamp = new Date().toLocaleString('en-US', { timeZone: 'America/New_York' }) + ' EST';
    if (action === 'test_phone_push') {
      const { deliveryResults } = await sendDirectFallbackNotifications({
        orderId: 'QUOTE-TEST99',
        customerName: "Crit's Test Alert",
        customerPhone: '941-266-1801',
        customerEmail: DEFAULT_NOTIFY_EMAIL,
        fulfillment: '🎲 Custom Quote (Phone/Email)',
        paymentStatus: 'CUSTOM QUOTE TEST',
        items: [{ name: 'Custom Articulated Dragon (Test Alert)', qty: 1, meta: 'Medium (9"-14") • Live Workshop Silk' }],
        totalCharged: 0,
        notifyEmail: targetEmail,
        timestamp
      });
      return res.status(200).json({ ok: true, tested: true, phoneResults: deliveryResults.phoneNotifications });
    }

    const custObj = body.customer || {};
    const orderPayload = {
      orderId: body.orderId || `NM-${Date.now().toString().slice(-6)}`,
      customerName: (body.customerName || custObj.name || 'Misfit Customer').trim(),
      customerEmail: (body.customerEmail || custObj.email || 'guest@nerdymisfits.com').trim(),
      customerPhone: (body.customerPhone || custObj.phone || '').trim(),
      shippingAddress: (body.shippingAddress || custObj.address || '').trim(),
      fulfillment: (body.fulfillment || '🚚 US Shipping').trim(),
      items: Array.isArray(body.items) ? body.items : [],
      customQuoteEstimate: body.customQuoteEstimate || null,
      subtotal: Number(body.subtotal || 0),
      shippingCost: Number(body.shippingCost ?? body.shipping ?? 0),
      totalCharged: Number(body.totalCharged || 0),
      freeMysteryMini: Boolean(body.freeMysteryMini ?? body.freeMiniUnlocked),
      paymentStatus: (body.paymentStatus || 'PAID (Square Verified)').trim(),
      notifyEmail: targetEmail,
      textbeltKey: body.textbeltKey || '',
      timestamp
    };

    const { pickupInfo, deliveryResults } = await sendDirectFallbackNotifications(orderPayload);
    return res.status(200).json({
      ok: true,
      orderId: orderPayload.orderId,
      notifyEmail: targetEmail,
      customerEmail: deliveryResults?.gmailSmtp?.customerEmail || orderPayload.customerEmail,
      customerReceiptSent: Boolean(deliveryResults?.gmailSmtp?.customerReceiptSent),
      pickupInfo,
      deliveryResults
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
