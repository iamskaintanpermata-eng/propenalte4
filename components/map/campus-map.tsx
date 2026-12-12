'use client'

import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import { useEffect } from 'react'
import { MapContainer, Marker, TileLayer, Tooltip, useMap, useMapEvents } from 'react-leaflet'
import { CAMPUS_CENTER, type StatusTone } from '@/lib/data'

export interface MapPin {
  id: string
  lat: number
  lng: number
  tone: StatusTone
  label: string
  selected?: boolean
}

export interface CampusMapProps {
  pins?: MapPin[]
  onPinClick?: (id: string) => void
  picked?: { lat: number; lng: number } | null
  onPick?: (point: { lat: number; lng: number }) => void
  focus?: { lat: number; lng: number } | null
  zoom?: number
}

const pinIcon = (tone: StatusTone, selected: boolean) =>
  L.divIcon({
    className: '',
    html: `<span class="eco-pin" data-tone="${tone}" data-selected="${selected}"></span>`,
    iconSize: [20, 20],
    iconAnchor: [10, 10],
  })

const pickIcon = L.divIcon({
  className: '',
  html: '<span class="eco-pick"></span>',
  iconSize: [30, 30],
  iconAnchor: [15, 34],
})

function ClickHandler({ onPick }: { onPick: CampusMapProps['onPick'] }) {
  useMapEvents({
    click(e) {
      onPick?.({ lat: e.latlng.lat, lng: e.latlng.lng })
    },
  })
  return null
}

function FocusOn({ focus }: { focus: CampusMapProps['focus'] }) {
  const map = useMap()
  useEffect(() => {
    if (focus) map.flyTo([focus.lat, focus.lng], Math.max(map.getZoom(), 17), { duration: 0.6 })
  }, [focus, map])
  return null
}

export default function CampusMap({ pins = [], onPinClick, picked, onPick, focus, zoom = 16 }: CampusMapProps) {
  return (
    <MapContainer
      center={[CAMPUS_CENTER.lat, CAMPUS_CENTER.lng]}
      zoom={zoom}
      scrollWheelZoom={false}
      className="size-full"
      style={{ cursor: onPick ? 'crosshair' : undefined }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {onPick && <ClickHandler onPick={onPick} />}
      <FocusOn focus={focus} />
      {pins.map((pin) => (
        <Marker
          key={pin.id}
          position={[pin.lat, pin.lng]}
          icon={pinIcon(pin.tone, Boolean(pin.selected))}
          title={pin.label}
          eventHandlers={onPinClick ? { click: () => onPinClick(pin.id) } : undefined}
        >
          <Tooltip direction="top" offset={[0, -10]}>
            {pin.label}
          </Tooltip>
        </Marker>
      ))}
      {picked && <Marker position={[picked.lat, picked.lng]} icon={pickIcon} title="Lokasi kejadian" />}
    </MapContainer>
  )
}
