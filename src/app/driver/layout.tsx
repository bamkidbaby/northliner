import { DashboardHeader } from "@/components/account/DashboardHeader";
import { requireRole } from "@/lib/portal";

export const metadata = { title: "My trips", robots: { index: false } };

export default async function Layout({ children }: { children: React.ReactNode }) {
  const { user } = await requireRole("driver");
  return (
    <>
      <DashboardHeader role="driver" email={user.email} />
      <div className="page-shell py-12">{children}</div>
    </>
  );
}
