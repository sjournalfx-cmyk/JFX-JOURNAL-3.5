
import { NextRequest, NextResponse } from 'next/server';

import axios from 'axios';

import { storeUserTokens } from '@/lib/ctrader/token-store';
import { getAuthenticatedUser, adminAuth } from '@/lib/firebase/server'; // Added adminAuth import

export async function GET(req: NextRequest) {

  const code = req.nextUrl.searchParams.get('code');
  const state = req.nextUrl.searchParams.get('state');


  if (!code || !state) {
    const errorRedirectUrl = new URL('/ctrader', req.url);
    errorRedirectUrl.searchParams.set('status', 'error');
    errorRedirectUrl.searchParams.set('message', 'Authorization code or state not found.');
    return NextResponse.redirect(errorRedirectUrl);
  }

  // Decode the Firebase ID token from the state parameter
  const firebaseIdToken = decodeURIComponent(state);

  const clientId = process.env.NEXT_PUBLIC_CTRADER_CLIENT_ID;
  const clientSecret = process.env.CTRADER_CLIENT_SECRET;
  const redirectUri = process.env.CTRADER_REDIRECT_URI;


  if (!clientId || !clientSecret || !redirectUri) {
    return new NextResponse('cTrader client ID, secret, or redirect URI is not configured.', { status: 500 });
  }

  let userId: string | null = null;
  try {
    // Verify the Firebase ID token to get the userId
    const decodedToken = await adminAuth.verifyIdToken(firebaseIdToken);
    userId = decodedToken.uid;
  } catch (error) {
    console.error('Error verifying Firebase ID token from state:', error);
    return new NextResponse('Unauthorized: Invalid Firebase ID token provided in state.', { status: 401 });
  }

  if (!userId) {
    return new NextResponse('Unauthorized: Could not determine user ID from Firebase ID token.', { status: 401 });
  }

  try {

    // Exchange authorization code for access token

    const tokenResponse = await axios.get('https://openapi.ctrader.com/apps/token', {

      params: {

        grant_type: 'authorization_code',

        code,

        redirect_uri: redirectUri,

        client_id: clientId,

        client_secret: clientSecret,

      },

    });



    const { access_token: accessToken, refresh_token: refreshToken, expires_in: expiresIn } = tokenResponse.data;



    await storeUserTokens(userId, { accessToken, refreshToken, expiresIn, tokenIssuedAt: Date.now() });



    // After storing tokens, redirect to a success page or dashboard.

    // The frontend will then initiate WebSocket connection and fetch accounts.

    const successRedirectUrl = new URL('/ctrader', req.url);

    successRedirectUrl.searchParams.set('status', 'success');

    return NextResponse.redirect(successRedirectUrl);

  } catch (error) {

    console.error('Error during cTrader OAuth callback:', error);

    const errorRedirectUrl = new URL('/ctrader', req.url);

    errorRedirectUrl.searchParams.set('status', 'error');

    errorRedirectUrl.searchParams.set('message', 'An error occurred while connecting to cTrader.');

    return NextResponse.redirect(errorRedirectUrl);

  }

}

