// Thin wrapper — patient pages import this instead of DashboardLayout
// so we can swap the layout without touching every page
import { ReactNode } from 'react';
import { PatientLayout } from './PatientLayout';

interface Props {
  children: ReactNode;
  title: string;
  subtitle?: string;
}

export function PatientDashboardLayout({ children, title }: Props) {
  return <PatientLayout title={title}>{children}</PatientLayout>;
}
