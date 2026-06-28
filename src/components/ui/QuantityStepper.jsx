import { useMemo } from 'react';
import { Minus, Plus } from 'lucide-react';
import { cn } from '../../utils';

export default function QuantityStepper({
  value,
  min = 0,
  max = 99,
  onChange,
  disabled,
  size = 'md',
}) {
  const isMin = value <= min;
  const incDisabled = disabled || value >= max;
  const decDisabled = disabled || isMin;

  const btnBase = useMemo(() => {
    if (size === 'sm') {
      return 'w-7 h-7';
    }
    return 'w-8 h-8';
  }, [size]);

  return (
    <div className="flex items-center gap-1.5 bg-brand-50 rounded-xl px-1 py-1">
      <button
        type="button"
        disabled={decDisabled}
        onClick={() => onChange?.(Math.max(min, value - 1))}
        className={cn(
          btnBase,
          'flex items-center justify-center rounded-lg bg-white shadow-sm text-brand-600 hover:bg-brand-500 hover:text-white transition-all',
          'disabled:opacity-50 disabled:cursor-not-allowed'
        )}
        aria-label="Decrease quantity"
      >
        <Minus className="w-4 h-4" />
      </button>
      <span className="w-9 text-center text-sm font-bold text-gray-900">{value}</span>
      <button
        type="button"
        disabled={incDisabled}
        onClick={() => onChange?.(Math.min(max, value + 1))}
        className={cn(
          btnBase,
          'flex items-center justify-center rounded-lg bg-brand-500 text-white hover:bg-brand-600 transition-all',
          'disabled:opacity-50 disabled:cursor-not-allowed'
        )}
        aria-label="Increase quantity"
      >
        <Plus className="w-4 h-4" />
      </button>
    </div>
  );
}

