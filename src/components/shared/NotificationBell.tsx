"use client";

import { useDashboardLoad } from "@/lib/useDashboardLoad";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, CheckCheck } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { apiFetch } from "@/services/api";

interface NotificationItem {
  _id: string;
  type: string;
  title: string;
  message: string;
  link?: string;
  isRead: boolean;
  createdAt: string;
}

interface NotificationsPayload {
  notifications: NotificationItem[];
  unreadCount: number;
}

function formatRelativeTime(isoDate: string): string {
  const diffSec = Math.max(
    0,
    Math.floor((Date.now() - new Date(isoDate).getTime()) / 1000)
  );
  if (diffSec < 60) return "just now";
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export function NotificationBell() {
  const { user } = useAuth();
  return user ? <AccountBell key={user.email} /> : null;
}

function AccountBell() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const loadNotifications = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await apiFetch<NotificationsPayload>("/notifications", {
        auth: true,
      });
      if (res.data) {
        setItems(res.data.notifications ?? []);
        setUnreadCount(Number(res.data.unreadCount ?? 0));
      }
    } catch {
      // Fail quietly so header stays usable
    } finally {
      setLoading(false);
    }
  }, [user]);

  useDashboardLoad(loadNotifications);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  if (!user) return null;

  const handleToggle = () => {
    const next = !open;
    setOpen(next);
    if (next) void loadNotifications();
  };

  const handleMarkRead = async (item: NotificationItem) => {
    setOpen(false);
    if (item.isRead) return;

    setItems((prev) =>
      prev.map((n) => (n._id === item._id ? { ...n, isRead: true } : n))
    );
    setUnreadCount((prev) => Math.max(0, prev - 1));

    try {
      await apiFetch(`/notifications/${item._id}/read`, {
        method: "PATCH",
        auth: true,
      });
    } catch {
      void loadNotifications();
    }
  };

  const handleMarkAllRead = async () => {
    setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);
    try {
      await apiFetch("/notifications/read-all", {
        method: "PATCH",
        auth: true,
      });
    } catch {
      void loadNotifications();
    }
  };

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={handleToggle}
        aria-label="Notifications"
        aria-expanded={open}
        className="relative flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:bg-muted"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-bold text-destructive-foreground">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.14 }}
            className="absolute right-0 mt-2 w-80 overflow-hidden rounded-xl border border-border bg-popover text-popover-foreground shadow-xl sm:w-96"
          >
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <p className="text-sm font-semibold">Notifications</p>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={() => void handleMarkAllRead()}
                  className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                >
                  <CheckCheck className="h-3.5 w-3.5" />
                  Mark all as read
                </button>
              )}
            </div>

            <div className="max-h-80 overflow-y-auto">
              {loading && items.length === 0 ? (
                <p className="p-6 text-center text-xs text-muted-foreground">
                  Loading notifications...
                </p>
              ) : items.length === 0 ? (
                <p className="p-6 text-center text-xs text-muted-foreground">
                  You&apos;re all caught up! No notifications yet.
                </p>
              ) : (
                <div className="divide-y divide-border">
                  {items.map((item) => {
                    const content = (
                      <div
                        className={`flex items-start gap-3 px-4 py-3 transition-colors hover:bg-muted/50 ${
                          item.isRead ? "opacity-75" : "bg-primary/[0.03]"
                        }`}
                      >
                        <span
                          className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                            item.isRead ? "bg-transparent" : "bg-primary"
                          }`}
                        />
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <div className="flex items-center justify-between gap-2">
                            <p className="truncate text-xs font-semibold text-foreground">
                              {item.title}
                            </p>
                            <span className="shrink-0 text-[10px] text-muted-foreground">
                              {formatRelativeTime(item.createdAt)}
                            </span>
                          </div>
                          <p className="line-clamp-2 text-xs text-muted-foreground">
                            {item.message}
                          </p>
                        </div>
                      </div>
                    );

                    return item.link ? (
                      <Link
                        key={item._id}
                        href={item.link}
                        onClick={() => void handleMarkRead(item)}
                      >
                        {content}
                      </Link>
                    ) : (
                      <button
                        key={item._id}
                        type="button"
                        onClick={() => void handleMarkRead(item)}
                        className="w-full text-left"
                      >
                        {content}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
