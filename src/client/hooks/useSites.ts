import { useEffect, useState } from 'react';
import type { SitesResponse } from '../../shared/types';
import { api } from '../api';

export function useSites() {
  const [data, setData] = useState<SitesResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .sites()
      .then(setData)
      .catch((e: Error) => setError(e.message));
  }, []);

  return { data, error };
}
