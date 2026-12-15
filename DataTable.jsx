

import {
  Pencil,
  Trash2,
} from 'lucide-react';

export default function DataTable({
  columns,
  rows,
  onEdit,
  onDelete,
  emptyMessage = 'No records found.',
}) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.key}>
                {column.label}
              </th>
            ))}

            {(onEdit || onDelete) && (
              <th className="actions-heading">
                Actions
              </th>
            )}
          </tr>
        </thead>

        <tbody>
          {rows.map((row, index) => (
            <tr key={row.id || Object.entries(row).find(([key]) => key.endsWith('_id'))?.[1] || index}>
              {columns.map((column) => (
                <td key={column.key}>
                  {column.render
                    ? column.render(row[column.key], row)
                    : (row[column.key] ?? '—')}
                </td>
              ))}

              {(onEdit || onDelete) && (
                <td>
                  <div className="row-actions">
                    {onEdit && (
                      <button
                        className="row-action"
                        onClick={() => onEdit(row)}
                        title="Edit record"
                        aria-label="Edit record"
                      >
                        <Pencil size={15} />
                      </button>
                    )}

                    {onDelete && (
                      <button
                        className="row-action danger"
                        onClick={() => onDelete(row)}
                        title="Delete record"
                        aria-label="Delete record"
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>

      {rows.length === 0 && (
        <div className="empty-state">
          {emptyMessage}
        </div>
      )}
    </div>
  );
}
