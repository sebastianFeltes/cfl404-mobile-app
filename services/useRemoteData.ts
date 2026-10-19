import { useCallback, useEffect, useState } from 'react';

export function useRemoteData<T>(load: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const reload = useCallback(() => {
    let active = true;
    setLoading(true);
    setError('');
    load()
      .then((value) => {
        if (active) setData(value);
      })
      .catch((err: Error) => {
        if (active) setError(err.message || 'No se pudo cargar la información');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [load]);

  useEffect(() => {
    const cancel = reload();
    return cancel;
  }, [reload]);

  return { data, error, loading, reload };
}
