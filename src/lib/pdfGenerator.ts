import { jsPDF } from 'jspdf';
import { Subscription } from '@/lib/supabase';

// The Landvest logo icon (public/favicon.jpg) is loaded at runtime and
// converted to a base64 data URL so jsPDF can embed it reliably. If loading
// fails, companyHeader() draws a vector fallback badge and logs a warning.
let logoCache: string | null | undefined;
async function loadLogoDataUrl(): Promise<string | null> {
  if (logoCache !== undefined) return logoCache;
  try {
    const res = await fetch('/favicon.jpg');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const bytes = new Uint8Array(await res.arrayBuffer());
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    logoCache = `data:image/jpeg;base64,${btoa(bin)}`;
  } catch (err) {
    console.warn('[pdfGenerator] failed to load logo asset, using vector fallback badge:', err);
    logoCache = null;
  }
  return logoCache;
}

const PT = 0.352778; // 1pt -> mm
const pt = (v: number) => v * PT;

const safe = (v: unknown, d = 'N/A'): string => {
  if (v === undefined || v === null || v === '') return d;
  return String(v);
};

const num = (v: unknown, d = 0): number => {
  const n = Number(v);
  return Number.isFinite(n) ? n : d;
};

// NGN is used instead of the ₦ glyph because jsPDF's built-in Helvetica font
// cannot render U+20A6. A non-breaking space keeps "NGN" and the number on the
// same line so an amount is never split mid-value.
const formatCurrency = (value: unknown): string => {
  const grouped = new Intl.NumberFormat('en-NG', { maximumFractionDigits: 0 }).format(num(value, 0));
  return `NGN\u00A0${grouped}`;
};

