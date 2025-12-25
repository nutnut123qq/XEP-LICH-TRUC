'use client';

import { useState, useMemo } from 'react';
import { Worker, Shift, ShiftType } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatDate, getShiftName, getShiftColor, getWeekDates } from '@/lib/scheduler';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface ScheduleCalendarProps {
  shifts: Shift[];
  workers: Worker[];
  startDate: string;
  endDate: string;
}

export default function ScheduleCalendar({
  shifts,
  workers,
  startDate,
  endDate,
}: ScheduleCalendarProps) {
  // Khởi tạo tuần đầu tiên dựa trên startDate
  const [currentWeekStart, setCurrentWeekStart] = useState<Date | null>(() => 
    startDate ? new Date(startDate) : null
  );

  // Lấy 7 ngày của tuần hiện tại
  const weekDates = useMemo(() => {
    if (!currentWeekStart) return [];
    return getWeekDates(currentWeekStart);
  }, [currentWeekStart]);

  // Nhóm ca theo ngày và loại ca
  const shiftsByDateAndType = useMemo(() => {
    const grouped = new Map<string, Map<ShiftType, string[]>>();
    
    shifts.forEach((shift) => {
      if (!grouped.has(shift.date)) {
        grouped.set(shift.date, new Map());
      }
      const dateMap = grouped.get(shift.date)!;
      dateMap.set(shift.shiftType, shift.workerIds);
    });
    
    return grouped;
  }, [shifts]);

  // Lấy tên công nhân
  const getWorkerName = (workerId: string) => {
    const worker = workers.find((w) => w.id === workerId);
    return worker?.name || 'Unknown';
  };

  // Chuyển tuần
  const goToPreviousWeek = () => {
    if (!currentWeekStart) return;
    const newDate = new Date(currentWeekStart);
    newDate.setDate(newDate.getDate() - 7);
    
    // Không cho quay về trước ngày bắt đầu
    if (newDate >= new Date(startDate)) {
      setCurrentWeekStart(newDate);
    }
  };

  const goToNextWeek = () => {
    if (!currentWeekStart) return;
    const newDate = new Date(currentWeekStart);
    newDate.setDate(newDate.getDate() + 7);
    
    // Không cho đi quá ngày kết thúc
    if (newDate <= new Date(endDate)) {
      setCurrentWeekStart(newDate);
    }
  };

  const canGoPrevious = currentWeekStart && currentWeekStart > new Date(startDate);
  const canGoNext = currentWeekStart && 
    new Date(currentWeekStart.getTime() + 7 * 24 * 60 * 60 * 1000) <= new Date(endDate);

  if (shifts.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Lịch trực</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-center py-8">
            Chưa có lịch trực. Vui lòng nhấn &quot;Xếp lịch trực&quot; để tạo lịch.
          </p>
        </CardContent>
      </Card>
    );
  }

  if (!currentWeekStart) {
    return null;
  }

  const shiftTypes: ShiftType[] = ['morning', 'afternoon', 'night'];

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Lịch trực tuần</CardTitle>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={goToPreviousWeek}
              disabled={!canGoPrevious}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-sm font-medium px-4">
              {new Date(weekDates[0]).toLocaleDateString('vi-VN', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric'
              })}
              {' - '}
              {new Date(weekDates[6]).toLocaleDateString('vi-VN', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric'
              })}
            </span>
            <Button
              variant="outline"
              size="icon"
              onClick={goToNextWeek}
              disabled={!canGoNext}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-24">Ca</TableHead>
                {weekDates.map((date) => (
                  <TableHead key={date} className="text-center min-w-32">
                    {formatDate(date)}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {shiftTypes.map((shiftType) => (
                <TableRow key={shiftType}>
                  <TableCell className="font-semibold">
                    <span className={`inline-block px-3 py-1 rounded-md ${getShiftColor(shiftType)}`}>
                      {getShiftName(shiftType)}
                    </span>
                  </TableCell>
                  {weekDates.map((date) => {
                    const dateShifts = shiftsByDateAndType.get(date);
                    const workerIds = dateShifts?.get(shiftType) || [];
                    
                    return (
                      <TableCell key={date} className="text-center align-top p-2">
                        {workerIds.length > 0 ? (
                          <div className="space-y-1">
                            {workerIds.map((workerId, idx) => (
                              <div
                                key={`${date}-${shiftType}-${workerId}-${idx}`}
                                className="text-xs bg-gray-50 border border-gray-200 rounded px-2 py-1"
                              >
                                {getWorkerName(workerId)}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground">-</span>
                        )}
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
