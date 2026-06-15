import { getExportColumns } from './exportColumns'
import { downloadBlob } from './download'

function escapeCSVValue(value) {
  const str = value === null || value === undefined ? '' : String(value)
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

export function downloadTanksCSV(config, tanks, filename) {
  const columns = getExportColumns(config)

  const rows = [
    columns.map((column) => escapeCSVValue(column.label)),
    ...tanks.map((tank) => columns.map((column) => escapeCSVValue(column.value(tank)))),
  ]

  // Prefix with a BOM so Excel opens UTF-8 CSV files correctly.
  const csv = '﻿' + rows.map((row) => row.join(',')).join('\r\n')
  downloadBlob(csv, filename, 'text/csv;charset=utf-8;')
}
