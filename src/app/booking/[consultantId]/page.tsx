import { notFound } from 'next/navigation';
import { fetchConsultantById } from '@/lib/consultants-db';
import { BookingClient } from './BookingClient';

interface Props {
  params: Promise<{ consultantId: string }>;
}

export default async function BookingPage({ params }: Props) {
  const { consultantId } = await params;
  const consultant = await fetchConsultantById(consultantId);
  if (!consultant) notFound();

  return <BookingClient consultant={consultant} />;
}
