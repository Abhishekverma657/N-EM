'use client';

import { useParams } from 'next/navigation';
import BidSubmissionForm from '@/components/BidSubmissionForm';

export default function DashboardSubmitBidPage() {
  const params = useParams<{ id: string }>();
  return <BidSubmissionForm bidId={params.id} mode="dashboard" />;
}
