import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell } from 'lucide-react';
import api from '../services/api';

const POLL_MS = 60_000;

function linkForType(type) {
  switch (type) {
    case 'PAYMENT_RECEIVED':
      return '/dashboard/transactions';
    case 'WITHDRAWAL_STATUS':
    case 'LOW_WALLET':
      return '/dashboard/wallet';
    case 'ROUTER_OFFLINE':
      return '/dashboard/locations';
    default:
      return '/dashboard';
  }
}

function formatTime(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return d.toLocaleString('en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export default function NotificationBell() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const panelRef = useRef(null);

  const fetchUnread = useCallback(async () => {
    try {
      const { data } = await api.get('/api/owner/notifications/unread-count');
      setUnread(data.count || 0);
    } catch {
      // ignore poll errors
    }
  }, []);

  const fetchList = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/api/owner/notifications', { params: { limit: 20 } });
      setItems(data.notifications || []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUnread();
    const id = setInterval(fetchUnread, POLL_MS);
    return () => clearInterval(id);
  }, [fetchUnread]);

  useEffect(() => {
    if (!open) return undefined;
    fetchList();
    function onDocClick(e) {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [open, fetchList]);

  async function handleOpenToggle() {
    setOpen((v) => !v);
  }

  async function markRead(id) {
    try {
      await api.post(`/api/owner/notifications/${id}/read`);
      setItems((prev) =>
        prev.map((n) => (n.id === id ? { ...n, readAt: n.readAt || new Date().toISOString() } : n))
      );
      setUnread((c) => Math.max(0, c - 1));
    } catch {
      // ignore
    }
  }

  async function markAllRead() {
    try {
      await api.post('/api/owner/notifications/read-all');
      setItems((prev) =>
        prev.map((n) => ({ ...n, readAt: n.readAt || new Date().toISOString() }))
      );
      setUnread(0);
    } catch {
      // ignore
    }
  }

  async function openItem(n) {
    if (!n.readAt) {
      await markRead(n.id);
    }
    setOpen(false);
    navigate(linkForType(n.type));
  }

  return (
    <div className="relative" ref={panelRef}>
      <button
        type="button"
        onClick={handleOpenToggle}
        className="relative p-2 rounded-lg text-navy/70 hover:text-navy hover:bg-navy/[0.04] transition-colors"
        aria-label="Notifications"
        aria-expanded={open}
      >
        <Bell className="w-5 h-5" strokeWidth={1.75} />
        {unread > 0 && (
          <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full bg-brand text-white text-[10px] font-semibold flex items-center justify-center leading-none">
            {unread > 99 ? '99+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-[min(100vw-2rem,22rem)] bg-white border border-gray-200 rounded-xl shadow-lg z-30 overflow-hidden animate-fade-in">
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
            <p className="text-sm font-semibold text-navy">Notifications</p>
            {unread > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                className="text-xs font-medium text-brand hover:text-brand/80"
              >
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto">
            {loading && items.length === 0 && (
              <p className="px-4 py-8 text-sm text-navy/45 text-center">Loading...</p>
            )}
            {!loading && items.length === 0 && (
              <p className="px-4 py-8 text-sm text-navy/45 text-center">No notifications yet</p>
            )}
            {items.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => openItem(n)}
                className={`w-full text-left px-4 py-3 border-b border-gray-50 hover:bg-navy/[0.03] transition-colors ${
                  !n.readAt ? 'bg-brand/[0.04]' : ''
                }`}
              >
                <div className="flex items-start gap-2">
                  {!n.readAt && (
                    <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-brand shrink-0" />
                  )}
                  <div className={!n.readAt ? '' : 'pl-3.5'}>
                    <p className="text-sm font-medium text-navy">{n.title}</p>
                    <p className="text-xs text-navy/55 mt-0.5 line-clamp-2">{n.body}</p>
                    <p className="text-[11px] text-navy/35 mt-1">{formatTime(n.createdAt)}</p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
