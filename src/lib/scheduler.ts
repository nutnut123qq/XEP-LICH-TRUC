import { Worker, Shift, ShiftType } from '@/types';

// Tạo lịch trực cho công nhân
export function generateSchedule(
  workers: Worker[],
  startDateStr: string,
  endDateStr: string
): Shift[] {
  const shifts: Shift[] = [];
  const activeWorkers = workers.filter(w => w.status === 'active');
  
  if (activeWorkers.length === 0) return shifts;
  
  const startDate = new Date(startDateStr);
  const endDate = new Date(endDateStr);
  
  // Map để theo dõi trạng thái của từng công nhân
  const workerNextAvailableDate = new Map<string, Date>();
  const workerNextAvailableShift = new Map<string, ShiftType>();
  
  // Khởi tạo trạng thái ban đầu
  activeWorkers.forEach(worker => {
    workerNextAvailableDate.set(worker.id, new Date(startDate));
    workerNextAvailableShift.set(worker.id, 'morning');
  });
  
  const currentDate = new Date(startDate);
  let workerRotationIndex = 0;
  
  while (currentDate <= endDate) {
    const dateStr = currentDate.toISOString().split('T')[0];
    
    // Theo dõi ca nào mỗi công nhân đã làm trong ngày hôm nay
    const workerShiftsToday = new Map<string, Set<ShiftType>>();
    
    const shiftTypes: ShiftType[] = ['morning', 'afternoon', 'night'];
    
    for (const shiftType of shiftTypes) {
      const requiredWorkers = shiftType === 'night' ? 2 : 4;
      const assignedWorkerIds: string[] = [];
      
      // Tạo danh sách công nhân có thể làm ca này
      const availableWorkers = activeWorkers.filter(worker => {
        const nextAvailable = workerNextAvailableDate.get(worker.id)!;
        
        // Kiểm tra ngày có thể làm việc
        if (currentDate < nextAvailable) {
          return false;
        }
        
        // Kiểm tra ca tối chỉ nam mới làm được
        if (shiftType === 'night' && worker.gender !== 'male') {
          return false;
        }
        
        // Lấy danh sách ca đã làm hôm nay
        const shiftsToday = workerShiftsToday.get(worker.id) || new Set<ShiftType>();
        
        // Quy tắc: 
        // - Làm ca sáng → nghỉ ca chiều → có thể làm ca tối
        // - Làm ca chiều → nghỉ ca tối
        // - Không thể làm 2 ca liên tiếp
        
        if (shiftType === 'morning') {
          // Ca sáng: chỉ cần chưa làm ca nào hôm nay
          return shiftsToday.size === 0;
        }
        
        if (shiftType === 'afternoon') {
          // Ca chiều: không được làm nếu đã làm ca sáng
          return !shiftsToday.has('morning');
        }
        
        if (shiftType === 'night') {
          // Ca tối: chỉ được làm nếu làm ca sáng (không được nếu làm ca chiều)
          return shiftsToday.has('morning') || shiftsToday.size === 0;
        }
        
        return true;
      });
      
      // Sắp xếp công nhân theo thứ tự ưu tiên
      availableWorkers.sort((a, b) => {
        const dateA = workerNextAvailableDate.get(a.id)!.getTime();
        const dateB = workerNextAvailableDate.get(b.id)!.getTime();
        return dateA - dateB;
      });
      
      // Rotate starting point để công nhân được phân bổ đều
      const rotatedWorkers = availableWorkers.length > 0 ? [
        ...availableWorkers.slice(workerRotationIndex % availableWorkers.length),
        ...availableWorkers.slice(0, workerRotationIndex % availableWorkers.length)
      ] : [];
      
      // Gán công nhân vào ca
      for (let i = 0; i < Math.min(requiredWorkers, rotatedWorkers.length); i++) {
        const worker = rotatedWorkers[i];
        assignedWorkerIds.push(worker.id);
        
        // Cập nhật danh sách ca đã làm hôm nay
        if (!workerShiftsToday.has(worker.id)) {
          workerShiftsToday.set(worker.id, new Set());
        }
        workerShiftsToday.get(worker.id)!.add(shiftType);
        
        // Cập nhật trạng thái công nhân
        if (shiftType === 'night') {
          // Nếu trực ca tối, nghỉ cả ngày hôm sau và đến ca chiều ngày mốt
          const nextAvailableDate = new Date(currentDate);
          nextAvailableDate.setDate(currentDate.getDate() + 2);
          workerNextAvailableDate.set(worker.id, nextAvailableDate);
          workerNextAvailableShift.set(worker.id, 'afternoon');
        } else if (shiftType === 'afternoon') {
          // Ca chiều: ngày mai mới làm lại
          const nextDay = new Date(currentDate);
          nextDay.setDate(currentDate.getDate() + 1);
          workerNextAvailableDate.set(worker.id, nextDay);
          workerNextAvailableShift.set(worker.id, 'morning');
        }
        // Ca sáng: không cập nhật vì có thể làm ca tối trong cùng ngày
      }
      
      // Thêm ca vào lịch
      if (assignedWorkerIds.length > 0) {
        shifts.push({
          date: dateStr,
          shiftType,
          workerIds: assignedWorkerIds,
        });
      }
      
      workerRotationIndex++;
    }
    
    // Sau khi xử lý xong tất cả ca trong ngày, cập nhật lại trạng thái cho những người làm ca sáng
    workerShiftsToday.forEach((shiftsSet, workerId) => {
      if (shiftsSet.has('morning') && !shiftsSet.has('night')) {
        // Nếu chỉ làm ca sáng mà không làm ca tối, ngày mai mới làm lại
        const nextDay = new Date(currentDate);
        nextDay.setDate(currentDate.getDate() + 1);
        workerNextAvailableDate.set(workerId, nextDay);
        workerNextAvailableShift.set(workerId, 'morning');
      }
    });
    
    // Chuyển sang ngày tiếp theo
    currentDate.setDate(currentDate.getDate() + 1);
  }
  
  return shifts;
}

// Format date
export function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('vi-VN', { 
    weekday: 'short', 
    day: '2-digit', 
    month: '2-digit',
  });
}

export function formatDateLong(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('vi-VN', { 
    weekday: 'long', 
    day: '2-digit', 
    month: '2-digit',
    year: 'numeric'
  });
}

// Lấy tên ca
export function getShiftName(shift: ShiftType): string {
  const names = {
    morning: 'Sáng',
    afternoon: 'Chiều',
    night: 'Tối'
  };
  return names[shift];
}

// Lấy màu ca
export function getShiftColor(shift: ShiftType): string {
  const colors = {
    morning: 'bg-yellow-100 text-yellow-800 border-yellow-300',
    afternoon: 'bg-blue-100 text-blue-800 border-blue-300',
    night: 'bg-purple-100 text-purple-800 border-purple-300'
  };
  return colors[shift];
}

// Lấy 7 ngày của tuần
export function getWeekDates(startDate: Date): string[] {
  const dates: string[] = [];
  const current = new Date(startDate);
  
  for (let i = 0; i < 7; i++) {
    dates.push(current.toISOString().split('T')[0]);
    current.setDate(current.getDate() + 1);
  }
  
  return dates;
}
