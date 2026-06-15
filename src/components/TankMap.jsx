import { useEffect, useRef } from 'react'
import L from 'leaflet'
import html2canvas from 'html2canvas-pro'
import 'leaflet/dist/leaflet.css'
import markerIcon from 'leaflet/dist/images/marker-icon.png'
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png'
import markerShadow from 'leaflet/dist/images/marker-shadow.png'

// Vite bundles Leaflet's default marker images under hashed URLs, so point
// the default icon at the imported assets instead of Leaflet's relative paths.
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
})

// Proxied via vite.config.js, which injects the Referer header TNGIS requires.
const CADASTRAL_TILE_URL = '/tngis-cadastral/{z}/{x}/{y}.png'

const userLocationIcon = L.divIcon({
  className: '',
  html:
    '<span class="relative flex size-4"><span class="absolute inline-flex size-full animate-ping rounded-full bg-sky-400 opacity-75"></span><span class="relative inline-flex size-4 rounded-full border-2 border-white bg-sky-500 shadow"></span></span>',
  iconSize: [16, 16],
  iconAnchor: [8, 8],
})

const LOCATE_ICON =
  '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="2" x2="12" y2="5"/><line x1="12" y1="19" x2="12" y2="22"/><line x1="2" y1="12" x2="5" y2="12"/><line x1="19" y1="12" x2="22" y2="12"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/></svg>'

const PEGMAN_ICON =
  '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="6" r="3.5"/><path d="M12 10c-3.3 0-6 2.7-6 6v6h2v-5l2 1v4h4v-4l2-1v5h2v-6c0-3.3-2.7-6-6-6z"/></svg>'

const CAMERA_ICON =
  '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h3l2-3h6l2 3h3a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>'

// Red/grey compass needle pointing north, paired with an "N" label.
const NORTH_ICON =
  '<svg width="18" height="18" viewBox="0 0 24 24"><path d="M12 2 16 12 12 9.5 8 12Z" fill="#ef4444"/><path d="M12 22 16 12 12 14.5 8 12Z" fill="#cbd5e1"/></svg>'

// Single floating control panel holding the locate, zoom and street view
// buttons shown over the cadastral map.
const MapControls = L.Control.extend({
  options: { position: 'bottomright' },
  onAdd(map) {
    const container = L.DomUtil.create('div', 'flex flex-col items-end gap-2')
    L.DomEvent.disableClickPropagation(container)
    L.DomEvent.disableScrollPropagation(container)

    const locateBtn = L.DomUtil.create(
      'button',
      'flex size-9 items-center justify-center rounded-xl bg-white text-sky-500 shadow-md transition hover:bg-sky-50',
      container,
    )
    locateBtn.type = 'button'
    locateBtn.title = 'Show my location'
    locateBtn.setAttribute('aria-label', 'Show my location')
    locateBtn.innerHTML = LOCATE_ICON

    const zoomGroup = L.DomUtil.create(
      'div',
      'flex flex-col overflow-hidden rounded-xl bg-white shadow-md',
      container,
    )

    const zoomIn = L.DomUtil.create(
      'button',
      'flex size-9 items-center justify-center text-lg font-semibold text-slate-700 transition hover:bg-slate-50',
      zoomGroup,
    )
    zoomIn.type = 'button'
    zoomIn.title = 'Zoom in'
    zoomIn.setAttribute('aria-label', 'Zoom in')
    zoomIn.textContent = '+'

    L.DomUtil.create('div', 'h-px bg-slate-100', zoomGroup)

    const zoomOut = L.DomUtil.create(
      'button',
      'flex size-9 items-center justify-center text-lg font-semibold text-slate-700 transition hover:bg-slate-50',
      zoomGroup,
    )
    zoomOut.type = 'button'
    zoomOut.title = 'Zoom out'
    zoomOut.setAttribute('aria-label', 'Zoom out')
    zoomOut.textContent = '−'

    const streetViewBtn = L.DomUtil.create(
      'button',
      'flex size-9 items-center justify-center rounded-xl bg-amber-500 text-white shadow-md transition hover:bg-amber-600',
      container,
    )
    streetViewBtn.type = 'button'
    streetViewBtn.title = 'Open Street View'
    streetViewBtn.setAttribute('aria-label', 'Open Street View')
    streetViewBtn.innerHTML = PEGMAN_ICON

    const screenshotBtn = L.DomUtil.create(
      'button',
      'flex size-9 items-center justify-center rounded-xl bg-white text-slate-600 shadow-md transition hover:bg-slate-50',
      container,
    )
    screenshotBtn.type = 'button'
    screenshotBtn.title = 'Save map as image'
    screenshotBtn.setAttribute('aria-label', 'Save map as image')
    screenshotBtn.innerHTML = CAMERA_ICON

    L.DomEvent.on(zoomIn, 'click', () => map.zoomIn())
    L.DomEvent.on(zoomOut, 'click', () => map.zoomOut())
    L.DomEvent.on(locateBtn, 'click', () => this.options.onLocate?.())
    L.DomEvent.on(streetViewBtn, 'click', () => this.options.onStreetView?.())
    L.DomEvent.on(screenshotBtn, 'click', () => this.options.onScreenshot?.())

    return container
  },
})

