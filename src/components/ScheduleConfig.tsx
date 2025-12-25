'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar, Loader2 } from 'lucide-react';

interface ScheduleConfigProps {
  onGenerate: (startDate: string, endDate: string) => void;
}

export default function ScheduleConfig({ onGenerate }: ScheduleConfigProps) {
  const today = new Date().toISOString().split('T')[0];
  const nextMonth = new Date();
  nextMonth.setMonth(nextMonth.getMonth() + 1);
  const nextMonthStr = nextMonth.toISOString().split('T')[0];

  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(nextMonthStr);
  const [isLoading, setIsLoading] = useState(false);

  const handleGenerate = async () => {
    if (new Date(startDate) > new Date(endDate)) {
      alert('Ngày bắt đầu phải trước ngày kết thúc!');
      return;
    }
    
    setIsLoading(true);
    // Simulate processing time for better UX
    await new Promise(resolve => setTimeout(resolve, 500));
    onGenerate(startDate, endDate);
    setIsLoading(false);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Cấu hình lịch trực</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="startDate">Ngày bắt đầu</Label>
            <Input
              id="startDate"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="endDate">Ngày kết thúc</Label>
            <Input
              id="endDate"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-800">
          <p className="font-semibold mb-2">Lưu ý:</p>
          <ul className="list-disc list-inside space-y-1">
            <li>Ca Sáng & Chiều: 4 người/ca</li>
            <li>Ca Tối: 2 người/ca (chỉ Nam)</li>
            <li>Làm ca Sáng → nghỉ ca Chiều → có thể làm ca Tối</li>
            <li>Làm ca Chiều → nghỉ ca Tối</li>
            <li>Làm ca Tối → nghỉ cả ngày hôm sau → ca Chiều ngày mốt mới làm lại</li>
          </ul>
        </div>

        <Button 
          onClick={handleGenerate} 
          className="w-full" 
          size="lg"
          disabled={isLoading}
        >
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Đang xếp lịch...
            </>
          ) : (
            <>
              <Calendar className="mr-2 h-5 w-5" />
              Xếp lịch trực
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
