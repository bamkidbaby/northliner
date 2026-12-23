import { DashboardHeader } from "@/components/account/DashboardHeader";
import { requireRole } from "@/lib/portal";

export const metadata = { title: "My account", robots: { index: false } };

export default async function Layout({ children }: { children: React.ReactNode }) {
  const { user } = await requireRole("client");
  return (
    <>
      <DashboardHeader role="client" email={user.email} />
      <div className="page-shell py-12">{children}</div>
    </>
  );
}