// Static compass badge — Leaflet maps are always rendered north-up, so this
// is an orientation aid rather than an interactive control.
const NorthIndicator = L.Control.extend({
  options: { position: 'topleft' },
  onAdd() {
    const container = L.DomUtil.create(
      'div',
      'flex size-9 flex-col items-center justify-center gap-px rounded-xl bg-white shadow-md',
    )
    container.title = 'Map is oriented with north up'
    container.innerHTML = `${NORTH_ICON}<span class="text-[10px] font-bold leading-none text-slate-500">N</span>`
    return container
  },
})

const KML_GEOMETRY_META = {
  Polygon: {
    label: 'Tank boundary',
    color: '#0284c7',
    style: { weight: 1.5, fillColor: '#38bdf8', fillOpacity: 0.35 },
  },
  LineString: { label: 'Canal / distributary', color: '#9333ea', style: { weight: 1.5 } },
  Point: { label: 'Location marker', color: '#f97316' },
}

// Extra tank attributes carried by some KML placemarks, in display order.
const KML_FIELD_ROWS = [
  ['Village', 'Village'],
  ['Sec', 'Section'],
  ['Sub_Division', 'Sub division'],
  ['Tank_Type', 'Tank type'],
  ['Cap_MCM', 'Capacity (MCM)'],
  ['Wat_Spr_ha', 'Water spread (ha)'],
  ['Ayacut_ha', 'Ayacut (ha)'],
  ['Catch_sqkm', 'Catchment (sq.km)'],
  ['FTL_m', 'FTL (m)'],
  ['MWL_m', 'MWL (m)'],
  ['TBL_m', 'TBL (m)'],
  ['Sto_Dep_m', 'Storage depth (m)'],
  ['Low_Sil_m', 'Lowest sill (m)'],
  ['No_of_Weir', 'Weirs'],
  ['Weir_Len_m', 'Weir length (m)'],
  ['No_Sluice', 'Sluices'],
  ['Bund_Len_m', 'Bund length (m)'],
  ['Dis_cusec', 'Discharge (cusec)'],
]

const HTML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => HTML_ESCAPES[char])
}

