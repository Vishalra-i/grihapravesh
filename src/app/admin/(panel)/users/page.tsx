import { requirePermission } from "@/lib/auth/guards";
import { ROLE_LABELS, type Role } from "@/lib/auth/permissions";
import { connectToDatabase } from "@/lib/mongodb";
import { formatDateTime } from "@/lib/utils";
import { AdminUser } from "@/models/AdminUser";
import { Outlet } from "@/models/Outlet";
import { createUserAction, updateUserAction } from "@/app/admin/actions/users";
import { CreateUserForm, UserRowForm } from "@/components/admin/UserForms";

export const metadata = { title: "Users" };

export default async function UsersPage() {
  const admin = await requirePermission("users:manage");

  await connectToDatabase();
  const users = await AdminUser.find().sort({ createdAt: 1 }).select("name email role outlet isActive mustChangePassword lastLoginAt").lean();
  const outlets = await Outlet.find().sort({ name: 1 }).select("name isActive").lean();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-3xl font-bold">Users</h1>
        <p className="mt-1 text-sm text-charcoal/60">Create staff accounts, change roles, reset passwords and deactivate access.</p>
      </div>

      <section className="bg-white p-6">
        <h2 className="mb-4 font-heading text-lg font-bold">Add a user</h2>
        <CreateUserForm action={createUserAction} outlets={outlets.map((outlet) => ({ id: String(outlet._id), name: outlet.name, isActive: outlet.isActive }))} />
        <p className="mt-4 text-xs text-charcoal/60">New users get a temporary password and must change it at first sign-in. Share it privately.</p>
      </section>

      <section className="overflow-x-auto bg-white">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-charcoal text-ivory">
            <tr>
              <th className="px-4 py-3 font-semibold">Name</th>
              <th className="px-4 py-3 font-semibold">Last sign-in</th>
              <th className="px-4 py-3 font-semibold">Role, status and password</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-charcoal/10">
            {users.map((user) => (
              <tr key={String(user._id)} className="align-top">
                <td className="px-4 py-4">
                  <p className="font-semibold">{user.name}</p>
                  <p className="text-xs text-charcoal/60">{user.email}</p>
                  {user.mustChangePassword && <p className="mt-1 text-xs text-amber-800">Must change password</p>}
                  {!user.isActive && <p className="mt-1 text-xs text-red-700">Deactivated</p>}
                </td>
                <td className="px-4 py-4 whitespace-nowrap">{formatDateTime(user.lastLoginAt)}</td>
                <td className="px-4 py-4">
                  <UserRowForm
                    userId={String(user._id)}
                    role={user.role as Role}
                    isActive={user.isActive}
                    isSelf={String(user._id) === admin.id}
                    outletId={user.outlet ? String(user.outlet) : ""}
                    outlets={outlets.map((outlet) => ({ id: String(outlet._id), name: outlet.name, isActive: outlet.isActive }))}
                    action={updateUserAction.bind(null, String(user._id))}
                  />
                  <p className="mt-2 text-xs text-charcoal/50">{ROLE_LABELS[user.role as Role]}</p>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
