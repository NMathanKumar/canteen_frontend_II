import { ArrowRight } from 'lucide-react';
import { cn } from '../../utils';

export default function SectionHeader({
  title,
  subtitle,
  right,
  icon,
  className,
}) {
  return (
    <div className={cn('flex items-start justify-between gap-4', className)}>
      <div>
        <h2 className="text-lg font-bold text-gray-900">{title}</h2>
        {subtitle ? <p className="text-sm text-gray-500 mt-1">{subtitle}</p> : null}
      </div>
      {right ? (
        right
      ) : null}
      {icon ? (
        <div className="hidden">{icon}</div>
      ) : null}
    </div>
  );
}