const formatDate = (dateStr: unknown): string => {
  if (!dateStr) return '—';
  const d = new Date(String(dateStr));
  if (isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-NG', { year: 'numeric', month: 'long', day: 'numeric' });
};

type RGB = [number, number, number];
interface Col {
  w: number;
  align?: 'left' | 'right' | 'center';
}

const INK: RGB = [38, 5, 40]; // #260528 — brand dark purple (--primary)
const BODY: RGB = [40, 40, 40];
const MUTED: RGB = [110, 110, 110];

function createPDFGenerator(logoDataUrl?: string | null) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 18;
  const contentW = pageWidth - margin * 2;
  const state = { y: margin };
  const footerReserve = 32;

  const setFont = (size: number, style = 'normal', color: RGB = INK) => {
    doc.setFont('helvetica', style);
    doc.setFontSize(size);
    doc.setTextColor(color[0], color[1], color[2]);
  };

  const ensure = (space: number) => {
    if (state.y + space > pageHeight - margin) {
      doc.addPage();
      state.y = margin;
      return true;
    }
    return false;
  };

  const title = (main: string, sub: string) => {
    ensure(30);
    setFont(18, 'bold');
    doc.text(main, pageWidth / 2, state.y + pt(18), { align: 'center' });
    state.y += pt(18) + 4;
    setFont(11, 'normal', MUTED);
    doc.text(sub, pageWidth / 2, state.y + pt(11), { align: 'center' });
    state.y += pt(11) + 8;
  };

  const drawBadge = (x: number, y: number, size: number) => {
    doc.setFillColor(INK[0], INK[1], INK[2]);
    doc.roundedRect(x, y, size, size, 3, 3, 'F');
    setFont(16, 'bold', [255, 255, 255]);
    doc.text('V', x + size / 2, y + size / 2 + 2, { align: 'center' });
  };

  const companyHeader = () => {
    ensure(32);
    const logoSize = 16;
    const gap = 6;
    const name = 'Landvest Intercontinental';
    const vision = 'Building Wealth Through Real Estate';

    setFont(18, 'bold');
    const nameW = doc.getTextWidth(name);
    setFont(10, 'normal', [249, 99, 2]);
    const visionW = doc.getTextWidth(vision);
    const textW = Math.max(nameW, visionW);

    const groupW = logoSize + gap + textW;
    const startX = Math.max(margin, (pageWidth - groupW) / 2);
    const logoY = state.y;
    const textX = startX + logoSize + gap;
    const centerX = textX + textW / 2;

    if (logoDataUrl) {
      try {
        doc.addImage(logoDataUrl, 'JPEG', startX, logoY, logoSize, logoSize);
      } catch (err) {
        console.warn('[pdfGenerator] logo addImage failed, using vector fallback badge:', err);
        drawBadge(startX, logoY, logoSize);
      }
    } else {
      drawBadge(startX, logoY, logoSize);
    }

    setFont(18, 'bold');
    doc.text(name, centerX, logoY + 7, { align: 'center' });
    setFont(10, 'normal', [249, 99, 2]);
    doc.text(vision, centerX, logoY + 13, { align: 'center' });

    state.y = logoY + logoSize + 5;
    doc.setDrawColor(INK[0], INK[1], INK[2]);
    doc.setLineWidth(0.4);
    doc.line(margin, state.y, pageWidth - margin, state.y);
    state.y += 5;
  };

  const section = (heading: string) => {
    ensure(18);
    state.y += 4;
    setFont(12, 'bold');
    doc.text(heading, margin, state.y + pt(12));
    doc.setDrawColor(INK[0], INK[1], INK[2]);
    doc.setLineWidth(0.4);
    doc.line(margin, state.y + pt(12) + 1.5, pageWidth - margin, state.y + pt(12) + 1.5);
    state.y += pt(12) + 6;
  };

  const paragraph = (
    text: string,
    opts: { size?: number; style?: string; color?: RGB; maxWidth?: number; gap?: number } = {}
  ) => {
    const size = opts.size ?? 10;
    const factor = 1.35;
    doc.setLineHeightFactor(factor);
    setFont(size, opts.style ?? 'normal', opts.color ?? BODY);
    const maxW = opts.maxWidth ?? contentW;
    const lines = doc.splitTextToSize(text, maxW) as string[];
    const lh = pt(size) * factor;
    if (state.y + lh > pageHeight - margin) {
      doc.addPage();
      state.y = margin;
    }
    doc.text(lines, margin, state.y + pt(size), { lineHeightFactor: factor });
    state.y += lines.length * lh + (opts.gap ?? 2);
  };

  const field = (label: string, value: string) => {
    const labelW = 52;
    const valueX = margin + labelW;
    const valueW = contentW - labelW;
    const size = 10;
    const factor = 1.3;
    doc.setLineHeightFactor(factor);

    setFont(size, 'bold');
    const labelLines = doc.splitTextToSize(`${label}:`, labelW - 4) as string[];
    setFont(size, 'normal', BODY);
    const valueLines = doc.splitTextToSize(value, valueW) as string[];

    const lh = pt(size) * factor;
    const rowH = Math.max(labelLines.length, valueLines.length) * lh;
    ensure(rowH + 2);

    setFont(size, 'bold');
    doc.text(labelLines, margin, state.y + pt(size), { lineHeightFactor: factor });
    setFont(size, 'normal', BODY);
    doc.text(valueLines, valueX, state.y + pt(size), { lineHeightFactor: factor });
    state.y += rowH + 2.5;
  };

  const table = (headers: string[], rows: string[][], cols: Col[]) => {
    const size = 8;
    const factor = 1.3;
    const padding = 2;
    const totalW = cols.reduce((a, c) => a + c.w, 0);
    const startX = margin + Math.max(0, (contentW - totalW) / 2);
    const lh = pt(size) * factor;
    doc.setLineHeightFactor(factor);

    const alignX = (x: number, w: number, align: Col['align']) =>
      align === 'right' ? x + w - padding : align === 'center' ? x + w / 2 : x + padding;
    const alignOpt = (align: Col['align']) => (align === 'right' ? 'right' : align === 'center' ? 'center' : 'left');

    const drawHeader = () => {
      setFont(size, 'bold', [255, 255, 255]);
      const hLines = headers.map((h, i) => doc.splitTextToSize(h, cols[i].w - padding * 2) as string[]);
      const hh = Math.max(...hLines.map((l) => l.length)) * lh + padding * 2;
      doc.setFillColor(INK[0], INK[1], INK[2]);
      doc.rect(startX, state.y, totalW, hh, 'F');
      let x = startX;
      hLines.forEach((lines, i) => {
        doc.text(lines, alignX(x, cols[i].w, cols[i].align), state.y + padding + pt(size), {
          lineHeightFactor: factor,
          align: alignOpt(cols[i].align),
        });
        x += cols[i].w;
      });
      state.y += hh;
    };

    ensure(20);
    drawHeader();

    rows.forEach((row, idx) => {
      setFont(size, 'normal');
      const cellLines = row.map((c, i) => doc.splitTextToSize(String(c), cols[i].w - padding * 2) as string[]);
      const rh = Math.max(...cellLines.map((l) => l.length)) * lh + padding * 2;

      if (state.y + rh > pageHeight - margin - 4) {
        doc.addPage();
        state.y = margin;
        drawHeader();
        setFont(size, 'normal');
      }

      if (idx % 2 === 1) {
        doc.setFillColor(250, 250, 248);
        doc.rect(startX, state.y, totalW, rh, 'F');
      }

      let x = startX;
      cellLines.forEach((lines, i) => {
        doc.text(lines, alignX(x, cols[i].w, cols[i].align), state.y + padding + pt(size), {
          lineHeightFactor: factor,
          align: alignOpt(cols[i].align),
        });
        x += cols[i].w;
      });

      doc.setDrawColor(215, 215, 215);
      doc.setLineWidth(0.2);
      doc.line(startX, state.y + rh, startX + totalW, state.y + rh);
      state.y += rh;
    });
  };

  const signature = (label: string, name: string, status: string) => {
    const size = 10;
    const blockH = 24;
    ensure(blockH + 4);
    setFont(size, 'bold');
    doc.text(label, margin, state.y + pt(size));
    setFont(9, 'normal', MUTED);
    doc.text(name || '—', margin, state.y + pt(size) + 5);

    doc.setDrawColor(160, 160, 160);
    doc.setLineWidth(0.3);
    doc.line(margin, state.y + 18, margin + 90, state.y + 18);
    setFont(8, 'normal', MUTED);
    doc.text('Signature', margin, state.y + 22);

    setFont(9, 'normal', BODY);
    doc.text(`Status: ${status}`, margin + 100, state.y + pt(size));
    state.y += blockH;
  };

  const footer = () => {
    ensure(footerReserve);
    state.y += 6;
    doc.setDrawColor(200, 200, 200);
    doc.setLineWidth(0.3);
    doc.line(margin, state.y, pageWidth - margin, state.y);
    state.y += 5;
    setFont(8, 'normal', MUTED);
    const lines = [
      'Landvest Intercontinental',
      'Building Wealth Through Verified Real Estate Investments',
      '4, Oko Ado Vintage Treasure Estate, By Jonaith Hotel, Sangotedo Lagos',
      'info@landvest.ng  |  +234 908 424 4204',
      'This document is legally binding when signed by all required parties.',
      'Confidential - For authorized parties only',
    ];
    lines.forEach((line) => {
      doc.text(line, pageWidth / 2, state.y + pt(8), { align: 'center' });
      state.y += 4.5;
    });
  };

  const banner = (docTitle: string, subtitle: string, meta: string[]) => {
    const padX = 8;
    const padY = 7;
    const factor = 1.25;
    doc.setLineHeightFactor(factor);

    setFont(16, 'bold', [255, 255, 255]);
    const titleLines = doc.splitTextToSize(docTitle, contentW - padX * 2) as string[];
    setFont(11, 'normal', [255, 255, 255]);
    const subLines = doc.splitTextToSize(subtitle, contentW - padX * 2) as string[];
    setFont(9, 'normal', [220, 220, 220]);

    const lhTitle = pt(16) * factor;
    const lhSub = pt(11) * factor;
    const lhMeta = pt(9) * factor;
    const h =
      padY * 2 + titleLines.length * lhTitle + subLines.length * lhSub + meta.length * lhMeta + 3;

    ensure(h + 6);

    doc.setFillColor(INK[0], INK[1], INK[2]);
    doc.roundedRect(margin, state.y, contentW, h, 3, 3, 'F');

    let ty = state.y + padY + pt(16);
    setFont(16, 'bold', [255, 255, 255]);
    doc.text(titleLines, pageWidth / 2, ty, { align: 'center', lineHeightFactor: factor });
    ty += titleLines.length * lhTitle;

    setFont(11, 'normal', [255, 255, 255]);
    doc.text(subLines, pageWidth / 2, ty, { align: 'center', lineHeightFactor: factor });
    ty += subLines.length * lhSub + 1.5;

    setFont(9, 'normal', [225, 225, 225]);
    meta.forEach((m) => {
      doc.text(m, pageWidth / 2, ty, { align: 'center' });
      ty += lhMeta;
    });

    state.y += h + 6;
  };

  return { doc, pageWidth, pageHeight, margin, contentW, state, setFont, ensure, title, companyHeader, banner, section, paragraph, field, table, signature, footer };
}

