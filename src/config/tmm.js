import tmmData from '../data/tank_tmm.json'
import { badgeLabel } from '../lib/badge'
import { formatNumber } from '../lib/format'
import { googleMapsUrl } from '../lib/maps'

export const tmmConfig = {
  id: 'tank_tmm',
  navLabel: 'TMM',
  title: 'TMM Tank Register',
  description: 'Tank inventory with survey numbers and GPS coordinates',
  data: tmmData.data,
  searchKeys: ['Tank Name'],
  uniqueKey: 'Unique Id',
  badge: (tank) => tank.Type,
  cardTitle: (tank) => tank['Tank Name'] || 'Unnamed tank',
  cardSubtitle: (tank) =>
    [tank['Village Name'], tank.Section !== 'Main List' && tank.Section]
      .filter(Boolean)
      .join(' · '),
  cardStats: (tank) => [
    { label: 'Capacity', value: `${formatNumber(tank['Capacity Mcum'], 3)} Mcum` },
    { label: 'Water spread', value: `${formatNumber(tank['Water Spread Area Ha'])} ha` },
    { label: 'Ayacut area', value: `${formatNumber(tank['Registered Ayacut Ha'])} Ha` },
    { label: 'Survey No.', value: tank['Survey Number'] ?? '—' },
  ],
  mapUrl: (tank) => googleMapsUrl(tank.Latitude_Decimal, tank.Longitude_Decimal),
  mapCoordinates: (tank) =>
    tank.Latitude_Decimal != null && tank.Longitude_Decimal != null
      ? { lat: tank.Latitude_Decimal, lng: tank.Longitude_Decimal }
      : null,
  detailSections: [
    {
      title: 'Overview',
      fields: [
        ['Unique Id', (t) => t['Unique Id']],
        ['Type', (t) => badgeLabel(t.Type)],
        ['Sl. No.', (t) => t.Slno],
        ['Section', (t) => t.Section],
      ],
    },
    {
      title: 'Location',
      fields: [
        ['Village', (t) => t['Village Name']],
        ['Survey Number', (t) => t['Survey Number']],
        ['Latitude', (t) => t.Latitude],
        ['Longitude', (t) => t.Longitude],
        ['Latitude (decimal)', (t) => formatNumber(t.Latitude_Decimal, 6)],
        ['Longitude (decimal)', (t) => formatNumber(t.Longitude_Decimal, 6)],
      ],
    },
    {
      title: 'Capacity & Area',
      fields: [
        ['Capacity (Mcum)', (t) => formatNumber(t['Capacity Mcum'], 3)],
        ['Water Spread Area (Ha)', (t) => formatNumber(t['Water Spread Area Ha'])],
        ['Registered Ayacut (Ha)', (t) => formatNumber(t['Registered Ayacut Ha'])],
      ],
    },
  ],
}
