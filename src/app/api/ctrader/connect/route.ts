import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  const clientId = process.env.NEXT_PUBLIC_CTRADER_CLIENT_ID;
  const redirectUri = process.env.CTRADER_REDIRECT_URI;
  const scope = 'accounts';

  const firebaseIdToken = req.nextUrl.searchParams.get('idToken');

  if (!clientId || !redirectUri || !firebaseIdToken) {
    return new NextResponse('cTrader client ID, redirect URI, or Firebase ID token is not configured/provided.', { status: 500 });
  }

  // Use the Firebase ID token as the state parameter, encoded
  const state = encodeURIComponent(firebaseIdToken);

  const authUrl = `https://id.ctrader.com/my/settings/openapi/grantingaccess/?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=${scope}&state=${state}`;
  
  return NextResponse.redirect(authUrl);
}