function buildScheduleRows(data: Subscription, down: number, monthly: number, limit: number): string[][] {
  const duration = num(data.contract_duration, 0);
  const rows: string[][] = [
    ['1', formatDate(data.created_at), formatCurrency(down), 'Down Payment', 'Due on Signing'],
  ];
  const shown = Math.min(duration, limit);
  for (let i = 1; i <= shown; i++) {
    const d = new Date(data.created_at);
    d.setMonth(d.getMonth() + i);
    rows.push([String(i + 1), formatDate(d.toISOString()), formatCurrency(monthly), 'Monthly Installment', 'Pending']);
  }
  if (duration > shown) {
    rows.push(['...', `+ ${duration - shown} more`, formatCurrency(monthly), 'Monthly', 'Pending']);
  }
  return rows;
}

export async function generateAgreementPDF(data: Subscription): Promise<Blob> {
  const p = createPDFGenerator(await loadLogoDataUrl());
  const { doc } = p;
  const signatures = (data.signatures || {}) as Record<string, string | undefined>;

  const planType = safe(data.plan_type, 'monthly');
  const planLabel = planType.charAt(0).toUpperCase() + planType.slice(1);
  const duration = num(data.contract_duration, 0);
  const down = num(data.down_payment, 0);
  const monthly = num(data.monthly_payment, 0);
  const total = down + monthly * duration;

  p.companyHeader();
  p.banner(
    'CO-OWNERSHIP AGREEMENT',
    'Schedule A - Property Co-Ownership Terms',
    [`Agreement ID: ${safe(data.id, '—').slice(0, 8).toUpperCase()}`, `Date: ${formatDate(data.created_at)}`]
  );

  p.section('AGREEMENT DETAILS');
  p.field('Agreement ID', safe(data.id, '—').slice(0, 8).toUpperCase());
  p.field('Date', formatDate(data.created_at));
  p.field('Status', safe(data.status, 'pending_verification').toUpperCase().replace(/_/g, ' '));

  p.section('CLIENT INFORMATION');
  p.field('Full Name', safe(data.client_name));
  p.field('Email', safe(data.client_email));
  p.field('Phone', safe(data.client_phone));
  p.field('Date of Birth', formatDate(data.client_dob));
  p.field('Minor', data.is_minor ? 'Yes' : 'No');
  if (data.is_minor) {
    p.field('Guardian Name', safe(data.guardian_name));
    p.field('Guardian Email', safe(data.guardian_email));
    p.field('Guardian Phone', safe(data.guardian_phone));
  }

  p.section('REALTOR INFORMATION');
  p.field('Name', safe(data.realtor_name));
  p.field('Email', safe(data.realtor_email));
  p.field('Phone', safe(data.realtor_phone));
  p.field('License Number', safe(data.realtor_license));

  p.section('PROPERTY INFORMATION');
  p.field('Address', safe(data.property_address));
  p.field('Purchase Price', formatCurrency(data.property_price));

  p.section('FINANCIAL TERMS');
  p.field('ROI Percentage', `${num(data.roi_percentage, 0)}%`);
  p.field('Payment Plan', planLabel);
  p.field('Down Payment (20%)', formatCurrency(down));
  p.field('Monthly Payment', formatCurrency(monthly));
  p.field('Contract Duration', `${duration} months`);
  p.field('Total Contract Value', formatCurrency(total));

  p.section('LOCK-IN PERIOD & EARLY EXIT TERMS');
  p.field('Lock-in Period', `${num(data.lock_in_period_months, 12)} months from execution date`);
  p.field('Early Exit Penalty', `${num(data.early_exit_penalty_percentage, 5)}% of total equity value`);
  p.field('Auto-Renewal', data.auto_renewal ? 'Enabled' : 'Disabled');
  p.paragraph(
    "Early exit before the lock-in period requires 60 days' written notice and payment of the early exit penalty. The penalty is calculated on the Client's equity share at the time of exit.",
    { size: 9, style: 'italic' }
  );

  p.section('PAYMENT SCHEDULE');
  p.table(
    ['#', 'Due Date', 'Amount', 'Type', 'Status'],
    buildScheduleRows(data, down, monthly, 24),
    [{ w: 12 }, { w: 46 }, { w: 40, align: 'right' }, { w: 42 }, { w: 30 }]
  );
  p.paragraph(
    `Payment Frequency: ${planLabel} | Total Installments: ${duration} | Late Payment Fee: 2% per month on overdue amount | Grace Period: 10 calendar days`,
    { size: 9 }
  );

  p.section('TERMS AND CONDITIONS');
  const terms: string[] = [
    '1. FORMATION OF AGREEMENT: This Co-Ownership Agreement ("Agreement") is entered into between the Client and Landvest Intercontinental for the co-ownership of the property described in Section 2. The Client acquires a beneficial equity interest in the property proportional to their capital contribution.',
    `2. PAYMENT OBLIGATIONS: The Client agrees to make the down payment of ${formatCurrency(down)} upon execution and subsequent ${planType} payments of ${formatCurrency(monthly)} for ${duration} months as outlined in Section 4. Time is of the essence for all payments.`,
    `3. ROI CALCULATION: The ROI percentage of ${num(data.roi_percentage, 0)}% is applied to the Client's equity share and is calculated annually on the property's appraised value. ROI distributions are made annually within 30 days of the anniversary date, subject to property performance.`,
    `4. REALTOR ROLE: The Realtor acts as the intermediary and facilitates the transaction between all parties. The Realtor's license (${safe(data.realtor_license)}) is verified and current as of the Agreement date.`,
  ];

  if (data.is_minor) {
    terms.push(
      "5. MINOR CLIENT - GUARDIAN RESPONSIBILITY: Since the Client is a minor (under 18 years), the Guardian named in Section 1 assumes full legal responsibility for all financial obligations, representations, and warranties under this Agreement. The Guardian's signature binds both the Guardian and the minor Client jointly and severally.",
      '6. GUARDIAN INDEMNIFICATION: The Guardian agrees to indemnify and hold harmless Landvest Intercontinental, the Realtor, and their respective officers from any claims arising from the minor\'s participation in this co-ownership arrangement.',
      '7. GOVERNING LAW: This Agreement is governed by the laws of the Federal Republic of Nigeria where the property is located. All amounts are denominated in Nigerian Naira (NGN).',
      '8. DISPUTE RESOLUTION: Any disputes shall be resolved through binding arbitration in accordance with the Arbitration and Conciliation Act of Nigeria. The arbitration seat shall be Lagos, Nigeria.',
      '9. ENTIRE AGREEMENT: This Agreement constitutes the entire understanding between the parties and supersedes all prior agreements, whether oral or written.',
      '10. AMENDMENTS: No amendment to this Agreement shall be effective unless in writing and signed by all parties, including the Guardian where the Client is a minor.',
      `11. LOCK-IN PERIOD: The Client's equity interest is subject to a lock-in period of ${num(data.lock_in_period_months, 12)} months from the execution date (${formatDate(data.created_at)}). During this period, the Client may not transfer, assign, or encumber their interest without Landvest's prior written consent.`,
      `12. EARLY EXIT: After the lock-in period, the Client may exit by providing 60 days' written notice. An early exit penalty of ${num(data.early_exit_penalty_percentage, 5)}% of the Client's equity value at the time of exit applies. Landvest has the right of first refusal to purchase the Client's interest at fair market value minus the penalty.`,
      '13. DEFAULT & REMEDIES: Failure to make any payment within the 10-day grace period constitutes an event of default. Landvest may: (a) charge a 2% monthly late fee; (b) suspend ROI distributions; (c) after 60 days of default, initiate forced sale of the Client\'s interest with proceeds applied to arrears.',
      '14. FORCE MAJEURE: Neither party is liable for delays caused by events beyond reasonable control (natural disasters, government actions, pandemics). Affected obligations are suspended during the force majeure event.',
      '15. CONFIDENTIALITY: All parties agree to keep the terms of this Agreement, financial details, and property information confidential, except as required by law or regulatory authority.'
    );
  } else {
    terms.push(
      '5. GOVERNING LAW: This Agreement is governed by the laws of the Federal Republic of Nigeria where the property is located. All amounts are denominated in Nigerian Naira (NGN).',
      '6. DISPUTE RESOLUTION: Any disputes shall be resolved through binding arbitration in accordance with the Arbitration and Conciliation Act of Nigeria. The arbitration seat shall be Lagos, Nigeria.',
      '7. ENTIRE AGREEMENT: This Agreement constitutes the entire understanding between the parties and supersedes all prior agreements, whether oral or written.',
      '8. AMENDMENTS: No amendment to this Agreement shall be effective unless in writing and signed by all parties.',
      `9. LOCK-IN PERIOD: The Client's equity interest is subject to a lock-in period of ${num(data.lock_in_period_months, 12)} months from the execution date (${formatDate(data.created_at)}). During this period, the Client may not transfer, assign, or encumber their interest without Landvest's prior written consent.`,
      `10. EARLY EXIT: After the lock-in period, the Client may exit by providing 60 days' written notice. An early exit penalty of ${num(data.early_exit_penalty_percentage, 5)}% of the Client's equity value at the time of exit applies. Landvest has the right of first refusal to purchase the Client's interest at fair market value minus the penalty.`,
      '11. DEFAULT & REMEDIES: Failure to make any payment within the 10-day grace period constitutes an event of default. Landvest may: (a) charge a 2% monthly late fee; (b) suspend ROI distributions; (c) after 60 days of default, initiate forced sale of the Client\'s interest with proceeds applied to arrears.',
      '12. FORCE MAJEURE: Neither party is liable for delays caused by events beyond reasonable control (natural disasters, government actions, pandemics). Affected obligations are suspended during the force majeure event.',
      '13. CONFIDENTIALITY: All parties agree to keep the terms of this Agreement, financial details, and property information confidential, except as required by law or regulatory authority.'
    );
  }

  terms.forEach((t) => p.paragraph(t, { size: 9, gap: 2.5 }));

  p.section('SIGNATURES');
  p.signature('Client (Co-Owner)', safe(data.client_name), signatures.client ? 'Signed' : 'Pending');
  if (data.is_minor) p.signature('Guardian', safe(data.guardian_name), signatures.guardian ? 'Signed' : 'Pending');
  p.signature('Realtor (Intermediary)', safe(data.realtor_name), signatures.realtor ? 'Signed' : 'Pending');
  p.signature('Landvest Administrator', 'Landvest Administrator', signatures.admin ? 'Signed' : 'Pending');
  if (data.signed_at) p.field('Fully Executed On', formatDate(data.signed_at));

  p.footer();
  return doc.output('blob');
}

