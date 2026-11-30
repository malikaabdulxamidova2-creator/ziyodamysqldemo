export default async (req, context) => {
  if (req.method === 'POST') {
    const data = await req.json();
    return new Response(JSON.stringify({ success: true, note: data }), {
      headers: { 'Content-Type': 'application/json' }
    });
  }
  return new Response(JSON.stringify({ status: 'API ishlamoqda' }), {
    headers: { 'Content-Type': 'application/json' }
  });
};
