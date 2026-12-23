import { useQuery } from '@tanstack/react-query';
import { getHealth } from '../api/health';

export default function HealthStatus() {
  const { data, isPending, isError } = useQuery({
    queryKey: ['health'],
    queryFn: getHealth,
    refetchInterval: 10_000,
  });

  if (isPending) return <StatusPill dotClass="bg-slate-400" label="Checking API..." />;
  if (isError) return <StatusPill dotClass="bg-red-500" label="API offline" />;
  if (data.database !== 'connected') {
    return <StatusPill dotClass="bg-amber-500" label="API online, database disconnected" />;
  }
  return <StatusPill dotClass="bg-emerald-500" label="API online, database connected" />;
}

function StatusPill({ dotClass, label }) {
  return (
    <span
      role="status"
      className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-sm text-slate-700"
    >
      <span className={`size-2 rounded-full ${dotClass}`} aria-hidden="true" />
      {label}
    </span>
  );
}
