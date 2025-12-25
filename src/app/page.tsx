'use client';

import { useState } from 'react';
import { Worker, Shift } from '@/types';
import WorkerManagement from '@/components/WorkerManagement';
import WorkerStats from '@/components/WorkerStats';
import ScheduleConfig from '@/components/ScheduleConfig';
import ScheduleCalendar from '@/components/ScheduleCalendar';
import { generateSchedule } from '@/lib/scheduler';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';

export default function Home() {
  const [workers, setWorkers] = useState<Worker[]>([
    // Dữ liệu mẫu - 14 công nhân (12 nam + 2 nữ)
    { id: '1', name: 'Nguyễn Văn Nam', gender: 'male', status: 'active' },
    { id: '2', name: 'Trần Văn Minh', gender: 'male', status: 'active' },
    { id: '3', name: 'Lê Văn Tiến', gender: 'male', status: 'active' },
    { id: '4', name: 'Phạm Văn Đạt', gender: 'male', status: 'active' },
    { id: '5', name: 'Hoàng Văn Huy', gender: 'male', status: 'active' },
    { id: '6', name: 'Vũ Văn Thắng', gender: 'male', status: 'active' },
    { id: '7', name: 'Đặng Văn Dũng', gender: 'male', status: 'active' },
    { id: '8', name: 'Bùi Văn Tú', gender: 'male', status: 'active' },
    { id: '9', name: 'Đinh Văn Thành', gender: 'male', status: 'active' },
    { id: '10', name: 'Đỗ Văn Long', gender: 'male', status: 'active' },
    { id: '11', name: 'Ngô Văn Quang', gender: 'male', status: 'active' },
    { id: '12', name: 'Dương Văn Hải', gender: 'male', status: 'active' },
    { id: '13', name: 'Nguyễn Thị Hoa', gender: 'female', status: 'active' },
    { id: '14', name: 'Trần Thị Mai', gender: 'female', status: 'active' },
  ]);
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [scheduleConfig, setScheduleConfig] = useState({
    startDate: '',
    endDate: '',
  });

  const handleAddWorker = (worker: Omit<Worker, 'id'>) => {
    const newWorker: Worker = {
      ...worker,
      id: Date.now().toString(),
    };
    setWorkers([...workers, newWorker]);
    toast.success('Đã thêm công nhân thành công!');
  };

  const handleUpdateWorker = (id: string, updates: Partial<Worker>) => {
    setWorkers(workers.map((w) => (w.id === id ? { ...w, ...updates } : w)));
    toast.success('Đã cập nhật công nhân thành công!');
  };

  const handleDeleteWorker = (id: string) => {
    setWorkers(workers.filter((w) => w.id !== id));
    // Xóa các ca của công nhân này
    setShifts(shifts.filter((s) => !s.workerIds.includes(id)));
    toast.success('Đã xóa công nhân thành công!');
  };

  const handleGenerateSchedule = (startDate: string, endDate: string) => {
    if (workers.filter(w => w.status === 'active').length === 0) {
      toast.error('Vui lòng thêm ít nhất một công nhân đang làm việc!');
      return;
    }
    
    const newShifts = generateSchedule(workers, startDate, endDate);
    setShifts(newShifts);
    setScheduleConfig({ startDate, endDate });
    
    const totalDays = Math.ceil((new Date(endDate).getTime() - new Date(startDate).getTime()) / (1000 * 60 * 60 * 24)) + 1;
    const totalShifts = newShifts.length;
    
    toast.success(
      `Đã xếp lịch thành công! ${totalShifts} ca trong ${totalDays} ngày`,
      { duration: 3000 }
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto py-8 px-4">
        <h1 className="text-4xl font-bold mb-8 text-center">
          Hệ thống xếp lịch trực công nhân
        </h1>

        <Tabs defaultValue="workers" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="workers">Quản lý công nhân</TabsTrigger>
            <TabsTrigger value="schedule">Lịch trực</TabsTrigger>
          </TabsList>

          <TabsContent value="workers" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <WorkerManagement
                  workers={workers}
                  onAddWorker={handleAddWorker}
                  onUpdateWorker={handleUpdateWorker}
                  onDeleteWorker={handleDeleteWorker}
                />
              </div>
              <div>
                <WorkerStats workers={workers} />
              </div>
            </div>
            <ScheduleConfig onGenerate={handleGenerateSchedule} />
          </TabsContent>

          <TabsContent value="schedule">
            <ScheduleCalendar
              shifts={shifts}
              workers={workers}
              startDate={scheduleConfig.startDate}
              endDate={scheduleConfig.endDate}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
