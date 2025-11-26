
import { NextResponse } from 'next/server';

export async function GET() {
  const clientId = process.env.CTRADER_CLIENT_ID;
  const redirectUri = `https://6000-firebase-studio-1760831405238.cluster-lu4mup47g5gm4rtyvhzpwbfadi.cloudworkstations.dev/api/ctrader/callback`;
  const scope = 'trading';

  if (!clientId) {
    return new NextResponse('cTrader client ID is not configured.', { status: 500 });
  }

  const authUrl = `https://connect.spotware.com/oauth/v2/auth?response_type=code&client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=${scope}`;
  
  return NextResponse.redirect(authUrl);
}
