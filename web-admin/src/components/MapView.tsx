import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
} from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import './MapView.css'

export interface MapMarker {
  id: string
  name: string
  description: string
  position: [number, number]
  type: 'container' | 'truck'
  isSimulated?: boolean
}

interface MapViewProps {
  markers: MapMarker[]
  routes?: [number, number][][]
  center?: [number, number]
  zoom?: number
  height?: string
  
}

const markerIcon = (type: MapMarker['type']) =>
  L.divIcon({
    className: 'ecobyte-map-marker',
    html: `<div class="map-marker map-marker-${type}"></div>`,
    iconSize: [22, 22],
    iconAnchor: [11, 11],
    popupAnchor: [0, -12],
  })

function MapView({
  markers,
  routes = [],
  center = [-1.6635, -78.6546],
  zoom = 13,
  height = '430px',
}: MapViewProps) {
  return (
    <div className="ecobyte-map-wrapper" style={{ height }}>
      <MapContainer
        center={center}
        zoom={zoom}
        scrollWheelZoom
        className="ecobyte-map"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {routes.map((route, index) => (
          <Polyline
            key={`route-${index}`}
            positions={route}
            pathOptions={{ color: '#2563eb', weight: 4, opacity: 0.8 }}
          />
        ))}

        {markers.map((marker) => (
          <Marker
            key={marker.id}
            position={marker.position}
            icon={markerIcon(marker.type)}
          >
            <Popup>
              <strong>{marker.name}</strong>
              <br />
              {marker.description}
              <br />
              <small>
              {marker.isSimulated ? 'Ubicación simulada' : 'Ubicación registrada'}
              </small>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  )
}

export default MapView
