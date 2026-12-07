/**
 * Emails the team through Resend's HTTP API (the same Resend account the
 * Freshman API sends from). Needs RESEND_API_KEY; without it the email is
 * logged instead and the caller is told it was not sent.
 */

const FROM = process.env.SUPPORTERS_EMAIL_FROM || 'Freshman Supporters <joel@joinfreshman.com>';

export type DetailRow = [label: string, value: string];

const escapeHtml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export async function sendTeamEmail({
  to,
  subject,
  intro,
  rows,
  replyTo,
}: {
  to: string;
  subject: string;
  intro: string;
  rows: DetailRow[];
  replyTo?: string;
}): Promise<boolean> {
  const text = [intro, '', ...rows.map(([label, value]) => `${label}: ${value}`)].join('\n');
  const html = `<div style="font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;font-size:15px;color:#2d201d;line-height:1.5">
<p>${escapeHtml(intro)}</p>
<table cellpadding="6" style="border-collapse:collapse">
${rows
  .map(
    ([label, value]) =>
      `<tr><td style="color:#7f594f;vertical-align:top;padding-right:16px">${escapeHtml(label)}</td><td style="font-weight:600">${escapeHtml(value)}</td></tr>`,
  )
  .join('\n')}
</table></div>`;

  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.error(`team-email: RESEND_API_KEY is not set, so this was not sent.\n${subject}\n${text}`);
    return false;
  }

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: FROM, to: [to], subject, html, text, ...(replyTo ? { reply_to: replyTo } : {}) }),
      cache: 'no-store',
    });
    if (!response.ok) {
      console.error(`team-email: Resend answered ${response.status}`, await response.text().catch(() => ''));
      return false;
    }
    return true;
  } catch (error) {
    console.error('team-email: Resend unreachable', error);
    return false;
  }
}
