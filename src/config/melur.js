import melurData from '../data/tanks.json'
import { formatNumber } from '../lib/format'

export const melurConfig = {
  id: 'tank_melur',
  navLabel: 'Melur Taluk',
  title: 'Melur Taluk Tank Register',
  description: 'Sub Division III irrigation tanks, Madurai District',
  data: melurData.data,
  searchKeys: ['Tank Name'],
  uniqueKey: 'Unique Id',
  badge: (tank) => tank['Tank Type'],
  cardTitle: (tank) => tank['Tank Name'] || 'Unnamed tank',
  cardSubtitle: (tank) =>
    [tank.Village, tank.Block && `${tank.Block} Block`].filter(Boolean).join(' · '),
  cardStats: (tank) => [
    { label: 'Capacity', value: `${formatNumber(tank.Capacity_Mcft3)} Mcft` },
    { label: 'Water spread', value: `${formatNumber(tank['Water spread area ha'])} ha` },
    { label: 'Ayacut area', value: `${formatNumber(tank['Ayacut area Ha'])} Ha` },
    { label: 'Taluk', value: tank.Taluk },
  ],
  mapUrl: () => null,
  detailSections: [
    {
      title: 'Overview',
      fields: [
        ['Unique Id', (t) => t['Unique Id']],
        ['Tank Type', (t) => t['Tank Type']],
        ['Sl. No.', (t) => t.Slno],
        ['Region ID', (t) => t['Region ID']],
      ],
    },
    {
      title: 'Location',
      fields: [
        ['Village', (t) => t.Village],
        ['Block', (t) => t.Block],
        ['Firka', (t) => t.Firka],
        ['Taluk', (t) => t.Taluk],
        ['District', (t) => t.District],
        ['Basin', (t) => t.Basin],
        ['Sub Basin', (t) => t['Sub Basin']],
        ['Section', (t) => t.Section],
        ['Sub Division', (t) => t['Sub Division']],
      ],
    },
    {
      title: 'Capacity & Area',
      fields: [
        ['Capacity (Mm³)', (t) => formatNumber(t.Capacity_Mm3, 4)],
        ['Capacity (Mcft)', (t) => formatNumber(t.Capacity_Mcft3)],
        ['Water Spread Area (ha)', (t) => formatNumber(t['Water spread area ha'])],
        ['Catchment Area (sq.km)', (t) => formatNumber(t['Catchment Area sq.km'])],
        ['Ayacut Area (Ha)', (t) => formatNumber(t['Ayacut area Ha'])],
      ],
    },
    {
      title: 'Water Levels',
      fields: [
        ['FTL (m)', (t) => formatNumber(t.FTL_m)],
        ['MWL (m)', (t) => formatNumber(t['MWL m'])],
        ['TBL (m)', (t) => formatNumber(t.TBL_m)],
        ['Storage Depth (m)', (t) => formatNumber(t['Storage Depth m'])],
        ['Lowest Sill Level (m)', (t) => formatNumber(t['Lowest Sill Level m'])],
      ],
    },
    {
      title: 'Structures',
      fields: [
        ['No. of Weirs', (t) => t['No. of Weirs']],
        ['Weir Length (m)', (t) => formatNumber(t['Weir Length m'])],
        ['No. of Sluices', (t) => t['No. of Sluice']],
        ['Bund Length (m)', (t) => formatNumber(t['Bund Length m'])],
        ['Designed Discharge (cusec)', (t) => formatNumber(t['Designed discharge cusec'])],
      ],
    },
  ],
}