// Builds a tidy popup for a KML feature: a type badge plus either the tank's
// full attribute table (when the placemark carries SchemaData) or just its name.
function buildKmlPopup(feature) {
  const props = feature.properties ?? {}
  const meta = KML_GEOMETRY_META[feature.geometry?.type]
  const typeLabel = meta
    ? `<div style="font-size:11px;font-weight:600;color:${meta.color};text-transform:uppercase;letter-spacing:0.04em;margin-bottom:2px;">${meta.label}</div>`
    : ''

  if (props.Unique_id) {
    const rows = KML_FIELD_ROWS.filter(([key]) => props[key])
      .map(
        ([key, label]) =>
          `<tr><td style="padding:2px 10px 2px 0;color:#64748b;white-space:nowrap;">${label}</td><td style="padding:2px 0;font-weight:600;color:#0f172a;text-align:right;">${escapeHtml(props[key])}</td></tr>`,
      )
      .join('')

    return `
      <div style="font-size:12px;line-height:1.4;">
        ${typeLabel}
        <div style="font-weight:700;color:#0f172a;">${escapeHtml(props.Tank_Name ?? props.name)}</div>
        <div style="font-size:11px;color:#0ea5e9;font-weight:600;margin-bottom:6px;">${escapeHtml(props.Unique_id)}</div>
        <table style="width:100%;border-collapse:collapse;">${rows}</table>
      </div>
    `
  }

  return `
    <div style="font-size:12px;line-height:1.4;">
      ${typeLabel}
      <div style="font-weight:600;color:#0f172a;">${escapeHtml(props.name ?? 'Unnamed')}</div>
      ${props.description ? `<div style="color:#64748b;margin-top:2px;">${escapeHtml(props.description)}</div>` : ''}
    </div>
  `
}

// Briefly previews a captured map image in an overlay, then lets the user
// pick a save location — via the browser's native "Save As" dialog where
// supported, otherwise falling back to a normal download.
function showScreenshotPreview(canvas, fileName) {
  const overlay = document.createElement('div')
  overlay.className = 'fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/60 p-4'

  const card = document.createElement('div')
  card.className = 'flex max-h-[90vh] w-full max-w-2xl flex-col gap-3 rounded-2xl bg-white p-4 shadow-2xl'

  const img = document.createElement('img')
  img.src = canvas.toDataURL('image/png')
  img.alt = 'Map screenshot preview'
  img.className = 'max-h-[70vh] w-full rounded-xl border border-slate-100 object-contain'

  const actions = document.createElement('div')
  actions.className = 'flex justify-end gap-2'

  const closeBtn = document.createElement('button')
  closeBtn.type = 'button'
  closeBtn.textContent = 'Close'
  closeBtn.className =
    'rounded-lg px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100'

  const saveBtn = document.createElement('button')
  saveBtn.type = 'button'
  saveBtn.textContent = 'Save image'
  saveBtn.className =
    'rounded-lg bg-sky-500 px-4 py-2 text-sm font-medium text-white shadow transition hover:bg-sky-600'

  const close = () => overlay.remove()

  L.DomEvent.on(closeBtn, 'click', close)
  L.DomEvent.on(overlay, 'click', (event) => {
    if (event.target === overlay) close()
  })

  L.DomEvent.on(saveBtn, 'click', async () => {
    // Chromium browsers: open the native "Save As" dialog so the user can
    // pick the destination folder and file name.
    if (window.showSaveFilePicker) {
      try {
        const handle = await window.showSaveFilePicker({
          suggestedName: fileName,
          types: [{ description: 'PNG image', accept: { 'image/png': ['.png'] } }],
        })
        const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
        const writable = await handle.createWritable()
        await writable.write(blob)
        await writable.close()
        close()
      } catch (error) {
        if (error.name !== 'AbortError') {
          console.warn('Unable to save screenshot:', error.message)
        }
      }
      return
    }

    // Other browsers: fall back to a normal download (Downloads folder, or
    // the browser's own "Save As" prompt if configured to always ask).
    canvas.toBlob((blob) => {
      if (!blob) return

      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = fileName
      link.click()
      URL.revokeObjectURL(url)
      close()
    }, 'image/png')
  })

  actions.append(closeBtn, saveBtn)
  card.append(img, actions)
  overlay.append(card)
  document.body.append(overlay)

  return overlay
}

