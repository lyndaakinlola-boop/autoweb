// Supabase Edge Function: notify-booking
// Deploy with: supabase functions deploy notify-booking
// Optional secrets:
//   RESEND_API_KEY, OWNER_NOTIFICATION_EMAIL, OWNER_WEBHOOK_URL

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const payload = await req.json();
    const webhookUrl = Deno.env.get('OWNER_WEBHOOK_URL');
    const resendKey = Deno.env.get('RESEND_API_KEY');
    const ownerEmail = Deno.env.get('OWNER_NOTIFICATION_EMAIL');

    let delivered = false;

    if (webhookUrl) {
      const res = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) delivered = true;
    }

    if (resendKey && ownerEmail) {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: 'AutoWeb Notifications <onboarding@resend.dev>',
          to: [ownerEmail],
          subject: `New AutoWeb Consultation: ${payload.booking_reference || 'Booking'}`,
          text: `Client: ${payload.full_name}\nBusiness: ${payload.business_name}\nType: ${payload.consultation_type}\nDate: ${payload.preferred_date} at ${payload.preferred_time}\nNotes: ${payload.notes}`,
        }),
      });
      if (res.ok) delivered = true;
    }

    return new Response(
      JSON.stringify({
        notified: delivered,
        configured: Boolean(webhookUrl || (resendKey && ownerEmail)),
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : 'Notification error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
