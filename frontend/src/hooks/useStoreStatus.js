import { useCallback, useEffect, useState } from 'react';
import { getPublicShopInfo, getPublicStoreStatus } from '../features/menu/menuApi.js';

export function useStoreStatus() {
  const [storeStatus, setStoreStatus] = useState(() => getPublicStoreStatus());
  const [shopInfo, setShopInfo] = useState(() => getPublicShopInfo());

  const refresh = useCallback(() => {
    setStoreStatus(getPublicStoreStatus());
    setShopInfo(getPublicShopInfo());
  }, []);

  useEffect(() => {
    const timer = setInterval(refresh, 30000);
    return () => clearInterval(timer);
  }, [refresh]);

  return { storeStatus, shopInfo, refresh };
}
