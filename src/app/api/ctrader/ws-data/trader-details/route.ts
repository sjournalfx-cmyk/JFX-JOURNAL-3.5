
import { NextRequest, NextResponse } from 'next/server';
import { CTraderWebSocketClient } from '@/lib/ctrader/websocket';
import { ProtoOATrader } from '@/lib/ctrader/proto/ctrader_pb';
import { getUserTokens, refreshAccessToken } from '@/lib/ctrader/token-store';
import { getAuthenticatedUser } from '@/lib/firebase/server';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const ctidTraderAccountId = searchParams.get('accountId');

  if (!ctidTraderAccountId) {
    return new NextResponse('Missing accountId parameter', { status: 400 });
  }

  const userId = await getAuthenticatedUser(req);

  if (!userId) {
    return new NextResponse('Unauthorized', { status: 401 });
  }

  let wsClient: CTraderWebSocketClient | null = null;
  try {
    let tokens = await getUserTokens(userId);
    if (!tokens || !tokens.accessToken) {
      return new NextResponse('cTrader tokens not found for user.', { status: 404 });
    }

    const clientId = process.env.NEXT_PUBLIC_CTRADER_CLIENT_ID;
    const clientSecret = process.env.CTRADER_CLIENT_SECRET;

    if (!clientId || !clientSecret) {
      return new NextResponse('cTrader client ID or secret is not configured.', { status: 500 });
    }

    wsClient = new CTraderWebSocketClient('live'); // Assuming 'live' for now, could be dynamic
    await wsClient.connect();
    await wsClient.applicationAuth(clientId, clientSecret);
    await wsClient.accountAuth(parseInt(ctidTraderAccountId), tokens.accessToken);

    const traderRes = await wsClient.getTrader(parseInt(ctidTraderAccountId));

    const traderDetails: ProtoOATrader = traderRes.trader;
    const simplifiedTraderDetails = {
      balance: traderDetails.balance,
      equity: traderDetails.equity,
      margin: traderDetails.margin,
      freeMargin: traderDetails.freeMargin,
    };

    return NextResponse.json({ traderDetails: simplifiedTraderDetails });
  } catch (error) {
    console.error(`Error fetching cTrader trader details for account ${ctidTraderAccountId}:`, error);
    return new NextResponse(`Failed to fetch cTrader trader details for account ${ctidTraderAccountId}.`, { status: 500 });
  } finally {
    if (wsClient) {
      wsClient.disconnect();
    }
  }
}
