// ============================================================================
// NERDY MISFITS — SINGLE-SOURCE ORDER & CUSTOM PRINT NOTIFICATION ENGINE
// (/api/order-notify)
// Single authoritative sender (Gmail SMTP Concept 1 Boarding Pass + Customer
// Confirmation + single ntfy Lock-Screen Push + direct Supabase misfits_orders
// DB persistence + strict orderId deduplication so emails & ntfy NEVER double-fire!)
// ============================================================================
import nodemailer from 'nodemailer';

const DEFAULT_NOTIFY_EMAIL = 'nerdymisfitsnp@gmail.com';
const DEFAULT_GMAIL_APP_PASS = 'tnhiagxnbiquvuyq';
const SITE_ORIGIN = 'https://www.nerdymisfits.com';
const DEFAULT_SMS_PHONES = ['+19412661801', '+19412660475'];
const DEFAULT_NTFY_TOPIC = 'nm-misfits-hq-941x7';

const SUPABASE_REST_URL = 'https://axavvrqyzpwsczpiwmua.supabase.co/rest/v1';
const SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF4YXZ2cnF5enB3c2N6cGl3bXVhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTIwMTA4MDksImV4cCI6MjEwNzU4NjgwOX0.XvOWwBlOBjGYxkQrD8eZvnaWaKb0qMW9HVtWhlnI6Yo';

// In-memory dedupe cache (5-min TTL per warm serverless instance) to stop rapid double-clicks
const recentSentOrders = new Map();
const DEDUPE_TTL_MS = 5 * 60 * 1000;

function isRecentlySent(orderId) {
  const key = String(orderId || '').trim().toUpperCase();
  if (!key) return false;
  const ts = recentSentOrders.get(key);
  if (!ts) return false;
  if (Date.now() - ts > DEDUPE_TTL_MS) {
    recentSentOrders.delete(key);
    return false;
  }
  return true;
}

function markRecentlySent(orderId) {
  const key = String(orderId || '').trim().toUpperCase();
  if (key) recentSentOrders.set(key, Date.now());
}

