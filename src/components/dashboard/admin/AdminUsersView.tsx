"use client";

import { useDashboardLoad } from "@/lib/useDashboardLoad";

import { useCallback, useState, type FormEvent } from "react";
import { Ban, CheckCircle2, Search, ShoppingBag, Store, Users, X } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/dashboard/ConfirmDialog";
import {
  getOrderStatusVariant,
  getPaymentStatusVariant,
} from "@/components/dashboard/statusBadges";
import { PaginationControls } from "@/components/listings/PaginationControls";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { formatBDT } from "@/lib/format";
import { apiFetch } from "@/services/api";
import type { Order, UserProfile } from "@/types";

export function AdminUsersView() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [busy, setBusy] = useState(false);
  const [confirmBan, setConfirmBan] = useState<UserProfile | null>(null);
  const [confirmPromote, setConfirmPromote] = useState<UserProfile | null>(null);

  const [ordersModalUser, setOrdersModalUser] = useState<UserProfile | null>(null);
  const [userOrders, setUserOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({
        page: String(page),
        limit: "15",
      });
      if (search.trim()) qs.set("search", search.trim());

      const res = await apiFetch<UserProfile[]>(`/users?${qs.toString()}`, {
        auth: true,
      });
      setUsers(Array.isArray(res.data) ? res.data : []);
      setTotalPages(res.meta?.totalPages ?? 1);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not load users."
      );
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useDashboardLoad(loadUsers);

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    setPage(1);
    setSearch(searchInput);
  };

  const getUserId = (u: UserProfile) => String(u._id || u.id || "");

  const handleBanToggle = async () => {
    if (!confirmBan) return;
    setBusy(true);
    try {
      await apiFetch(`/users/${getUserId(confirmBan)}/ban`, {
        method: "PATCH",
        auth: true,
      });
      toast.success(
        confirmBan.isBanned
          ? `${confirmBan.name} has been unbanned.`
          : `${confirmBan.name} has been banned.`
      );
      setConfirmBan(null);
      await loadUsers();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not update ban status."
      );
    } finally {
      setBusy(false);
    }
  };

  const handlePromote = async () => {
    if (!confirmPromote) return;
    setBusy(true);
    try {
      await apiFetch(`/users/${getUserId(confirmPromote)}/promote`, {
        method: "PATCH",
        auth: true,
      });
      toast.success(`${confirmPromote.name} promoted to approved seller.`);
      setConfirmPromote(null);
      await loadUsers();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not promote user."
      );
    } finally {
      setBusy(false);
    }
  };

  const openUserOrders = async (target: UserProfile) => {
    setOrdersModalUser(target);
    setLoadingOrders(true);
    try {
      const res = await apiFetch<Order[]>(
        `/orders/admin/all?buyerId=${encodeURIComponent(getUserId(target))}&limit=20`,
        { auth: true }
      );
      setUserOrders(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not load user orders."
      );
    } finally {
      setLoadingOrders(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Manage Users
        </h1>
        <p className="text-sm text-muted-foreground">
          Search accounts, inspect orders, ban or unban users, and promote
          buyers to approved sellers.
        </p>
      </div>

      <Card className="p-4">
        <form
          onSubmit={handleSearchSubmit}
          className="flex flex-wrap items-center gap-2"
        >
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by name or email..."
              className="pl-9"
            />
          </div>
          <Button type="submit">Search</Button>
          {search && (
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setSearchInput("");
                setSearch("");
                setPage(1);
              }}
            >
              Clear
            </Button>
          )}
        </form>
      </Card>

      {loading ? (
        <Card className="space-y-3 p-6">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </Card>
      ) : users.length === 0 ? (
        <Card className="flex flex-col items-center justify-center gap-2 border-dashed p-14 text-center">
          <Users className="h-8 w-8 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">No users found.</p>
        </Card>
      ) : (
        <>
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] text-left text-sm">
                <thead className="border-b border-border bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3 font-semibold">User</th>
                    <th className="px-4 py-3 font-semibold">Role</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 text-right font-semibold">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {users.map((u) => {
                    const uid = getUserId(u);
                    return (
                      <tr key={uid} className="hover:bg-muted/20">
                        <td className="px-4 py-3">
                          <p className="font-medium text-foreground">{u.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {u.email}
                          </p>
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant="outline" className="capitalize">
                            {u.role}
                            {u.sellerStatus ? ` (${u.sellerStatus})` : ""}
                          </Badge>
                        </td>
                        <td className="px-4 py-3">
                          <Badge
                            variant={u.isBanned ? "destructive" : "success"}
                          >
                            {u.isBanned ? "Banned" : "Active"}
                          </Badge>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-1.5">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => void openUserOrders(u)}
                              className="h-8 gap-1 px-2.5 text-xs"
                            >
                              <ShoppingBag className="h-3.5 w-3.5" />
                              Orders
                            </Button>
                            {u.role === "user" && (
                              <Button
                                size="sm"
                                variant="secondary"
                                onClick={() => setConfirmPromote(u)}
                                className="h-8 gap-1 px-2.5 text-xs"
                              >
                                <Store className="h-3.5 w-3.5" />
                                Promote
                              </Button>
                            )}
                            {u.role !== "admin" && (
                              <Button
                                size="sm"
                                variant={u.isBanned ? "outline" : "destructive"}
                                onClick={() => setConfirmBan(u)}
                                className="h-8 gap-1 px-2.5 text-xs"
                              >
                                {u.isBanned ? (
                                  <>
                                    <CheckCircle2 className="h-3.5 w-3.5" />
                                    Unban
                                  </>
                                ) : (
                                  <>
                                    <Ban className="h-3.5 w-3.5" />
                                    Ban
                                  </>
                                )}
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>

          <PaginationControls
            page={page}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </>
      )}

      {/* User Orders Modal */}
      {ordersModalUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <Card className="flex max-h-[80vh] w-full max-w-2xl flex-col overflow-hidden p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b border-border pb-3">
              <div>
                <h2 className="text-lg font-semibold text-foreground">
                  Orders by {ordersModalUser.name}
                </h2>
                <p className="text-xs text-muted-foreground">
                  {ordersModalUser.email}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOrdersModalUser(null)}
                aria-label="Close modal"
                className="rounded-md p-1 text-muted-foreground hover:bg-muted"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="overflow-y-auto">
              {loadingOrders ? (
                <div className="space-y-2">
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                </div>
              ) : userOrders.length === 0 ? (
                <p className="py-10 text-center text-sm text-muted-foreground">
                  This user has not placed any orders.
                </p>
              ) : (
                <div className="divide-y divide-border">
                  {userOrders.map((order) => (
                    <div
                      key={order._id}
                      className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
                    >
                      <div>
                        <p className="font-mono text-xs font-medium">
                          #{order._id.slice(-8)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(order.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-primary">
                          {formatBDT(order.amount)}
                        </span>
                        <Badge
                          variant={getPaymentStatusVariant(order.paymentStatus)}
                        >
                          {order.paymentStatus}
                        </Badge>
                        <Badge variant={getOrderStatusVariant(order.status)}>
                          {order.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmBan)}
        variant={confirmBan?.isBanned ? "default" : "destructive"}
        title={
          confirmBan?.isBanned ? "Unban user account?" : "Ban user account?"
        }
        description={
          confirmBan?.isBanned
            ? `Restore platform access for ${confirmBan?.name || ""}?`
            : `Block ${confirmBan?.name || ""} from accessing protected APIs and actions?`
        }
        confirmLabel={confirmBan?.isBanned ? "Unban" : "Ban User"}
        loading={busy}
        onCancel={() => setConfirmBan(null)}
        onConfirm={() => void handleBanToggle()}
      />

      <ConfirmDialog
        open={Boolean(confirmPromote)}
        variant="default"
        title="Promote user to seller?"
        description={`Promote ${confirmPromote?.name || ""} directly to an approved seller account?`}
        confirmLabel="Promote to Seller"
        loading={busy}
        onCancel={() => setConfirmPromote(null)}
        onConfirm={() => void handlePromote()}
      />
    </div>
  );
}
