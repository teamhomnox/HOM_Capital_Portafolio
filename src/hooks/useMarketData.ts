import { useState, useEffect, useCallback } from 'react';
import { marketMetrics, apiEndpoints, MarketMetric, ApiEndpoint } from '../data/marketData';

interface UseMarketDataReturn {
  metrics: MarketMetric[];
  endpoints: ApiEndpoint[];
  loading: boolean;
  lastFetched: string | null;
  refresh: () => void;
  refreshing: boolean;
}

export function useMarketData(): UseMarketDataReturn {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [metrics, setMetrics] = useState<MarketMetric[]>([]);
  const [endpoints, setEndpoints] = useState<ApiEndpoint[]>([]);
  const [lastFetched, setLastFetched] = useState<string | null>(null);

  const fetchData = useCallback((isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    const delay = isRefresh ? 1400 : 1800;

    setTimeout(() => {
      setMetrics(marketMetrics);
      setEndpoints(apiEndpoints);
      setLastFetched(new Date().toLocaleTimeString('en-US', { hour12: false }));
      setLoading(false);
      setRefreshing(false);
    }, delay);
  }, []);

  useEffect(() => {
    fetchData(false);
  }, [fetchData]);

  const refresh = useCallback(() => {
    fetchData(true);
  }, [fetchData]);

  return { metrics, endpoints, loading, lastFetched, refresh, refreshing };
}
