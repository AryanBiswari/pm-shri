/**
 * Renders a bilingual PM SHRI GGHS Dabra Notice Card on an HTML5 Canvas
 * and triggers PNG download (or Web Share API if supported on mobile).
 */
function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 8) {
  const words = String(text || '').split(/\s+/);
  let line = '';
  let currentY = y;
  let linesDrawn = 0;

  for (let i = 0; i < words.length; i += 1) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && line) {
      ctx.fillText(line, x, currentY);
      line = words[i];
      currentY += lineHeight;
      linesDrawn += 1;
      if (linesDrawn >= maxLines - 1) {
        const remaining = words.slice(i).join(' ');
        const clipped = remaining.length > 52 ? `${remaining.slice(0, 49)}...` : remaining;
        ctx.fillText(clipped, x, currentY);
        return currentY + lineHeight;
      }
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, currentY);
    currentY += lineHeight;
  }
  return currentY;
}

export async function downloadNoticeWhatsAppCard(notice, lang = 'hi') {
  const canvas = document.createElement('canvas');
  canvas.width = 900;
  canvas.height = 560;
  const ctx = canvas.getContext('2d');

  // Background
  ctx.fillStyle = '#FAF6F0';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Header Banner
  ctx.fillStyle = '#7B1E2B';
  ctx.fillRect(0, 0, canvas.width, 118);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 24px "Noto Sans Devanagari", Inter, sans-serif';
  ctx.fillText(
    lang === 'hi'
      ? 'पीएम श्री शासकीय कन्या उ.मा. विद्यालय, डबरा (म.प्र.)'
      : 'PM SHRI Govt. Girls H.S. School, Dabra (M.P.)',
    36,
    48
  );

  ctx.fillStyle = '#FDE68A';
  ctx.font = '600 17px "Noto Sans Devanagari", Inter, sans-serif';
  ctx.fillText('UDISE+ Code: 23040120104  |  Official School Notice', 36, 86);

  // Card Container
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 2;
  ctx.fillRect(32, 140, 836, 340);
  ctx.strokeRect(32, 140, 836, 340);

  // Category & Urgent Badge
  ctx.fillStyle = notice.is_urgent ? '#FEE2E2' : '#E0F2FE';
  ctx.fillRect(56, 162, 180, 32);
  ctx.fillStyle = notice.is_urgent ? '#B91C1C' : '#0369A1';
  ctx.font = 'bold 15px Inter, sans-serif';
  ctx.fillText(
    `${notice.category || 'NOTICE'}${notice.is_urgent ? ' • URGENT' : ''}`,
    68,
    183
  );

  // Date
  const dateStr = notice.created_at
    ? new Date(notice.created_at).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : '';
  ctx.fillStyle = '#475569';
  ctx.font = '600 16px Inter, sans-serif';
  ctx.fillText(dateStr, 730, 183);

  // Title
  const title = lang === 'hi' ? notice.title_hi || notice.title_en : notice.title_en || notice.title_hi;
  const body = lang === 'hi' ? notice.body_hi || notice.body_en : notice.body_en || notice.body_hi;

  ctx.fillStyle = '#0F4C5C';
  ctx.font = 'bold 24px "Noto Sans Devanagari", Inter, sans-serif';
  const nextY = wrapText(ctx, title, 56, 232, 780, 32, 3);

  // Body
  ctx.fillStyle = '#1E293B';
  ctx.font = '400 19px "Noto Sans Devanagari", Inter, sans-serif';
  wrapText(ctx, body, 56, nextY + 14, 780, 28, 6);

  // Footer
  ctx.fillStyle = '#EEF1F4';
  ctx.fillRect(0, 500, canvas.width, 60);
  ctx.fillStyle = '#475569';
  ctx.font = '600 15px "Noto Sans Devanagari", Inter, sans-serif';
  ctx.fillText(
    'Verified Institutional Notice  •  Women & Child Helpline: 1098 / 1090',
    36,
    536
  );

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) return 'error';

  const fileName = `pmshri-dabra-notice-${notice.id || 'card'}.png`;

  // Try native Web Share on mobile if supported
  if (navigator.canShare && typeof File !== 'undefined') {
    const file = new File([blob], fileName, { type: 'image/png' });
    if (navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({
          title,
          text: `${title} - PM SHRI GGHS Dabra`,
          files: [file],
        });
        return 'shared';
      } catch {
        // Fallback to download if user cancels share sheet
      }
    }
  }

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  return 'downloaded';
}
