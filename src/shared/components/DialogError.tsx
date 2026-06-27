import { AlertTriangle } from 'lucide-react';
import type { ProblemDetailResponse } from '@/shared/types/problemDetailResponse';

interface DialogErrorProps {
  problem: Pick<ProblemDetailResponse, 'title' | 'status' | 'errors'>;
}

export function DialogError({ problem }: DialogErrorProps) {
  return (
    <div className="mx-6 mt-6 mb-2 rounded-md border border-red-500/30 bg-red-500/5 p-3">
      <div className="flex items-start gap-2">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
        <div className="space-y-1">
          <p className="text-sm font-semibold text-red-400">
            {problem.title} ({problem.status})
          </p>
          {problem.errors.length > 0 && (
            <ul className="list-disc space-y-0.5 pl-4 text-xs text-red-300">
              {problem.errors.map((msg) => (
                <li key={msg}>{msg}</li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
