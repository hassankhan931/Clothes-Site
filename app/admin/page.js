import { forbidden, unauthorized } from "next/navigation";
import { getCurrentUserRecord } from "../lib/auth";
import AdminDashboard from "../components/admin/AdminDashboard";

export default async function AdminPage() {
  const user = await getCurrentUserRecord();

  if (!user) unauthorized();
  if (user.role !== "admin") forbidden();

  return <AdminDashboard />;
}
