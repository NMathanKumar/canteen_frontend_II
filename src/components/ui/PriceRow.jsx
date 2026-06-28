import { cn } from '../../utils';

export default function PriceRow({ label, value, className }) {
  return (
    <div className={cn('flex items-center justify-between text-sm', className)}>
      <span className="text-gray-500">{label}</span>
      <span className="font-semibold text-gray-900">{value}</span>
    </div>
  );
}

