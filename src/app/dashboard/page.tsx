import { getDashboardData } from '../actions';
import DashboardClient from './DashboardClient';

// Ensure the page is not statically cached
export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const initialData = await getDashboardData();
  return <DashboardClient initialData={initialData} />;
}
