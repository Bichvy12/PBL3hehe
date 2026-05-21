export type ShiftName = 'Ca sáng' | 'Ca chiều' | 'Ca tối';
export type ShiftStatus = 'open' | 'closed';

export interface Shift {
  id: string;
  name: ShiftName;
  openingCash: number;
  openedAt: string;
  closedAt?: string;
  status: ShiftStatus;
}