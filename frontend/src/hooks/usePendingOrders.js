/**
 * Custom Hook for Pending Orders Count
 * Fetches and updates pending orders count
 */

import { useState, useEffect } from 'react';
import { getPendingOrdersCount } from '../api/orderApi';

export const usePendingOrders = (isAdmin, refreshInterval = 30000) => {
  const [pendingCount, setPendingCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchPendingCount = async () => {
    if (!isAdmin) {
      setPendingCount(0);
      setLoading(false);
      return;
    }

    try {
      const response = await getPendingOrdersCount();
      if (response.success) {
        setPendingCount(response.count || 0);
      }
    } catch (error) {
      console.error('Error fetching pending orders count:', error);
      setPendingCount(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingCount();

    // Set up polling if admin is logged in
    let interval;
    if (isAdmin && refreshInterval > 0) {
      interval = setInterval(fetchPendingCount, refreshInterval);
    }

    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin, refreshInterval]);

  return { pendingCount, loading, refresh: fetchPendingCount };
};

