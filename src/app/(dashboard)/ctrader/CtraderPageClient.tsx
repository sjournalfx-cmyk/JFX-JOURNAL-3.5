'use client';

import { Button } from '@/components/ui/button';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState, useCallback } from 'react';
import { useAuth } from '@/firebase/provider';

interface Account {
  ctidTraderAccountId: number;
  brokerName: string;
  accountNumber: string;
  isLive: boolean;
}

interface TraderDetails {
  balance: number;
  equity: number;
  margin: number;
  freeMargin: number;
}

interface Deal {
  dealId: string;
  symbol: string;
  volume: number;
  profit: number;
  closeTimestamp: number;
}

export default function CtraderPageClient() {
  const [connectionStatus, setConnectionStatus] = useState<'idle' | 'connecting' | 'connected' | 'failed' | 'authorizing'>('idle');
  const [message, setMessage] = useState<string | null>(null);
  const [selectedAccountId, setSelectedAccountId] = useState<number | null>(null);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [traderDetails, setTraderDetails] = useState<TraderDetails | null>(null);
  const [deals, setDeals] = useState<Deal[]>([]);

  const searchParams = useSearchParams();
  const { user, isLoading: isAuthLoading } = useAuth();

  const fetchAccounts = useCallback(async () => {
    if (!user) return;

    const idToken = await user.getIdToken();

    setConnectionStatus('authorizing');
    setMessage('Fetching cTrader accounts...');
    try {
      const response = await fetch('/api/ctrader/ws-data/accounts', {
        headers: {
          'Authorization': `Bearer ${idToken}`,
        },
      });
      if (!response.ok) {
        throw new Error(`Error: ${response.statusText}`);
      }
      const data = await response.json();
      setAccounts(data.accounts);
      setConnectionStatus('connected');
      setMessage('Accounts fetched successfully.');
    } catch (error: any) {
      console.error('Failed to fetch accounts:', error);
      setConnectionStatus('failed');
      setMessage(`Failed to fetch accounts: ${error.message}`);
    }
  }, []);

  const fetchTraderDetails = useCallback(async (accountId: number) => {
    if (!user) return;
    const idToken = await user.getIdToken();
    setTraderDetails(null);
    setMessage(`Fetching trader details for account ${accountId}...`);
    try {
      const response = await fetch(`/api/ctrader/ws-data/trader-details?accountId=${accountId}`, {
        headers: {
          'Authorization': `Bearer ${idToken}`,
        },
      });
      if (!response.ok) {
        throw new Error(`Error: ${response.statusText}`);
      }
      const data = await response.json();
      setTraderDetails(data.traderDetails);
      setMessage(`Trader details for account ${accountId} fetched successfully.`);
    } catch (error: any) {
      console.error(`Failed to fetch trader details for account ${accountId}:`, error);
      setMessage(`Failed to fetch trader details: ${error.message}`);
    }
  }, []);

  const fetchDeals = useCallback(async (accountId: number) => {
    if (!user) return;
    const idToken = await user.getIdToken();
    setDeals([]);
    setMessage(`Fetching deals for account ${accountId}...`);
    try {
      const oneMonthAgo = Date.now() - (30 * 24 * 60 * 60 * 1000); // Fetch deals for the last month
      const response = await fetch(`/api/ctrader/ws-data/deals?accountId=${accountId}&fromTimestamp=${oneMonthAgo}&toTimestamp=${Date.now()}`, {
        headers: {
          'Authorization': `Bearer ${idToken}`,
        },
      });
      if (!response.ok) {
        throw new Error(`Error: ${response.statusText}`);
      }
      const data = await response.json();
      setDeals(data.deals);
      setMessage(`Deals for account ${accountId} fetched successfully.`);
    } catch (error: any) {
      console.error(`Failed to fetch deals for account ${accountId}:`, error);
      setMessage(`Failed to fetch deals: ${error.message}`);
    }
  }, []);

  useEffect(() => {
    const oauthStatus = searchParams.get('status');
    const errorMessage = searchParams.get('message');

    if (oauthStatus === 'success' && user && !isAuthLoading) {
      fetchAccounts();
    } else if (oauthStatus === 'error') {
      setConnectionStatus('failed');
      setMessage(errorMessage || 'Failed to connect to cTrader.');
    }
  }, [searchParams, fetchAccounts]);

  useEffect(() => {
    if (selectedAccountId) {
      fetchTraderDetails(selectedAccountId);
      fetchDeals(selectedAccountId);
    }
  }, [selectedAccountId, fetchTraderDetails, fetchDeals]);

  const handleConnect = () => {
    setConnectionStatus('connecting');
    setMessage('Redirecting to cTrader for authorization...');
    window.location.href = '/api/ctrader/connect';
  };

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">cTrader Connection</h1>
      <Button onClick={handleConnect} disabled={connectionStatus === 'connecting' || connectionStatus === 'authorizing'}>
        {connectionStatus === 'connecting' ? 'Connecting...' : 'Connect to cTrader'}
      </Button>

      {message && <p className="mt-4">{message}</p>}

      {connectionStatus === 'authorizing' && <p>Authorizing application and fetching accounts...</p>}

      {accounts.length > 0 && (
        <div className="mt-4">
          <h2 className="text-xl font-semibold">Your Accounts</h2>
          <ul>
            {accounts.map((account) => (
              <li key={account.ctidTraderAccountId}>
                <Button variant="link" onClick={() => setSelectedAccountId(account.ctidTraderAccountId)}>
                  {account.brokerName} - {account.accountNumber} {account.isLive ? '(Live)' : '(Demo)'}
                </Button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {selectedAccountId && (
        <div className="mt-4">
          <h2 className="text-xl font-semibold">Details for Account: {selectedAccountId}</h2>
          {traderDetails ? (
            <div>
              <p>Balance: {traderDetails.balance}</p>
              <p>Equity: {traderDetails.equity}</p>
              <p>Margin: {traderDetails.margin}</p>
              <p>Free Margin: {traderDetails.freeMargin}</p>
            </div>
          ) : (
            <p>Fetching trader details...</p>
          )}

          {deals.length > 0 && (
            <div className="mt-4">
              <h3 className="text-lg font-semibold">Closed Trades (Deals)</h3>
              <ul>
                {deals.map((deal) => (
                  <li key={deal.dealId}>
                    {new Date(deal.closeTimestamp).toLocaleString()} - {deal.symbol} - {deal.volume} - Profit: {deal.profit}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
