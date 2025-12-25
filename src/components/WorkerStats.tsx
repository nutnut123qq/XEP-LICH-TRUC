import { Worker } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, AlertCircle, CheckCircle } from 'lucide-react';

interface WorkerStatsProps {
  workers: Worker[];
}

export default function WorkerStats({ workers }: WorkerStatsProps) {
  const activeWorkers = workers.filter(w => w.status === 'active');
  const maleWorkers = activeWorkers.filter(w => w.gender === 'male');
  const femaleWorkers = activeWorkers.filter(w => w.gender === 'female');

  // Tính toán số công nhân tối thiểu cần thiết với logic mới:
  // - Ca sáng: 4 người, có thể làm thêm ca tối
  // - Ca chiều: 4 người, nghỉ ca tối, làm 1 nghỉ 1 → cần 8 người
  // - Ca tối: 2 nam, chu kỳ 3 ngày (làm tối → nghỉ 1 ngày → chiều → sáng+tối)
  
  // Ca sáng + tối được làm bởi cùng nhóm người:
  // Chu kỳ 3 ngày: Ngày 1 (sáng+tối) → Ngày 2 (nghỉ) → Ngày 3 (chiều)
  // Cần 3 nhóm x 4 người = 12 người
  // Mỗi nhóm cần ít nhất 2 nam để làm ca tối
  
  const minMorningNightWorkers = 12; // 12 người cho ca sáng và tối (trong đó ít nhất 6 nam)
  const minAfternoonWorkers = 8; // 8 người cho ca chiều (có thể overlap)
  const minTotalWorkers = 14; // Có thể overlap: 12 người + 2-8 người ca chiều
  const minMaleWorkers = 6; // Tối thiểu 6 nam (mỗi nhóm 2 nam x 3 nhóm)

  // Số lượng tối ưu (có dự phòng)
  const optimalTotalWorkers = 18;
  const optimalMaleWorkers = 9;

  const hasSufficientWorkers = activeWorkers.length >= minTotalWorkers;
  const hasSufficientMales = maleWorkers.length >= minMaleWorkers;
  const hasOptimalWorkers = activeWorkers.length >= optimalTotalWorkers;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5" />
          Thống kê công nhân
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center p-3 bg-gray-50 rounded-lg">
            <div className="text-2xl font-bold text-blue-600">{activeWorkers.length}</div>
            <div className="text-xs text-muted-foreground">Tổng đang làm</div>
          </div>
          <div className="text-center p-3 bg-gray-50 rounded-lg">
            <div className="text-2xl font-bold text-green-600">{maleWorkers.length}</div>
            <div className="text-xs text-muted-foreground">Nam</div>
          </div>
          <div className="text-center p-3 bg-gray-50 rounded-lg">
            <div className="text-2xl font-bold text-pink-600">{femaleWorkers.length}</div>
            <div className="text-xs text-muted-foreground">Nữ</div>
          </div>
        </div>

        <div className="border-t pt-4 space-y-3">
          <h4 className="font-semibold text-sm">Yêu cầu tối thiểu:</h4>
          
          <div className={`flex items-start gap-2 text-sm p-3 rounded-lg ${
            hasSufficientWorkers ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'
          }`}>
            {hasSufficientWorkers ? (
              <CheckCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
            )}
            <div>
              <div className="font-semibold">
                Tối thiểu: {minTotalWorkers} công nhân
              </div>
              <ul className="text-xs mt-1 space-y-1">
                <li>• {minMorningNightWorkers} nam cho ca sáng + tối</li>
                <li>• {minAfternoonWorkers} người cho ca chiều</li>
                <li className="text-xs italic">Có thể overlap 2-8 người</li>
              </ul>
            </div>
          </div>

          <div className={`flex items-start gap-2 text-sm p-3 rounded-lg ${
            hasSufficientMales ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'
          }`}>
            {hasSufficientMales ? (
              <CheckCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
            )}
            <div>
              <div className="font-semibold">
                Nam tối thiểu: {minMaleWorkers} người
              </div>
              <div className="text-xs mt-1">
                3 nhóm × 2 nam = 6 nam (mỗi nhóm làm sáng+tối với chu kỳ 3 ngày)
              </div>
            </div>
          </div>

          <div className={`flex items-start gap-2 text-sm p-3 rounded-lg ${
            hasOptimalWorkers ? 'bg-green-50 text-green-800' : 'bg-yellow-50 text-yellow-800'
          }`}>
            {hasOptimalWorkers ? (
              <CheckCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
            )}
            <div>
              <div className="font-semibold">
                Tối ưu: {optimalTotalWorkers} người ({optimalMaleWorkers} nam)
              </div>
              <div className="text-xs mt-1">
                Đề xuất có thêm dự phòng khi có người nghỉ bất ngờ
              </div>
            </div>
          </div>
        </div>

        <div className="border-t pt-4 text-xs text-muted-foreground">
          <p className="font-semibold mb-2">Giải thích chi tiết:</p>
          <ul className="space-y-1">
            <li>• <strong>6 nam tối thiểu:</strong> Chia thành 3 nhóm, mỗi nhóm 2 nam</li>
            <li>• Mỗi nhóm: Ngày 1 (Sáng+Tối) → Ngày 2 (Nghỉ) → Ngày 3 (Chiều)</li>
            <li>• Ca sáng: 4 người (2 nam + 2 nữ/nam khác)</li>
            <li>• Ca tối: 2 nam từ ca sáng</li>
            <li>• Ca chiều: 4 người bất kỳ (có thể là nam/nữ)</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
