// JST ISO converter logic

const EL = {
  input: document.getElementById('dt'),
  convertBtn: document.getElementById('convertBtn'),
  nowBtn: document.getElementById('nowBtn'),
  output: document.getElementById('output'),
  copyBtn: document.getElementById('copyBtn'),
};

function pad2(n) {
  return String(n).padStart(2, '0');
}

function parseDatetimeLocal(value) {
  // Accepts formats like YYYY-MM-DDTHH:MM or YYYY-MM-DDTHH:MM:SS
  if (!value) return null;
  const [datePart, timePart] = value.split('T');
  if (!datePart || !timePart) return null;
  const [y, m, d] = datePart.split('-').map(Number);
  const [hh, mm, ss = '0'] = timePart.split(':');
  const H = Number(hh);
  const M = Number(mm);
  const S = Number(ss);
  if ([y, m, d, H, M, S].some((v) => Number.isNaN(v))) return null;
  return { y, m, d, H, M, S };
}

function handleConvert() {
  const value = EL.input.value;
  const iso = jstToUtcZIso(value);
  EL.output.value = iso || '入力が正しくありません';
}

function handleCopy() {
  const text = EL.output.value || '';
  if (!text || text === '入力が正しくありません') return;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).catch(() => {
      // fallback
      fallbackCopy(text);
    });
  } else {
    fallbackCopy(text);
  }
}

function getCurrentJstLocalString() {
  const now = new Date();
  const j = new Date(now.getTime() + 9 * 60 * 60 * 1000); // shift to JST
  const y = j.getUTCFullYear();
  const m = pad2(j.getUTCMonth() + 1);
  const d = pad2(j.getUTCDate());
  const H = pad2(j.getUTCHours());
  const M = pad2(j.getUTCMinutes());
  const S = pad2(j.getUTCSeconds());
  return `${y}-${m}-${d}T${H}:${M}:${S}`;
}

function handleNowConvert() {
  EL.input.value = getCurrentJstLocalString();
  handleConvert();
}

function fallbackCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand('copy');
  } finally {
    document.body.removeChild(ta);
  }
}

function jstToUtcZIso(value) {
  const parts = parseDatetimeLocal(value);
  if (!parts) return '';
  const { y, m, d, H, M, S } = parts;
  // JST(UTC+9)の壁時計時刻をUTCに直してからISO化
  const ms = Date.UTC(y, m - 1, d, H - 9, M, S, 0);
  const iso = new Date(ms).toISOString(); // e.g., 2025-12-13T08:00:00.000Z
  return iso;
}

function init() {
  EL.convertBtn.addEventListener('click', handleConvert);
  EL.copyBtn.addEventListener('click', handleCopy);
  EL.nowBtn.addEventListener('click', handleNowConvert);
}

document.addEventListener('DOMContentLoaded', init);
