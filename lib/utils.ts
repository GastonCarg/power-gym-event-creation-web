import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function calculateTotalRevenue(paidRegistrations: any[] | null): number {
  return (
    paidRegistrations?.reduce((sum, reg) => {
      return sum + (reg.events?.price || 0);
    }, 0) || 0
  );
}
