"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ShieldCheck, UserPlus } from "lucide-react";
import type { AppRole, StaffUser } from "@/types/database";
import {
  createStaffUserAction,
  toggleUserActiveAction,
  toggleUserRoleAction,
} from "@/app/admin/users/actions";

const ROLES: AppRole[] = ["super_admin", "content_manager", "sales_manager"];

export function UserRoleManager({ staffList }: { staffList: StaffUser[] }) {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<AppRole>("sales_manager");
  const [creating, setCreating] = useState(false);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await createStaffUserAction({
        full_name: fullName,
        email,
        password,
        role,
      });
      if (res.error) toast.error(res.error);
      else {
        toast.success("Staff account created.");
        setFullName("");
        setEmail("");
        setPassword("");
        router.refresh();
      }
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-plum-deep">
          Staff &amp; Role Management
        </h1>
        <p className="text-sm text-muted">
          Assign Super Admin, Content Manager, and Sales Manager permissions
          enforced by PostgreSQL RLS.
        </p>
      </div>

      {/* Add Staff Member */}
      <form
        onSubmit={handleCreate}
        className="rounded-2xl border border-border-warm bg-white p-6 space-y-4 shadow-xs"
      >
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-plum">
          <UserPlus className="h-4 w-4" aria-hidden="true" />
          <span>Create Staff Account</span>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <input
            type="text"
            required
            placeholder="Full Name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="min-h-10 rounded-lg border border-border-warm px-3 text-sm"
          />
          <input
            type="email"
            required
            placeholder="Staff Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="min-h-10 rounded-lg border border-border-warm px-3 text-sm"
          />
          <input
            type="password"
            required
            minLength={8}
            placeholder="Temporary Password (8+ chars)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="min-h-10 rounded-lg border border-border-warm px-3 text-sm"
          />
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as AppRole)}
            className="min-h-10 rounded-lg border border-border-warm px-3 text-sm bg-white"
          >
            <option value="sales_manager">Sales / Enquiry Manager</option>
            <option value="content_manager">Content Manager</option>
            <option value="super_admin">Super Admin</option>
          </select>
        </div>
        <button
          type="submit"
          disabled={creating}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-plum px-5 text-xs font-semibold text-ivory-light"
        >
          {creating ? "Creating..." : "Create Staff User"}
        </button>
      </form>

      {/* Staff Table */}
      <div className="rounded-2xl border border-border-warm bg-white overflow-x-auto shadow-xs">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border-warm bg-ivory/60 text-xs uppercase text-muted">
              <th scope="col" className="py-3 px-4">Staff Member</th>
              <th scope="col" className="py-3 px-4">Assigned Roles</th>
              <th scope="col" className="py-3 px-4">Account Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-warm">
            {staffList.map((u) => (
              <tr key={u.id}>
                <td className="py-3 px-4">
                  <p className="font-semibold text-plum-deep">{u.full_name}</p>
                  <p className="text-xs text-muted">{u.email}</p>
                </td>
                <td className="py-3 px-4">
                  <div className="flex flex-wrap gap-2">
                    {ROLES.map((r) => {
                      const active = u.roles.includes(r);
                      return (
                        <label
                          key={r}
                          className="inline-flex items-center gap-1.5 rounded-full border border-border-warm px-3 py-1 text-xs font-medium cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={active}
                            onChange={async (e) => {
                              const res = await toggleUserRoleAction(
                                u.id,
                                r,
                                e.target.checked
                              );
                              if (res.error) toast.error(res.error);
                              else {
                                toast.success("Updated role.");
                                router.refresh();
                              }
                            }}
                            className="accent-plum h-3.5 w-3.5"
                          />
                          <span>{r.replace("_", " ")}</span>
                        </label>
                      );
                    })}
                  </div>
                </td>
                <td className="py-3 px-4">
                  <button
                    type="button"
                    onClick={async () => {
                      const res = await toggleUserActiveAction(
                        u.id,
                        !u.is_active
                      );
                      if (res.error) toast.error(res.error);
                      else {
                        toast.success(
                          u.is_active ? "Account deactivated." : "Account active."
                        );
                        router.refresh();
                      }
                    }}
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
                      u.is_active
                        ? "bg-jade/12 text-jade"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    {u.is_active ? "Active" : "Inactive"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