export async function generateScheduleA(data: Subscription): Promise<Blob> {
  const p = createPDFGenerator(await loadLogoDataUrl());
  const { doc } = p;

  const planType = safe(data.plan_type, 'monthly');
  const planLabel = planType.charAt(0).toUpperCase() + planType.slice(1);
  const duration = num(data.contract_duration, 0);
  const down = num(data.down_payment, 0);
  const monthly = num(data.monthly_payment, 0);
  const total = down + monthly * duration;

  p.companyHeader();
  p.banner(
    'SCHEDULE A - PROPERTY CO-OWNERSHIP TERMS',
    'Property Co-Ownership Terms',
    [`Agreement ID: ${safe(data.id, '—').slice(0, 8).toUpperCase()}`, `Date: ${formatDate(data.created_at)}`]
  );

  p.section('AGREEMENT SUMMARY');
  p.field('Agreement ID', safe(data.id, '—').slice(0, 8).toUpperCase());
  p.field('Date', formatDate(data.created_at));
  p.field('Status', safe(data.status, 'pending_verification').toUpperCase().replace(/_/g, ' '));

  p.section('CLIENT DETAILS');
  p.field('Client Name', safe(data.client_name));
  p.field('Client Email', safe(data.client_email));
  p.field('Client Phone', safe(data.client_phone));
  if (data.is_minor) {
    p.field('Minor', 'Yes');
    p.field('Guardian Name', safe(data.guardian_name));
    p.field('Guardian Email', safe(data.guardian_email));
    p.field('Guardian Phone', safe(data.guardian_phone));
  }

  p.section('REALTOR DETAILS');
  p.field('Realtor Name', safe(data.realtor_name));
  p.field('Realtor Email', safe(data.realtor_email));
  p.field('Realtor Phone', safe(data.realtor_phone));
  p.field('License Number', safe(data.realtor_license));

  p.section('PROPERTY DETAILS');
  p.field('Property Address', safe(data.property_address));
  p.field('Purchase Price', formatCurrency(data.property_price));

  p.section('FINANCIAL TERMS');
  p.field('ROI Percentage', `${num(data.roi_percentage, 0)}%`);
  p.field('Payment Plan', planLabel);
  p.field('Down Payment (20%)', formatCurrency(down));
  p.field('Monthly Payment', formatCurrency(monthly));
  p.field('Contract Duration', `${duration} months`);
  p.field('Total Contract Value', formatCurrency(total));
  p.field('Lock-in Period', `${num(data.lock_in_period_months, 12)} months`);
  p.field('Early Exit Penalty', `${num(data.early_exit_penalty_percentage, 5)}%`);
  p.field('Auto-Renewal', data.auto_renewal ? 'Enabled' : 'Disabled');

  p.section('DETAILED PAYMENT SCHEDULE');
  p.table(
    ['#', 'Due Date', 'Amount', 'Type', 'Status'],
    buildScheduleRows(data, down, monthly, 36),
    [{ w: 12 }, { w: 46 }, { w: 40, align: 'right' }, { w: 42 }, { w: 30 }]
  );
  p.paragraph(
    `Payment Frequency: ${planLabel} | Total Installments: ${duration} | Late Payment Fee: 2% per month on overdue amount | Grace Period: 10 calendar days`,
    { size: 9 }
  );

  p.section('LOCK-IN & TERMS SUMMARY');
  p.paragraph(`Lock-in Period: ${num(data.lock_in_period_months, 12)} months from execution date (${formatDate(data.created_at)})`, { size: 9, gap: 1.5 });
  p.paragraph(`Early Exit Penalty: ${num(data.early_exit_penalty_percentage, 5)}% of Client's equity value at time of exit`, { size: 9, gap: 1.5 });
  p.paragraph(`Auto-Renewal: ${data.auto_renewal ? 'Enabled' : 'Disabled'}`, { size: 9, gap: 1.5 });
  p.paragraph(
    "Right of First Refusal: Landvest has the right to purchase the Client's interest at fair market value minus the penalty upon an early exit request.",
    { size: 9, gap: 1.5 }
  );
  p.paragraph('Notice Period for Exit: 60 days written notice required after the lock-in period.', { size: 9, gap: 1.5 });

  p.footer();
  return doc.output('blob');
}