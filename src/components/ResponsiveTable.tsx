import type { ReactNode } from 'react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'

export type ResponsiveTableColumn<T> = {
  header: string
  cell: (row: T) => ReactNode
  className?: string
  hideOnMobile?: boolean
  mobileLabel?: string
  mobileCell?: (row: T) => ReactNode
}

type Key = string | number

interface ResponsiveTableProps<T> {
  data: T[]
  columns: ResponsiveTableColumn<T>[]
  rowKey: (row: T) => Key
  emptyText?: string
  mobileTitle?: (row: T) => ReactNode
  mobileSubtitle?: (row: T) => ReactNode
  actionsHeader?: string
  actions?: (row: T) => ReactNode
}

export default function ResponsiveTable<T>({
  data,
  columns,
  rowKey,
  emptyText = 'Nenhum registro encontrado.',
  mobileTitle,
  mobileSubtitle,
  actionsHeader = 'Ações',
  actions,
}: ResponsiveTableProps<T>) {
  const mobileColumns = columns.filter((c) => !c.hideOnMobile)

  return (
    <>
      <div className="hidden md:block">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50">
              {columns.map((col) => (
                <TableHead key={col.header} className={col.className}>
                  {col.header}
                </TableHead>
              ))}
              {actions && <TableHead className="text-right">{actionsHeader}</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row) => (
              <TableRow key={rowKey(row)}>
                {columns.map((col) => (
                  <TableCell key={col.header} className={col.className}>
                    {col.cell(row)}
                  </TableCell>
                ))}
                {actions && <TableCell className="text-right">{actions(row)}</TableCell>}
              </TableRow>
            ))}
            {data.length === 0 && (
              <TableRow>
                <TableCell colSpan={columns.length + (actions ? 1 : 0)} className="text-center py-8 text-slate-500">
                  {emptyText}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="md:hidden p-4 space-y-3">
        {data.map((row) => (
          <Card key={rowKey(row)}>
            <CardContent className="p-4">
            {(mobileTitle || mobileSubtitle) && (
              <div className="mb-3">
                {mobileTitle && <div className="font-bold text-slate-800">{mobileTitle(row)}</div>}
                {mobileSubtitle && <div className="text-xs text-slate-500 mt-0.5">{mobileSubtitle(row)}</div>}
              </div>
            )}

            <div className="space-y-2">
              {mobileColumns.map((col) => (
                <div key={col.header} className="flex items-start justify-between gap-4">
                  <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">
                    {col.mobileLabel ?? col.header}
                  </div>
                  <div className={cn('text-sm text-slate-800 text-right', col.className)}>
                    {(col.mobileCell ?? col.cell)(row)}
                  </div>
                </div>
              ))}
            </div>

            {actions && (
              <div className="mt-3 pt-3 border-t flex justify-end gap-2">
                {actions(row)}
              </div>
            )}

            </CardContent>
          </Card>
        ))}

        {data.length === 0 && (
          <Card>
            <CardContent className="p-6 text-center text-slate-500">{emptyText}</CardContent>
          </Card>
        )}
      </div>
    </>
  )
}
