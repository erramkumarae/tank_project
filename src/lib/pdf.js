import { jsPDF } from 'jspdf'

const MARGIN = 14
const PAGE_WIDTH = 210
const COLUMN_GAP = 8
const COLUMN_WIDTH = (PAGE_WIDTH - MARGIN * 2 - COLUMN_GAP) / 2
const LEFT_X = MARGIN
const RIGHT_X = MARGIN + COLUMN_WIDTH + COLUMN_GAP
const ROW_HEIGHT = 6
const SECTION_GAP = 4

const COLORS = {
  title: [15, 23, 42], // slate-900
  subtitle: [100, 116, 139], // slate-500
  sectionTitle: [2, 132, 199], // sky-600
  label: [100, 116, 139], // slate-500
  value: [30, 41, 59], // slate-800
  divider: [226, 232, 240], // slate-200
}

function renderSection(doc, section, tank, x, y) {
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(10)
  doc.setTextColor(...COLORS.sectionTitle)
  doc.text(section.title.toUpperCase(), x, y)
  y += ROW_HEIGHT

  doc.setFontSize(10)
  for (const [label, getValue] of section.fields) {
    const value = getValue(tank)

    doc.setFont('helvetica', 'normal')
    doc.setTextColor(...COLORS.label)
    doc.text(String(label), x, y)

    doc.setFont('helvetica', 'bold')
    doc.setTextColor(...COLORS.value)
    doc.text(value === null || value === undefined || value === '' ? '—' : String(value), x + COLUMN_WIDTH, y, {
      align: 'right',
    })

    y += ROW_HEIGHT
  }

  return y
}

function renderTankReport(doc, config, tank) {
  let y = MARGIN

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(16)
  doc.setTextColor(...COLORS.title)
  doc.text(config.cardTitle(tank), MARGIN, y)
  y += 7

  const subtitle = config.cardSubtitle(tank)
  if (subtitle) {
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(10)
    doc.setTextColor(...COLORS.subtitle)
    doc.text(subtitle, MARGIN, y)
    y += 6
  }

  doc.setDrawColor(...COLORS.divider)
  doc.line(MARGIN, y, PAGE_WIDTH - MARGIN, y)
  y += 8

  const sections = config.detailSections
  let leftY = y
  let rightY = y

  for (let i = 0; i < sections.length; i += 2) {
    const rowStartY = Math.max(leftY, rightY)
    leftY = renderSection(doc, sections[i], tank, LEFT_X, rowStartY) + SECTION_GAP
    rightY = sections[i + 1]
      ? renderSection(doc, sections[i + 1], tank, RIGHT_X, rowStartY) + SECTION_GAP
      : rowStartY
  }
}

export function downloadTanksPDF(config, tanks, filename, title) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  if (title) doc.setProperties({ title })

  tanks.forEach((tank, index) => {
    if (index > 0) doc.addPage()
    renderTankReport(doc, config, tank)
  })

  doc.save(filename)
}
