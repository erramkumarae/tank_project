import pmcData from '../data/tank_pmc.json'
import { formatNumber } from '../lib/format'
import { googleMapsUrl } from '../lib/maps'

export const pmcConfig = {
  id: 'tank_pmc',
  navLabel: 'PMC Division',
  title: 'PMC Division Tank Register',
  description: 'Periyar Main Canal Division irrigation tanks with GPS coordinates',
  data: pmcData.data,
  searchKeys: ['Tank Name'],
  uniqueKey: 'Unique Id',
  filterFields: [
    { field: 'Sub Division', label: 'Sub Division' },
    { field: 'Section', label: 'Section' },
    { field: 'Village', label: 'Village' },
  ],
  badge: (tank) => tank['Tank Type'],
  cardTitle: (tank) => tank['Tank Name'] || 'Unnamed tank',
  cardSubtitle: (tank) =>
    [tank.Village, tank.Taluk].filter(Boolean).join(' · '),
  cardStats: (tank) => [
    { label: 'Capacity', value: `${formatNumber(tank.Capacity_Mm3, 3)} Mcum` },
    { label: 'Water spread', value: `${formatNumber(tank['Water spread area ha'])} ha` },
    { label: 'Ayacut area', value: `${formatNumber(tank['Ayacut area Ha'])} Ha` },
    { label: 'Taluk', value: tank.Taluk },
  ],
  mapUrl: (tank) => googleMapsUrl(tank.Latitude, tank.Longitude),
  mapCoordinates: (tank) =>
    tank.Latitude != null && tank.Longitude != null
      ? { lat: tank.Latitude, lng: tank.Longitude }
      : null,
  kmlUrl: '/kml_pmc.geojson',
  detailSections: [
    {
      title: 'Overview',
      fields: [
        ['Unique Id', (t) => t['Unique Id']],
        ['Tank Type', (t) => t['Tank Type']],
        ['Sl. No.', (t) => t.Slno],
        ['Section', (t) => t.Section],
      ],
    },
    {
      title: 'Location',
      fields: [
        ['Village', (t) => t.Village],
        ['Block', (t) => t.Block],
        ['Taluk', (t) => t.Taluk],
        ['District', (t) => t.District],
        ['Basin', (t) => t.Basin],
        ['Sub Basin', (t) => t['Sub Basin']],
        ['Sub Division', (t) => t['Sub Division']],
        ['Division', (t) => t.Division],
        ['Circle', (t) => t.Circle],
        ['Latitude', (t) => formatNumber(t.Latitude, 6)],
        ['Longitude', (t) => formatNumber(t.Longitude, 6)],
      ],
    },
    {
      title: 'Capacity & Area',
      fields: [
        ['Capacity (Mm³)', (t) => formatNumber(t.Capacity_Mm3, 4)],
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
