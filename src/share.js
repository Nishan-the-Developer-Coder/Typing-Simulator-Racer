// URL-safe UTF-8 Base64 encoding/decoding for shareable custom race links.

const MAX_SHARED_TEXT_LENGTH = 4000;

function bytesToBase64Url(bytes) {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToBytes(b64url) {
  const padded = b64url.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  const binary = atob(padded + '='.repeat(padLen));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function encodeShareUrl({ text, title = '', duration = '', isCode = false }) {
  const normalized = String(text || '').replace(/\r\n?/g, '\n');
  const trimmed = isCode
    ? normalized.replace(/^\n+|\s+$/g, '')
    : normalized.replace(/\s+/g, ' ').trim();

  if (!trimmed) return '';

  const clipped = trimmed.slice(0, MAX_SHARED_TEXT_LENGTH);
  const encodedText = bytesToBase64Url(new TextEncoder().encode(clipped));

  const url = new URL(window.location.href);
  url.search = '';
  url.hash = '';
  url.searchParams.set('text', encodedText);

  const cleanTitle = String(title || '').trim().slice(0, 60);
  if (cleanTitle) {
    url.searchParams.set('title', cleanTitle);
  }
  if (['15', '20', '60', 'passage'].includes(String(duration))) {
    url.searchParams.set('d', String(duration));
  }
  if (isCode || clipped.includes('\n')) {
    url.searchParams.set('code', '1');
  }

  return url.toString();
}

export function decodeShareParams(search = window.location.search) {
  try {
    const params = new URLSearchParams(search);
    const rawText = params.get('text');
    if (!rawText) return null;

    const bytes = base64UrlToBytes(rawText);
    const decoded = new TextDecoder('utf-8', { fatal: false }).decode(bytes);
    const normalized = decoded.replace(/\r\n?/g, '\n').slice(0, MAX_SHARED_TEXT_LENGTH);
    if (!normalized.trim()) return null;

    const rawDuration = params.get('d');
    const duration = ['15', '20', '60', 'passage'].includes(rawDuration)
      ? rawDuration
      : null;

    const isCode = params.get('code') === '1' || normalized.includes('\n');
    const title = (params.get('title') || '').trim().slice(0, 60);

    return {
      text: isCode ? normalized.replace(/^\n+|\s+$/g, '') : normalized.replace(/\s+/g, ' ').trim(),
      title,
      duration,
      isCode,
    };
  } catch {
    return null;
  }
}

export async function copyTextToClipboard(value) {
  if (!value) return false;
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(value);
      return true;
    } catch {
      // Fall through to execCommand fallback
    }
  }
  try {
    const area = document.createElement('textarea');
    area.value = value;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.top = '-9999px';
    area.style.left = '-9999px';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}
