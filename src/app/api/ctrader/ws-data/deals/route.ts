
import { NextRequest, NextResponse } from 'next/server';
import { CTraderWebSocketClient } from '@/lib/ctrader/websocket';
import { ProtoOADeal } from '@/lib/ctrader/proto/ctrader_pb';
import { getUserTokens, refreshAccessToken } from '@/lib/ctrader/token-store';
import { getAuthenticatedUser } from '@/lib/firebase/server';

export async function GET(req: NextRequest) {
  const ctidTraderAccountId = req.nextUrl.searchParams.get('accountId');
  const fromTimestamp = req.nextUrl.searchParams.get('fromTimestamp');
  const toTimestamp = req.nextUrl.searchParams.get('toTimestamp');

  if (!ctidTraderAccountId || !fromTimestamp || !toTimestamp) {
    return new NextResponse('Account ID, fromTimestamp, and toTimestamp are required.', { status: 400 });
  }

  const userId = await getAuthenticatedUser(req);

  if (!userId) {
    return new NextResponse('Unauthorized', { status: 401 });
  }

  let tokens = await getUserTokens(userId);

  // TODO: Implement token refresh logic if accessToken is expired
  if (!tokens || !tokens.accessToken) {
    return new NextResponse('cTrader tokens not found for user.', { status: 404 });
  }

  const clientId = process.env.NEXT_PUBLIC_CTRADER_CLIENT_ID;
  const clientSecret = process.env.CTRADER_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return new NextResponse('cTrader client ID or secret is not configured.', { status: 500 });
  }

  let wsClient: CTraderWebSocketClient | null = null;
  try {
    wsClient = new CTraderWebSocketClient('live'); // Assuming 'live' for now, could be dynamic
    await wsClient.connect();
    await wsClient.applicationAuth(clientId, clientSecret);
    await wsClient.accountAuth(parseInt(ctidTraderAccountId), tokens.accessToken);

    const dealListRes = await wsClient.getDealList(parseInt(ctidTraderAccountId), parseInt(fromTimestamp), parseInt(toTimestamp));

    const deals: ProtoOADeal[] = dealListRes.deal || [];
    const simplifiedDeals = deals.map(deal => ({
      dealId: deal.dealId,
      symbol: deal.symbol,
      volume: deal.volume,
      profit: deal.profit,
      closeTimestamp: deal.closeTimestamp,
    }));

    return NextResponse.json({ deals: simplifiedDeals });
  } catch (error) {
    console.error(`Error fetching cTrader deals for account ${ctidTraderAccountId}:`, error);
    return new NextResponse(`Failed to fetch cTrader deals for account ${ctidTraderAccountId}.`, { status: 500 });
  } finally {
    if (wsClient) {
      wsClient.disconnect();
    }
  }
}
