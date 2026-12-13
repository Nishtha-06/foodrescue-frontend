import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiRequest } from "../services/api";

const dateLabel = (value) => new Date(value).toLocaleString([], { dateStyle: "short", timeStyle: "short" });

export default function NotificationCenter() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const refreshCount = useCallback(async () => {
    if (!localStorage.getItem("token")) return;
    try {
      const result = await apiRequest("/notifications/unread-count");
      setUnreadCount(result.unreadCount || 0);
    } catch {
      // Keep the last known badge count when a transient request fails.
    }
  }, []);

  const loadPage = useCallback(async (pageNumber = 1, append = false) => {
    setLoading(true);
    setError("");
    try {
      const result = await apiRequest(`/notifications?page=${pageNumber}&limit=8`);
      setNotifications((current) => append ? [...current, ...result.notifications] : result.notifications);
      setUnreadCount(result.unreadCount || 0);
      setPage(pageNumber);
      setHasMore(pageNumber < (result.pagination?.pages || 0));
    } catch (loadError) {
      setError(loadError.message || "Unable to load notifications.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshCount();
    const timer = window.setInterval(refreshCount, 60_000);
    return () => window.clearInterval(timer);
  }, [refreshCount]);

  const markRead = async (notification) => {
    if (notification.isRead) return;
    try {
      await apiRequest(`/notifications/${notification._id}/read`, { method: "PATCH" });
      setNotifications((current) => current.map((entry) => entry._id === notification._id ? { ...entry, isRead: true } : entry));
      setUnreadCount((count) => Math.max(0, count - 1));
    } catch (actionError) {
      setError(actionError.message || "Unable to mark notification as read.");
    }
  };

  const handleNotificationClick = async (notification) => {
    await markRead(notification);
    setOpen(false);
    let role = null;
    try {
      role = JSON.parse(localStorage.getItem("user") || "null")?.role;
    } catch {
      // Navigation remains available even if the cached profile is malformed.
    }
    if (notification.relatedListing?._id) navigate(`/food/${notification.relatedListing._id}`);
    else if (role === "PROVIDER" && notification.relatedReservation) navigate("/provider");
    else if (notification.relatedReservation) navigate("/reservations");
  };

  const markAllRead = async () => {
    try {
      await apiRequest("/notifications/read-all", { method: "PATCH" });
      setNotifications((current) => current.map((entry) => ({ ...entry, isRead: true })));
      setUnreadCount(0);
    } catch (actionError) {
      setError(actionError.message || "Unable to mark notifications as read.");
    }
  };

  const deleteNotification = async (event, notificationId) => {
    event.stopPropagation();
    try {
      await apiRequest(`/notifications/${notificationId}`, { method: "DELETE" });
      setNotifications((current) => current.filter((entry) => entry._id !== notificationId));
      await refreshCount();
    } catch (actionError) {
      setError(actionError.message || "Unable to delete notification.");
    }
  };

  if (!localStorage.getItem("token")) return null;

  return <div className="relative">
    <button type="button" onClick={() => { const next = !open; setOpen(next); if (next) loadPage(1); }} aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ""}`} aria-expanded={open} className="relative inline-flex h-9 w-9 items-center justify-center rounded-full text-[#3d4947] transition-colors hover:bg-[#f2f3ff] hover:text-[#00685f]">
      <span className="material-symbols-outlined">notifications</span>
      {unreadCount > 0 && <span className="absolute -right-1 -top-1 min-w-5 rounded-full bg-[#fd651e] px-1 text-center text-[10px] font-bold leading-5 text-white">{unreadCount > 99 ? "99+" : unreadCount}</span>}
    </button>
    {open && <section className="absolute right-0 top-full z-[60] mt-3 flex max-h-[min(75vh,600px)] w-[min(24rem,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-2xl border border-[#e4e9e7] bg-white shadow-2xl" aria-label="Notification center">
      <header className="flex items-center justify-between border-b border-[#eaedff] px-4 py-3"><div><h2 className="font-headline font-bold text-[#131b2e]">Notifications</h2><p className="text-xs text-[#6d7a77]">{unreadCount} unread</p></div><button type="button" onClick={markAllRead} disabled={!unreadCount} className="text-xs font-bold text-[#00685f] hover:underline disabled:cursor-default disabled:opacity-40">Mark all as read</button></header>
      {error && <p role="alert" className="px-4 py-2 text-xs text-red-700">{error}</p>}
      <div className="overflow-y-auto">
        {!loading && notifications.length === 0 && !error && <div className="px-5 py-10 text-center"><span className="material-symbols-outlined text-3xl text-[#9aa6a3]">notifications_off</span><p className="mt-2 text-sm font-semibold text-[#53615e]">You&apos;re all caught up</p><p className="mt-1 text-xs text-[#6d7a77]">New updates will appear here.</p></div>}
        {notifications.map((notification) => <article key={notification._id} className={`border-b border-[#eaedff] px-4 py-3 ${notification.isRead ? "bg-white" : "bg-[#e5f6f2]/70"}`}>
          <button type="button" onClick={() => handleNotificationClick(notification)} className="w-full text-left"><div className="flex items-start gap-2"><span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${notification.isRead ? "bg-transparent" : "bg-[#008378]"}`} /><span className="min-w-0 flex-1"><span className="block text-sm font-bold text-[#131b2e]">{notification.title}</span><span className="mt-0.5 block text-xs leading-relaxed text-[#53615e]">{notification.message}</span><time className="mt-1.5 block text-[10px] text-[#6d7a77]">{dateLabel(notification.createdAt)}</time></span></div></button>
          <div className="mt-2 flex justify-end gap-3">{!notification.isRead && <button type="button" onClick={() => markRead(notification)} className="text-[11px] font-semibold text-[#00685f] hover:underline">Mark read</button>}<button type="button" onClick={(event) => deleteNotification(event, notification._id)} className="text-[11px] font-semibold text-[#ba1a1a] hover:underline">Delete</button></div>
        </article>)}
        {loading && <p className="px-4 py-5 text-center text-xs text-[#6d7a77]">Loading notifications…</p>}
      </div>
      {hasMore && <button type="button" disabled={loading} onClick={() => loadPage(page + 1, true)} className="border-t border-[#eaedff] px-4 py-3 text-xs font-bold text-[#00685f] hover:bg-[#f4fffc] disabled:opacity-50">Load older notifications</button>}
    </section>}
  </div>;
}
