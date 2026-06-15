// Builds a flat list of { label, value(tank) } columns from a dataset config,
// reusing the same field definitions shown in the tank detail modal.
export function getExportColumns(config) {
  const columns = [{ label: 'Tank Name', value: config.cardTitle }]

  for (const section of config.detailSections) {
    for (const [label, value] of section.fields) {
      columns.push({ label, value })
    }
  }

  return columns
}
