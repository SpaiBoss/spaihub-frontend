import { useEffect, useState } from 'react';
import api from '../services/api';

export function resolveOwnerAppDownloadUrl() {
  const base = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');
  if (base) return `${base}/api/public/owner-app/download`;
  if (typeof window !== 'undefined') {
    return `${window.location.origin}/api/public/owner-app/download`;
  }
  return '/api/public/owner-app/download';
}

let cachedRelease = null;
let inflight = null;

async function fetchOwnerAppRelease() {
  if (cachedRelease) return cachedRelease;
  if (inflight) return inflight;
  inflight = api
    .get('/api/public/owner-app')
    .then((res) => {
      cachedRelease = res.data || { available: false };
      return cachedRelease;
    })
    .catch(() => {
      cachedRelease = { available: false };
      return cachedRelease;
    })
    .finally(() => {
      inflight = null;
    });
  return inflight;
}

export function useOwnerAppRelease() {
  const [data, setData] = useState(cachedRelease || { available: false });
  const [loading, setLoading] = useState(!cachedRelease);

  useEffect(() => {
    let cancelled = false;
    fetchOwnerAppRelease().then((next) => {
      if (!cancelled) {
        setData(next);
        setLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return {
    loading,
    available: Boolean(data?.available),
    versionLabel: data?.versionLabel,
    releaseNotes: data?.releaseNotes,
    downloadCount: data?.downloadCount ?? 0,
    publishedAt: data?.publishedAt,
    downloadUrl: resolveOwnerAppDownloadUrl(),
  };
}