import DashboardShell from '@/components/DashboardShell';

export default function VendorLayout({ children }: { children: React.ReactNode }) {
  return <DashboardShell role="VENDOR">{children}</DashboardShell>;
}
