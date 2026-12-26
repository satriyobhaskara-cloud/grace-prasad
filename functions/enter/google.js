// Behind its own Access application that only offers Google, so the button goes straight to Google.
// /enter then swaps that sign-in for the dashboard's own token without asking again.
export const onRequestGet = () => new Response(null, { status: 302, headers: { Location: '/enter', 'Cache-Control': 'no-store' } });
