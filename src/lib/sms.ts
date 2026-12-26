export async function sendLoginOtpSms({
  phone,
  name,
  otp,
  minutes = 5,
}: {
  phone: string;
  name: string;
  otp: string;
  minutes?: number;
}) {
  const apiUrl = process.env.BULKSENDERS_API_URL || 'https://login.bulksenders.in/app/smsapi/index.php';
  const apiKey = process.env.BULKSENDERS_API_KEY;
  const campaign = process.env.BULKSENDERS_CAMPAIGN || '14783';
  const routeId = process.env.BULKSENDERS_ROUTE_ID || '3';
  const senderId = process.env.BULKSENDERS_SENDER_ID || 'NIMSTS';
  const peId = process.env.BULKSENDERS_PE_ID || '1701159073388508975';
  const templateId = process.env.BULKSENDERS_LOGIN_TEMPLATE_ID || '1777179439353246524';
  const templateMsg =
    process.env.BULKSENDERS_LOGIN_MESSAGE ||
    'Dear {name}, your OTP is {otp} For LOGIN NIMS TATKAL SEVA. Valid for {minutes} minutes. Do not share it with anyone. stay safe.';

  if (!apiKey) {
    throw new Error('SMS gateway API key is not configured.');
  }

  const cleanName = (name || 'Vendor').trim().slice(0, 30);
  const message = templateMsg
    .replace(/\{name\}/g, cleanName)
    .replace(/\{otp\}/g, otp)
    .replace(/\{minutes\}/g, String(minutes));

  const cleanPhone = phone.replace(/\D/g, '').slice(-10);

  const params = new URLSearchParams({
    key: apiKey,
    campaign,
    routeid: routeId,
    type: 'text',
    contacts: cleanPhone,
    senderid: senderId,
    msg: message,
    template_id: templateId,
    pe_id: peId,
  });

  const res = await fetch(`${apiUrl}?${params.toString()}`, {
    method: 'GET',
    cache: 'no-store',
  });

  const rawText = await res.text();
  if (!res.ok) {
    throw new Error(`SMS gateway error (${res.status}): ${rawText}`);
  }

  return { ok: true, response: rawText };
}