export function TankMap({ lat, lng, label, kmlUrl }) {
  const containerRef = useRef(null)

  useEffect(() => {
    if (!containerRef.current) return

    const map = L.map(containerRef.current, {
      center: [lat, lng],
      zoom: 16,
      zoomControl: false,
    })

    const baseLayer = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
      crossOrigin: true,
    }).addTo(map)

    const satelliteLayer = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      {
        attribution: 'Tiles &copy; Esri',
        maxZoom: 19,
        crossOrigin: true,
      },
    )

    const cadastralLayer = L.tileLayer(CADASTRAL_TILE_URL, {
      attribution: 'Cadastral layer &copy; TNGIS',
      maxZoom: 19,
      opacity: 0.7,
    }).addTo(map)

    L.marker([lat, lng]).addTo(map).bindPopup(label ?? '')

    const layersControl = L.control
      .layers(
        { OpenStreetMap: baseLayer, Satellite: satelliteLayer },
        { 'Cadastral layer': cadastralLayer },
      )
      .addTo(map)

    let cancelled = false

    if (kmlUrl) {
      fetch(kmlUrl)
        .then((response) => response.json())
        .then((geojson) => {
          if (cancelled) return
          const kmlLayer = L.geoJSON(geojson, {
            style: (feature) => {
              const meta = KML_GEOMETRY_META[feature.geometry.type]
              return meta ? { color: meta.color, ...meta.style } : {}
            },
            pointToLayer: (feature, latlng) =>
              L.circleMarker(latlng, {
                radius: 4,
                color: KML_GEOMETRY_META.Point.color,
                weight: 1,
                fillOpacity: 0.6,
              }),
            onEachFeature: (feature, layer) => {
              layer.bindPopup(buildKmlPopup(feature), { maxWidth: 260, maxHeight: 220 })
            },
          })
          layersControl.addOverlay(kmlLayer, 'Tank boundaries (KML)')
        })
        .catch((error) => console.warn('Unable to load KML overlay:', error.message))
    }

    let userMarker = null
    let userAccuracyCircle = null
    let watchId = null
    let screenshotOverlay = null

    if ('geolocation' in navigator) {
      watchId = navigator.geolocation.watchPosition(
        (position) => {
          const { latitude, longitude, accuracy } = position.coords
          const latLng = [latitude, longitude]

          if (!userMarker) {
            userMarker = L.marker(latLng, { icon: userLocationIcon, zIndexOffset: 1000 })
              .addTo(map)
              .bindPopup('Your location')
            userAccuracyCircle = L.circle(latLng, {
              radius: accuracy,
              color: '#0ea5e9',
              fillColor: '#0ea5e9',
              fillOpacity: 0.1,
              weight: 1,
            }).addTo(map)
          } else {
            userMarker.setLatLng(latLng)
            userAccuracyCircle.setLatLng(latLng).setRadius(accuracy)
          }
        },
        (error) => {
          console.warn('Unable to get current location:', error.message)
        },
        { enableHighAccuracy: true, maximumAge: 5000 },
      )
    }

    new NorthIndicator().addTo(map)

    const mapControls = new MapControls({
      onLocate: () => {
        if (userMarker) {
          map.setView(userMarker.getLatLng(), Math.max(map.getZoom(), 17))
          return
        }
        navigator.geolocation?.getCurrentPosition(
          (position) => {
            const { latitude, longitude } = position.coords
            map.setView([latitude, longitude], Math.max(map.getZoom(), 17))
          },
          (error) => console.warn('Unable to get current location:', error.message),
          { enableHighAccuracy: true },
        )
      },
      onStreetView: () => {
        window.open(
          `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${lat},${lng}`,
          '_blank',
          'noopener,noreferrer',
        )
      },
      onScreenshot: async () => {
        const controlsEl = mapControls.getContainer()
        controlsEl.style.visibility = 'hidden'
        try {
          const canvas = await html2canvas(containerRef.current, { useCORS: true })
          const fileName = `${(label || 'tank-map').trim().replace(/[^a-z0-9]+/gi, '_')}.png`
          screenshotOverlay = showScreenshotPreview(canvas, fileName)
        } catch (error) {
          console.warn('Unable to capture map screenshot:', error.message)
        } finally {
          controlsEl.style.visibility = ''
        }
      },
    }).addTo(map)

    return () => {
      cancelled = true
      if (watchId !== null) navigator.geolocation.clearWatch(watchId)
      screenshotOverlay?.remove()
      map.remove()
    }
  }, [lat, lng, label, kmlUrl])

  return <div ref={containerRef} className="h-96 w-full rounded-xl sm:h-[28rem]" />
}
