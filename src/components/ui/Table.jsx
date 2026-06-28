import { cn } from '../../utils';
import { Skeleton } from './Card';

/**
 * Reusable data table.
 *
 * Props:
 *   columns: [{ key, label, className, render }]
 *   data: array of row objects
 *   loading: boolean
 *   skeletonRows: number (default 5)
 *   emptyMessage: string
 *   className: string
 */
export default function Table({ columns, data = [], loading, skeletonRows = 5, emptyMessage = 'No data found', className }) {
  return (
    <div className={cn('bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden', className)}>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50/50">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={cn('text-left px-5 py-3 text-xs text-gray-400 font-medium whitespace-nowrap', col.headerClassName)}
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading
              ? Array.from({ length: skeletonRows }).map((_, i) => (
                  <tr key={i} className="border-b border-gray-50">
                    {columns.map((col) => (
                      <td key={col.key} className="px-5 py-3.5">
                        <Skeleton className="h-4 w-full max-w-[120px]" />
                      </td>
                    ))}
                  </tr>
                ))
              : data.length === 0
              ? (
                  <tr>
                    <td colSpan={columns.length} className="px-5 py-12 text-center text-gray-400 text-sm">
                      {emptyMessage}
                    </td>
                  </tr>
                )
              : data.map((row, rowIdx) => (
                  <tr
                    key={row.id ?? rowIdx}
                    className="border-b border-gray-50 last:border-0 hover:bg-gray-50/50 transition-colors"
                  >
                    {columns.map((col) => (
                      <td
                        key={col.key}
                        className={cn('px-5 py-3.5 text-gray-700', col.className)}
                      >
                        {col.render ? col.render(row[col.key], row) : row[col.key]}
                      </td>
                    ))}
                  </tr>
                ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