async function fetchSupabaseOrder(orderId) {
  const key = String(orderId || '').trim();
  if (!key) return null;
  try {
    const controller = new AbortController();
    const t = setTimeout(() => controller.abort(), 3000);
    const res = await fetch(
      `${SUPABASE_REST_URL}/misfits_orders?order_id=eq.${encodeURIComponent(key)}&select=*&limit=1`,
      {
        headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` },
        signal: controller.signal
      }
    );
    clearTimeout(t);
    if (!res.ok) return null;
    const rows = await res.json();
    return Array.isArray(rows) && rows.length ? rows[0] : null;
  } catch (_) {
    return null;
  }
}

async function upsertSupabaseOrder(orderPayload, emailSent, extraFields = {}) {
  try {
    const row = {
      order_id: orderPayload.orderId,
      customer_name: orderPayload.customerName,
      customer_email: orderPayload.customerEmail,
      customer_phone: orderPayload.customerPhone,
      shipping_address: orderPayload.shippingAddress,
      fulfillment: orderPayload.fulfillment,
      items: Array.isArray(orderPayload.items) ? orderPayload.items : [],
      subtotal: Number(orderPayload.subtotal || 0),
      shipping_cost: Number(orderPayload.shippingCost || 0),
      total_charged: Number(orderPayload.totalCharged || 0),
      free_mystery_mini: Boolean(orderPayload.freeMysteryMini),
      notify_email: orderPayload.notifyEmail || DEFAULT_NOTIFY_EMAIL,
      email_sent: Boolean(emailSent),
      status: orderPayload.paymentStatus || 'PAID (Square Verified)',
      ...extraFields
    };
    const controller = new AbortController();
    const t = setTimeout(() => controller.abort(), 3000);
    const res = await fetch(`${SUPABASE_REST_URL}/misfits_orders?on_conflict=order_id`, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates,return=minimal'
      },
      body: JSON.stringify([row]),
      signal: controller.signal
    });
    clearTimeout(t);
    return res.ok;
  } catch (_) {
    return false;
  }
}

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

// ============================================================================
// INLINE CID IMAGE EMBEDDER (Zero Broken Images in Gmail / Apple Mail / Spam!)
// Embeds logo, Crit avatar, item photos & real filament photos directly inside
// the MIME email so mobile email clients render every image instantaneously!
// ============================================================================
async function prepareInlineEmailAssets(order) {
  const urlMap = new Map(); // rawUrl -> cidSrc
  const attachments = [];
  const fetchJobs = [];
  let seq = 0;

  const registerSource = (rawSrc, fixedKey) => {
    const src = toAbsoluteImageUrl(rawSrc);
    if (!src) return '';
    if (urlMap.has(src)) return urlMap.get(src);

    const dataMatch = src.match(/^data:(image\/([a-zA-Z0-9+.-]+));base64,(.+)$/);
    if (dataMatch) {
      const mimeType = dataMatch[1];
      const ext = dataMatch[2] === 'jpeg' ? 'jpg' : dataMatch[2];
      const cid = `${fixedKey || `inline_img_${++seq}`}@nerdymisfits.com`;
      attachments.push({
        filename: `${fixedKey || `photo-${seq}`}.${ext}`,
        content: dataMatch[3],
        encoding: 'base64',
        contentType: mimeType,
        contentDisposition: 'inline',
        cid
      });
      urlMap.set(src, `cid:${cid}`);
      return `cid:${cid}`;
    }

    if (/^https?:\/\//i.test(src)) {
      const cid = `${fixedKey || `inline_img_${++seq}`}@nerdymisfits.com`;
      urlMap.set(src, src); // fallback to HTTPS URL if fetch fails
      fetchJobs.push(
        (async () => {
          try {
            const ctrl = new AbortController();
            const timer = setTimeout(() => ctrl.abort(), 3000);
            const r = await fetch(src, { signal: ctrl.signal });
            clearTimeout(timer);
            if (!r.ok) return;
            const ab = await r.arrayBuffer();
            if (!ab || ab.byteLength === 0 || ab.byteLength > 800000) return;
            const ct = (r.headers.get('content-type') || 'image/jpeg').split(';')[0].trim();
            const ext = ct.includes('png') ? 'png' : ct.includes('webp') ? 'webp' : 'jpg';
            attachments.push({
              filename: `${fixedKey || `img-${seq}`}.${ext}`,
              content: Buffer.from(ab),
              contentType: ct,
              contentDisposition: 'inline',
              cid
            });
            urlMap.set(src, `cid:${cid}`);
          } catch (_) {}
        })()
      );
      return src;
    }
    return src;
  };

  registerSource(`${SITE_ORIGIN}/assets/circle_logo.png`, 'nm_logo');
  registerSource(`${SITE_ORIGIN}/assets/avatar_crit.png`, 'nm_crit');
  (Array.isArray(order.items) ? order.items : []).forEach((it, idx) => {
    if (it?.image) registerSource(it.image, `item_${idx}`);
  });
  const selectedFils = Array.isArray(order.customQuoteEstimate?.selectedFilaments)
    ? order.customQuoteEstimate.selectedFilaments
    : [];
  selectedFils.forEach((f, idx) => {
    if (f?.image) registerSource(f.image, `fil_${idx}`);
  });
  const multiQuoteItems = Array.isArray(order.customQuoteEstimate?.multiItems)
    ? order.customQuoteEstimate.multiItems
    : [];
  multiQuoteItems.forEach((mi, mIdx) => {
    if (mi?.image) registerSource(mi.image, `mitem_${mIdx}`);
    (Array.isArray(mi?.selectedFilaments) ? mi.selectedFilaments : []).forEach((f, fIdx) => {
      if (f?.image) registerSource(f.image, `mfil_${mIdx}_${fIdx}`);
    });
  });

  if (fetchJobs.length > 0) {
    await Promise.all(fetchJobs);
  }

  return {
    resolve: (rawSrc) => {
      const abs = toAbsoluteImageUrl(rawSrc);
      return urlMap.get(abs) || abs;
    },
    attachments
  };
}

// ============================================================================
// CONCEPT 1: FROSTED CRYSTAL BOARDING PASS RECEIPT (Mobile-First Email-Safe HTML)
// Renders identically across iPhone Apple Mail, Gmail iOS/Android & Desktop
// ============================================================================
function buildDirectEmailHtml(order, isCustomerCopy = false, inlineAssets = null) {
  const isQuote = isCustomQuoteOrder(order);
  const pickupInfo = resolvePickupDetails(order);
  const qEst = order.customQuoteEstimate || null;
  const resolveImg = inlineAssets ? inlineAssets.resolve : toAbsoluteImageUrl;
  const attachments = inlineAssets ? inlineAssets.attachments.slice() : [];

  const items = (Array.isArray(order.items) ? order.items : []).map((it) => ({
    ...it,
    emailImgSrc: resolveImg(it?.image)
  }));

  const slotColors = ['#34d399', '#00e5ff', '#c084fc', '#fbbf24'];
  const selectedFilaments = Array.isArray(qEst?.selectedFilaments) ? qEst.selectedFilaments : [];

  const buildFilamentsGridTable = (filsArr) => {
    if (!Array.isArray(filsArr) || filsArr.length === 0) return '';
    const pairs = [];
    for (let i = 0; i < filsArr.length; i += 2) {
      pairs.push(filsArr.slice(i, i + 2));
    }
    const rowsHtml = pairs
      .map((pair) => {
        const cols = pair
          .map((f) => {
            const borderCol = slotColors[(Number(f.slot || 1) - 1) % 4] || '#34d399';
            const filImgUrl = f.image ? resolveImg(f.image) : '';
            const thumbHtml = filImgUrl
              ? `<img src="${escapeHtml(filImgUrl)}" alt="${escapeHtml(f.name)}" width="32" height="32" style="width:32px;height:32px;border-radius:7px;object-fit:cover;display:block;border:1px solid ${borderCol};" />`
              : `<div style="width:32px;height:32px;border-radius:50%;background:${borderCol};"></div>`;
            return `
              <td style="width:50%;padding:4px;vertical-align:top;">
                <table role="presentation" style="width:100%;border-collapse:collapse;background:#0a1f1c;border:1px solid ${borderCol};border-radius:10px;">
                  <tr>
                    <td style="width:38px;padding:6px 4px 6px 6px;vertical-align:middle;">${thumbHtml}</td>
                    <td style="padding:6px 6px 6px 2px;vertical-align:middle;">
                      <div style="font-size:10px;font-weight:900;color:${borderCol};letter-spacing:0.4px;">C${Number(f.slot || 1)}</div>
                      <div style="font-size:11.5px;font-weight:800;color:#ffffff;line-height:1.2;">${escapeHtml(f.name || 'Live Color')}</div>
                    </td>
                  </tr>
                </table>
              </td>`;
          })
          .join('');
        const filler = pair.length === 1 ? '<td style="width:50%;padding:4px;"></td>' : '';
        return `<tr>${cols}${filler}</tr>`;
      })
      .join('');
    return `<table role="presentation" style="width:100%;border-collapse:collapse;margin-top:8px;">${rowsHtml}</table>`;
  };

  const multiItemsArr = Array.isArray(qEst?.multiItems) && qEst.multiItems.length > 1 ? qEst.multiItems : null;
  const filamentsGridHtml = isQuote && !multiItemsArr ? buildFilamentsGridTable(selectedFilaments) : '';

  // Build / Ordered Items Section
  const buildCardHtml = isQuote
    ? multiItemsArr
      ? `
      <div style="background:#061412;border:1px solid rgba(110,231,183,0.34);border-radius:16px;padding:14px;margin-bottom:12px;">
        <div style="font-size:10px;font-weight:900;color:#6ee7b7;letter-spacing:1.2px;text-transform:uppercase;margin-bottom:10px;">🐉 COMBINED CUSTOM 3D PRINT QUOTE (${multiItemsArr.length} ITEMS)</div>
        ${multiItemsArr
          .map((mi, idx) => {
            const miImg = mi.image ? resolveImg(mi.image) : '';
            const miFils = Array.isArray(mi.selectedFilaments) ? mi.selectedFilaments : [];
            return `
              <div style="background:#0a1c19;border:1px solid rgba(110,231,183,0.28);border-radius:13px;padding:11px;margin-bottom:${idx === multiItemsArr.length - 1 ? '0' : '10px'};">
                <table role="presentation" style="width:100%;border-collapse:collapse;">
                  <tr>
                    ${miImg ? `<td style="width:56px;vertical-align:top;padding-right:10px;"><img src="${escapeHtml(miImg)}" alt="Custom Print" width="50" height="50" style="width:50px;height:50px;border-radius:9px;object-fit:cover;border:1.5px solid #34d399;display:block;background:#040d0c;" /></td>` : ''}
                    <td style="vertical-align:middle;">
                      <div style="font-size:14.5px;font-weight:900;color:#ffffff;line-height:1.25;">#${idx + 1}. ${escapeHtml(mi.title || 'Custom 3D Print')}</div>
                      <div style="font-size:11.5px;color:#cbd5e1;margin-top:2px;">${escapeHtml(mi.scale || 'Custom Scale')} • ${miFils.length || 1} Color${(miFils.length || 1) === 1 ? '' : 's'}</div>
                    </td>
                    ${mi.rangeLabel ? `<td style="vertical-align:top;text-align:right;white-space:nowrap;padding-left:8px;"><span style="font-size:12px;font-weight:900;color:#39ff14;">${escapeHtml(mi.rangeLabel)}</span></td>` : ''}
                  </tr>
                </table>
                ${mi.ideaNote ? `<div style="margin-top:8px;padding-top:7px;border-top:1px solid rgba(255,255,255,0.09);font-size:11.5px;color:#e2e8f0;line-height:1.35;"><strong style="color:#a7f3d0;">Idea:</strong> ${escapeHtml(mi.ideaNote)}</div>` : ''}
                ${mi.engraveNote ? `<div style="margin-top:3px;font-size:11px;color:#cbd5e1;"><strong style="color:#a7f3d0;">Dimensions / Text:</strong> ${escapeHtml(mi.engraveNote)}</div>` : ''}
                ${mi.colorPlacement ? `<div style="margin-top:3px;font-size:11px;color:#cbd5e1;"><strong style="color:#a7f3d0;">Color Placement:</strong> ${escapeHtml(mi.colorPlacement)}</div>` : ''}
                ${buildFilamentsGridTable(miFils)}
              </div>`;
          })
          .join('')}
      </div>`
      : `
      <div style="background:#061412;border:1px solid rgba(110,231,183,0.34);border-radius:16px;padding:14px;margin-bottom:12px;">
        <div style="font-size:10px;font-weight:900;color:#6ee7b7;letter-spacing:1.2px;text-transform:uppercase;margin-bottom:6px;">🐉 YOUR CUSTOM 3D PRINT BUILD</div>
        <table role="presentation" style="width:100%;border-collapse:collapse;">
          <tr>
            ${items[0]?.emailImgSrc ? `<td style="width:62px;vertical-align:top;padding-right:10px;"><img src="${escapeHtml(items[0].emailImgSrc)}" alt="Custom Print" width="56" height="56" style="width:56px;height:56px;border-radius:11px;object-fit:cover;border:1.5px solid #34d399;display:block;background:#040d0c;" /></td>` : ''}
            <td style="vertical-align:middle;">
              <div style="font-size:16px;font-weight:900;color:#ffffff;line-height:1.25;">${escapeHtml(qEst?.projectTitle || items[0]?.name || 'Custom 3D Print')}</div>
              <div style="font-size:12px;color:#cbd5e1;margin-top:3px;line-height:1.35;">${escapeHtml(qEst?.scale || 'Custom Scale')} • ${selectedFilaments.length || 1} Live Workshop Color${(selectedFilaments.length || 1) === 1 ? '' : 's'}</div>
            </td>
          </tr>
        </table>
        ${qEst?.ideaNote ? `<div style="margin-top:9px;padding-top:8px;border-top:1px solid rgba(255,255,255,0.1);font-size:12px;color:#e2e8f0;line-height:1.4;"><strong style="color:#a7f3d0;">Idea:</strong> ${escapeHtml(qEst.ideaNote)}</div>` : ''}
        ${qEst?.engraveNote ? `<div style="margin-top:4px;font-size:11.5px;color:#cbd5e1;"><strong style="color:#a7f3d0;">Dimensions / Text:</strong> ${escapeHtml(qEst.engraveNote)}</div>` : ''}
        ${qEst?.colorPlacement ? `<div style="margin-top:4px;font-size:11.5px;color:#cbd5e1;"><strong style="color:#a7f3d0;">Color Placement:</strong> ${escapeHtml(qEst.colorPlacement)}</div>` : ''}
        ${filamentsGridHtml}
      </div>`
    : `
      <div style="background:#061412;border:1px solid rgba(110,231,183,0.34);border-radius:16px;padding:14px;margin-bottom:12px;">
        <div style="font-size:10px;font-weight:900;color:#6ee7b7;letter-spacing:1.2px;text-transform:uppercase;margin-bottom:8px;">🎒 ORDERED 3D PRINTED LOOT (${items.length} ${items.length === 1 ? 'ITEM' : 'ITEMS'})</div>
        ${items
          .map((it) => {
            const qty = Number(it.qty || 1);
            const price = Number(it.price || 0);
            return `
              <table role="presentation" style="width:100%;border-collapse:collapse;background:#0a1c19;border:1px solid rgba(255,255,255,0.14);border-radius:12px;margin-bottom:8px;">
                <tr>
                  <td style="width:62px;padding:9px 4px 9px 9px;vertical-align:middle;">
                    <img src="${escapeHtml(it.emailImgSrc)}" alt="${escapeHtml(it.name || 'Item')}" width="52" height="52" style="width:52px;height:52px;border-radius:10px;object-fit:cover;border:1.5px solid #34d399;display:block;background:#040d0c;" />
                  </td>
                  <td style="padding:9px 10px 9px 6px;vertical-align:middle;">
                    <div style="font-size:14px;font-weight:800;color:#ffffff;line-height:1.25;">${escapeHtml(it.name || '3D Print Item')}</div>
                    <div style="font-size:11px;color:#94a3b8;margin-top:2px;line-height:1.3;">${escapeHtml(it.meta || 'Standard Finish')}</div>
                    <div style="font-size:13.5px;font-weight:900;color:#39ff14;margin-top:3px;">Qty ×${qty} • $${(qty * price).toFixed(2)}</div>
                  </td>
                </tr>
              </table>`;
          })
          .join('')}
      </div>`;

  // Itemized Estimate / Totals Ledger Card
  const ledgerRowsHtml = isQuote
    ? `
      <tr>
        <td style="padding:5px 0;font-size:12.5px;color:#94a3b8;">${multiItemsArr ? `Combined Custom Prints (${multiItemsArr.length} Items)` : `Base Print (${escapeHtml(qEst?.scale ? qEst.scale.split('(')[1]?.replace(')', '') || 'Custom' : 'Custom')})`}</td>
        <td style="padding:5px 0;font-size:13px;font-weight:800;color:#ffffff;text-align:right;">${escapeHtml(qEst?.baseRange || '$13 – $19')}</td>
      </tr>
      <tr>
        <td style="padding:5px 0;font-size:12.5px;color:#94a3b8;">${qEst?.colorCount || 1} Live Workshop Color${(qEst?.colorCount || 1) === 1 ? '' : 's'}</td>
        <td style="padding:5px 0;font-size:13px;font-weight:800;color:#34d399;text-align:right;">Included ($0.00)</td>
      </tr>
      ${qEst?.specialtyFee ? `
      <tr>
        <td style="padding:5px 0;font-size:12.5px;color:#94a3b8;">Specialty Silk / Glow / Wood / TPU</td>
        <td style="padding:5px 0;font-size:13px;font-weight:800;color:#c084fc;text-align:right;">+$${Number(qEst.specialtyFee).toFixed(2)}</td>
      </tr>` : ''}
      <tr>
        <td style="padding:5px 0;font-size:12.5px;color:#94a3b8;">${pickupInfo.isPickup ? 'SWFL Market Booth Pickup' : escapeHtml(qEst?.shipZoneLabel || 'Est. USPS Ground Shipping')}</td>
        <td style="padding:5px 0;font-size:13px;font-weight:800;color:${pickupInfo.isPickup ? '#34d399' : '#00e5ff'};text-align:right;">${pickupInfo.isPickup ? 'FREE ($0.00)' : `+$${Number(qEst?.shipFee || order.shippingCost || 0).toFixed(2)}`}</td>
      </tr>
      <tr>
        <td colspan="2" style="padding-top:8px;border-top:1px dashed rgba(110,231,183,0.35);">
          <table role="presentation" style="width:100%;border-collapse:collapse;">
            <tr>
              <td style="font-size:12px;font-weight:900;color:#a7f3d0;">ESTIMATED TOTAL ($0 DUE TODAY)</td>
              <td style="font-size:18px;font-weight:900;color:#39ff14;text-align:right;">${escapeHtml(qEst?.rangeLabel || '$0.00')}</td>
            </tr>
          </table>
        </td>
      </tr>`
    : `
      <tr>
        <td style="padding:5px 0;font-size:12.5px;color:#94a3b8;">Items Subtotal</td>
        <td style="padding:5px 0;font-size:13px;font-weight:800;color:#ffffff;text-align:right;">$${Number(order.subtotal || 0).toFixed(2)}</td>
      </tr>
      <tr>
        <td style="padding:5px 0;font-size:12.5px;color:#94a3b8;">${pickupInfo.isPickup ? 'SWFL Market Booth Pickup' : 'USPS Ground Shipping'}</td>
        <td style="padding:5px 0;font-size:13px;font-weight:800;color:${pickupInfo.isPickup ? '#34d399' : '#00e5ff'};text-align:right;">${pickupInfo.isPickup ? 'FREE ($0.00)' : `$${Number(order.shippingCost || 0).toFixed(2)}`}</td>
      </tr>
      <tr>
        <td colspan="2" style="padding-top:8px;border-top:1px dashed rgba(110,231,183,0.35);">
          <table role="presentation" style="width:100%;border-collapse:collapse;">
            <tr>
              <td style="font-size:12px;font-weight:900;color:#a7f3d0;">TOTAL PAID (VERIFIED)</td>
              <td style="font-size:18px;font-weight:900;color:#39ff14;text-align:right;">$${Number(order.totalCharged || 0).toFixed(2)} USD</td>
            </tr>
          </table>
        </td>
      </tr>`;

  // Shipping Destination OR SWFL Market Booth Pickup Card
  const fulfillmentCardHtml = pickupInfo.isPickup
    ? `
      <div style="background:#082622;border:1px solid rgba(52,211,153,0.45);border-radius:14px;padding:13px;margin-bottom:12px;">
        <div style="font-size:10px;font-weight:900;color:#34d399;letter-spacing:1.1px;text-transform:uppercase;margin-bottom:5px;">📍 FREE SWFL MARKET BOOTH PICKUP</div>
        <div style="font-size:15px;font-weight:900;color:#ffffff;margin-bottom:3px;">🎪 ${escapeHtml(pickupInfo.marketTitle)}</div>
        <div style="font-size:12px;font-weight:800;color:#6ee7b7;margin-bottom:3px;">🕒 ${escapeHtml(`${pickupInfo.pickupDateLabel} • ${pickupInfo.pickupTimeWindow}`)}</div>
        <div style="font-size:12px;color:#e2e8f0;margin-bottom:10px;">${escapeHtml(pickupInfo.venueAddress)}</div>
        <a href="${escapeHtml(pickupInfo.googleMapsUrl)}" target="_blank" rel="noopener noreferrer" style="display:block;text-align:center;padding:11px 14px;border-radius:12px;background:linear-gradient(90deg,#10b981,#06b6d4);color:#021310;font-weight:900;font-size:12.5px;text-decoration:none;">🗺️ Open Pickup Location in Google Maps ↗</a>
      </div>`
    : `
      <div style="background:#07222a;border:1px solid rgba(0,229,255,0.42);border-radius:14px;padding:13px;margin-bottom:12px;">
        <div style="font-size:10px;font-weight:900;color:#00e5ff;letter-spacing:1.1px;text-transform:uppercase;margin-bottom:5px;">📦 USPS SHIPPING DESTINATION</div>
        <div style="font-size:13.5px;font-weight:800;color:#ffffff;line-height:1.4;">${escapeHtml(qEst?.shippingFullAddress || order.shippingAddress || 'Address on file')}</div>
        <div style="font-size:11.5px;color:#fde047;font-weight:800;margin-top:4px;">⏱️ Est. 10-day turnaround • Shipped with USPS tracking from North Port, FL Workshop</div>
      </div>`;

  // Customer Contact & Mystery Hatchling Strip
  const customerPassHtml = `
    <div style="background:#061412;border:1px solid rgba(255,255,255,0.14);border-radius:14px;padding:12px;font-size:12px;color:#cbd5e1;line-height:1.5;">
      <strong style="color:#ffffff;">👤 ${escapeHtml(order.customerName)}</strong><br/>
      📧 ${escapeHtml(order.customerEmail)}${order.customerPhone ? ` &nbsp;•&nbsp; 📞 ${escapeHtml(order.customerPhone)}` : ''}
      ${qEst?.contactPref ? `<br/>💬 Reply Pref: <strong style="color:#6ee7b7;">${escapeHtml(qEst.contactPref)}</strong>` : ''}
      ${order.freeMysteryMini ? `<div style="margin-top:7px;padding-top:7px;border-top:1px solid rgba(255,255,255,0.12);color:#fde047;font-weight:800;">🐉 $25+ Bonus Eligible: Free Mystery Hatchling Included!</div>` : ''}
    </div>`;

  const kickerText = isQuote
    ? isCustomerCopy
      ? 'NERDY MISFITS • BOARDING PASS RECEIPT'
      : 'NERDY MISFITS • NEW CUSTOM QUOTE ALERT'
    : 'NERDY MISFITS • BOARDING PASS RECEIPT';

  const topRightTop = isQuote ? '$0 DUE TODAY' : escapeHtml(order.paymentStatus || 'PAID');
  const topRightVal = isQuote
    ? escapeHtml(qEst?.rangeLabel || 'QUOTE REQ')
    : `$${Number(order.totalCharged || 0).toFixed(2)}`;

  const footerMsgHtml = isQuote
    ? isCustomerCopy
      ? `<strong>Crit has your specs!</strong> Expect your final exact quote shortly • <a href="tel:+19412661801" style="color:#39ff14;font-weight:800;text-decoration:none;">941-266-1801</a>`
      : `<strong>Action for Crit:</strong> Contact <strong>${escapeHtml(order.customerName)}</strong> (${escapeHtml(order.customerPhone || order.customerEmail)}) with their exact final quote!`
    : `<strong>Show #${escapeHtml(order.orderId)}</strong> at pickup or reply anytime • <a href="tel:+19412661801" style="color:#39ff14;font-weight:800;text-decoration:none;">941-266-1801</a>`;

  const html = `
    <div style="background:#040d0c;padding:16px 10px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:#f0fdf4;">
      <div style="max-width:540px;margin:0 auto;background:#081c19;background-image:linear-gradient(155deg,#103b33 0%,#061816 55%,#040d0c 100%);border:1.5px solid #4ade80;border-radius:24px;overflow:hidden;">
        <!-- BOARDING PASS HEADER BAND -->
        <div style="padding:16px 18px;background:#0f4c3f;background-image:linear-gradient(135deg,#0f4c3f 0%,#083344 100%);border-bottom:1px solid rgba(255,255,255,0.18);">
          <table role="presentation" style="width:100%;border-collapse:collapse;">
            <tr>
              <td style="width:48px;vertical-align:middle;padding-right:10px;">
                <img src="${escapeHtml(resolveImg(`${SITE_ORIGIN}/assets/circle_logo.png`))}" alt="Nerdy Misfits" width="42" height="42" style="width:42px;height:42px;border-radius:12px;border:1.5px solid #ffffff;display:block;" />
              </td>
              <td style="vertical-align:middle;">
                <div style="font-size:9.5px;font-weight:900;letter-spacing:1.4px;color:#a7f3d0;text-transform:uppercase;">${kickerText}</div>
                <div style="font-size:19px;font-weight:900;color:#ffffff;margin-top:1px;">#${escapeHtml(order.orderId)}</div>
                <div style="font-size:10.5px;color:#d1fae5;">${escapeHtml(order.timestamp)}</div>
              </td>
              <td style="vertical-align:middle;text-align:right;white-space:nowrap;">
                <div style="display:inline-block;background:rgba(0,0,0,0.42);border:1px solid #34d399;border-radius:12px;padding:6px 11px;text-align:right;">
                  <div style="font-size:8.5px;color:#6ee7b7;font-weight:800;letter-spacing:0.8px;">${topRightTop}</div>
                  <div style="font-size:16px;font-weight:900;color:#39ff14;">${topRightVal}</div>
                </div>
              </td>
            </tr>
          </table>
        </div>

        <!-- BOARDING PASS BODY -->
        <div style="padding:16px;">
          ${buildCardHtml}
          <div style="background:#061412;border:1px solid rgba(255,255,255,0.16);border-radius:16px;padding:13px 14px;margin-bottom:12px;">
            <div style="font-size:10px;font-weight:900;color:#6ee7b7;letter-spacing:1.2px;text-transform:uppercase;margin-bottom:6px;">💰 ESTIMATE &amp; PRICE LEDGER</div>
            <table role="presentation" style="width:100%;border-collapse:collapse;">
              ${ledgerRowsHtml}
            </table>
          </div>
          ${fulfillmentCardHtml}
          ${customerPassHtml}
        </div>

        <!-- PERFORATED BOARDING PASS STUB FOOTER -->
        <div style="border-top:2px dashed rgba(110,231,183,0.42);padding:13px 16px;background:#030b0a;">
          <table role="presentation" style="width:100%;border-collapse:collapse;">
            <tr>
              <td style="width:42px;vertical-align:middle;padding-right:10px;">
                <img src="${escapeHtml(resolveImg(`${SITE_ORIGIN}/assets/avatar_crit.png`))}" alt="Crit" width="34" height="34" style="width:34px;height:34px;border-radius:50%;border:1.5px solid #ccff00;display:block;" />
              </td>
              <td style="vertical-align:middle;font-size:11.5px;color:#d1fae5;line-height:1.35;">
                ${footerMsgHtml}
              </td>
              <td style="vertical-align:middle;text-align:right;white-space:nowrap;padding-left:8px;font-family:monospace;font-size:11px;font-weight:900;color:#6ee7b7;letter-spacing:1.5px;">
                ||| ||| | |||
              </td>
            </tr>
          </table>
        </div>
      </div>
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
      : `Fulfillment: ${order.fulfillment || 'US Shipping'} (Est. 10-day turnaround)${order.shippingAddress ? `\nShip To: ${order.shippingAddress}` : ''}`,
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

  // Pre-fetch & inline-embed all receipt images as MIME CID attachments ONCE
  // so Gmail / Apple Mail / Outlook render 100% crisp images with ZERO broken boxes!
  const inlineAssets = await prepareInlineEmailAssets(orderPayload);

  // Run Owner Email, Customer Receipt Email, AND Phone/SMS Push IN PARALLEL
  // so total latency is ~2s instead of 6.5s–11s (prevents Vercel timeouts!)
  const sendOwnerEmailTask = async () => {
    try {
      const ownerMail = buildDirectEmailHtml(orderPayload, false, inlineAssets);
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
    // Avoid sending a second self-addressed email into nerdymisfitsnp@gmail.com when the owner tests with their own address!
    if (custEmail.toLowerCase() === notifyEmail.toLowerCase()) {
      return { customerEmail: custEmail, customerReceiptSent: false, customerMessageId: null, skippedDuplicateOwnerEmail: true, customerEmailError: null };
    }
    const custMail = buildDirectEmailHtml(orderPayload, true, inlineAssets);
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
    const allItems = Array.isArray(orderPayload.items) ? orderPayload.items : [];
    const itemCount = Number(qEst?.itemCount || allItems.length || 1);
    const itemSummary = allItems.slice(0, 4).map((i) => i.name || '3D Print').join(', ');
    const shipAddrLine = !pickupInfo.isPickup && (qEst?.shippingFullAddress || orderPayload.shippingAddress)
      ? `\nShip To: ${String(qEst?.shippingFullAddress || orderPayload.shippingAddress).slice(0, 120)}`
      : '';
    const pushTitle = isQuote
      ? `Nerdy Misfits ${itemCount > 1 ? `${itemCount}-Item ` : ''}Custom Quote #${orderPayload.orderId}${qEst?.rangeLabel ? ` (${qEst.rangeLabel})` : ''}`
      : `Nerdy Misfits Order #${orderPayload.orderId} ($${Number(orderPayload.totalCharged || 0).toFixed(2)})`;
    const pushBody = isQuote
      ? `NEW ${itemCount > 1 ? `${itemCount}-ITEM ` : ''}CUSTOM PRINT QUOTE!\nFrom: ${orderPayload.customerName}\nPhone: ${orderPayload.customerPhone || 'N/A'}\nEmail: ${orderPayload.customerEmail}\nEst: ${qEst?.rangeLabel || 'Quote Req'} (${orderPayload.fulfillment})${shipAddrLine}\nItem${itemCount > 1 ? 's' : ''}: ${itemSummary}\nSpecs: ${String(allItems[0]?.meta || '').slice(0, 160)}`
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

    // MODE A: SYNC PENDING SQUARE PAYMENTS (single-fire via Vercel engine + DB flag)
    if (action === 'sync_square_payments') {
      const accessToken = process.env.SQUARE_ACCESS_TOKEN;
      if (!accessToken) {
        return res.status(200).json({ ok: true, synced: 0, note: 'No SQUARE_ACCESS_TOKEN configured' });
      }

      const pendingRes = await fetch(
        `${SUPABASE_REST_URL}/misfits_orders?email_sent=eq.false&select=*&order=created_at.desc&limit=15`,
        { headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` } }
      );
      if (!pendingRes.ok) {
        return res.status(200).json({ ok: true, synced: 0, supabaseStatus: pendingRes.status });
      }

      const pendingOrders = await pendingRes.json();
      const confirmedIds = [];
      const syncTimestamp = new Date().toLocaleString('en-US', { timeZone: 'America/New_York' }) + ' EST';
      for (const row of pendingOrders || []) {
        if (!row.square_order_id || isRecentlySent(row.order_id)) continue;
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
            markRecentlySent(row.order_id);
            const rowPayload = {
              orderId: row.order_id,
              customerName: row.customer_name || 'Misfit Customer',
              customerEmail: row.customer_email || 'guest@nerdymisfits.com',
              customerPhone: row.customer_phone || '',
              shippingAddress: row.shipping_address || '',
              fulfillment: row.fulfillment || '🚚 US Shipping',
              items: Array.isArray(row.items) ? row.items : [],
              subtotal: Number(row.subtotal || 0),
              shippingCost: Number(row.shipping_cost || 0),
              totalCharged: Number(row.total_charged || 0),
              freeMysteryMini: Boolean(row.free_mystery_mini),
              paymentStatus: 'PAID (Square Verified)',
              notifyEmail: row.notify_email || targetEmail,
              timestamp: syncTimestamp
            };
            await upsertSupabaseOrder(rowPayload, true, {
              square_order_id: row.square_order_id,
              square_payment_link_id: row.square_payment_link_id || null
            });
            await sendDirectFallbackNotifications(rowPayload);
            confirmedIds.push(row.order_id);
          }
        } catch (_) {}
      }
      return res.status(200).json({ ok: true, synced: confirmedIds.length, confirmedIds });
    }

    const timestamp = new Date().toLocaleString('en-US', { timeZone: 'America/New_York' }) + ' EST';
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

    // MODE B: STAGE CHECKOUT (Save to Supabase misfits_orders with email_sent=false; NO alert yet!)
    if (action === 'stage_checkout') {
      orderPayload.paymentStatus = 'Awaiting Square Payment';
      const dbSaved = await upsertSupabaseOrder(orderPayload, false, {
        square_order_id: body.squareOrderId || null,
        square_payment_link_id: body.squarePaymentLinkId || null
      });
      const pickupInfo = resolvePickupDetails(orderPayload);
      return res.status(200).json({ ok: true, staged: true, dbSaved, via: 'vercel_single_engine', orderId: orderPayload.orderId, pickupInfo });
    }

    // MODE C: TEST PHONE PUSH (1 single test alert)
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

    // MODE D: CONFIRM PAID / CUSTOM QUOTE (STRICT SINGLE-FIRE — ZERO DUPLICATES!)
    const forceResend = Boolean(body.forceResend);
    if (!forceResend) {
      if (isRecentlySent(orderPayload.orderId)) {
        const pickupInfo = resolvePickupDetails(orderPayload);
        return res.status(200).json({ ok: true, alreadySent: true, orderId: orderPayload.orderId, pickupInfo });
      }
      const existingRow = await fetchSupabaseOrder(orderPayload.orderId);
      if (existingRow && existingRow.email_sent === true) {
        markRecentlySent(orderPayload.orderId);
        const pickupInfo = resolvePickupDetails(orderPayload);
        return res.status(200).json({ ok: true, alreadySent: true, orderId: orderPayload.orderId, pickupInfo });
      }
      // If returning from Square redirect without full payload in body, hydrate from staged Supabase row
      if (existingRow) {
        if (!orderPayload.items.length && Array.isArray(existingRow.items)) orderPayload.items = existingRow.items;
        if (orderPayload.customerName === 'Misfit Customer' && existingRow.customer_name) orderPayload.customerName = existingRow.customer_name;
        if (orderPayload.customerEmail === 'guest@nerdymisfits.com' && existingRow.customer_email) orderPayload.customerEmail = existingRow.customer_email;
        if (!orderPayload.customerPhone && existingRow.customer_phone) orderPayload.customerPhone = existingRow.customer_phone;
        if (!orderPayload.shippingAddress && existingRow.shipping_address) orderPayload.shippingAddress = existingRow.shipping_address;
        if (!orderPayload.totalCharged && existingRow.total_charged) orderPayload.totalCharged = Number(existingRow.total_charged);
        if (!orderPayload.subtotal && existingRow.subtotal) orderPayload.subtotal = Number(existingRow.subtotal);
        if (!orderPayload.shippingCost && existingRow.shipping_cost) orderPayload.shippingCost = Number(existingRow.shipping_cost);
      }
    }

    // Lock dedupe immediately before dispatching so concurrent requests cannot double-fire
    markRecentlySent(orderPayload.orderId);
    const dbSaved = await upsertSupabaseOrder(orderPayload, true);

    const { pickupInfo, deliveryResults } = await sendDirectFallbackNotifications(orderPayload);
    deliveryResults.via = 'vercel_single_engine';
    deliveryResults.dbSaved = dbSaved;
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
