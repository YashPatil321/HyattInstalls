import { redirect } from 'next/navigation';
import { isOwner } from '@/lib/auth';
import { emailConfigured } from '@/lib/notify';
import Dashboard from '@/components/dashboard/Dashboard';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  if (!(await isOwner())) redirect('/dashboard/login');
  return <Dashboard emailReady={emailConfigured()} partnerReady={!!process.env.PARTNER_API_KEY} />;
}
