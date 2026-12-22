'use client';

import { useParams } from 'next/navigation';
import BidSubmissionForm from '@/components/BidSubmissionForm';

export default function WebsiteSubmitBidPage() {
  const params = useParams<{ id: string }>();
  return <BidSubmissionForm bidId={params.id} mode="website" />;
}
