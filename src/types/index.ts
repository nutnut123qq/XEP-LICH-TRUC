export type Gender = 'male' | 'female';

export type WorkerStatus = 'active' | 'off';

export type ShiftType = 'morning' | 'afternoon' | 'night';

export interface Worker {
  id: string;
  name: string;
  gender: Gender;
  status: WorkerStatus;
}

export interface Shift {
  date: string; // YYYY-MM-DD
  shiftType: ShiftType;
  workerIds: string[]; // Thay đổi từ workerId sang workerIds để hỗ trợ nhiều người
}

export interface ScheduleConfig {
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
}
