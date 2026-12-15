
import { useEffect, useState } from 'react'
import {
  Activity,
  AlertTriangle,
  Box,
  Container as ContainerIcon,
  MapPin,
  RefreshCw,
  Truck as TruckIcon,
  Wifi,
} from 'lucide-react'

import MapView from './MapView'
import {
  getContainers,
  getTrucks,
  getCollections,
  type Container,
  type Truck,
  type Collection,
} from '../services/api'

interface DashboardProps {
  onNavigate: (page: string) => void
}

function formatDate(value: string | null): string {
  if (!value) return 'Sin registro'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return 'Fecha no disponible'

  return date.toLocaleString('es-EC', {
    dateStyle: 'short',
    timeStyle: 'short',
  })
}

function fillStatusLabel(status: Container['fill_status']): string {
  switch (status) {
    case 'AVAILABLE':
      return 'Disponible'
    case 'NEAR_FULL':
      return 'Casi lleno'
    case 'FULL':
      return 'Lleno'
    default:
      return 'Sin telemetría'
  }
}

export default function Dashboard({ onNavigate }: DashboardProps) {
  const [containers, setContainers] = useState<Container[]>([])
  const [trucks, setTrucks] = useState<Truck[]>([])
  const [collections, setCollections] = useState<Collection[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    let mounted = true

    async function loadDashboard() {
      setLoading(true)
      setError(null)

      try {
        const [containerData, truckData, collectionData] =
          await Promise.all([
            getContainers(),
            getTrucks(0, 100),
            getCollections(0, 50),
          ])

        if (!mounted) return

        setContainers(containerData)
        setTrucks(truckData)
        setCollections(collectionData)
      } catch (err) {
        if (!mounted) return

        setError(
          err instanceof Error
            ? err.message
            : 'No se pudieron consultar los datos.',
        )
      } finally {
        if (mounted) setLoading(false)
      }
    }

    loadDashboard()

    return () => {
      mounted = false
    }
  }, [refreshKey])

  const activeContainers = containers.filter((item) => item.is_active)
  const activeTrucks = trucks.filter((item) => item.is_active)

  const criticalContainers = activeContainers.filter(
    (item) => item.fill_status === 'FULL',
  )

  const inProgressCollections = collections.filter(
    (item) => item.status === 'IN_PROGRESS',
  )

  const mapMarkers = [
    ...activeContainers
      .filter(
        (item) =>
          item.latitude !== null &&
          item.longitude !== null &&
          Number.isFinite(item.latitude) &&
          Number.isFinite(item.longitude),
      )
      .map((item) => ({
        id: `container-${item.id}`,
        name: item.container_code,
        description:
          item.fill_level !== null
            ? `Llenado: ${item.fill_level}% · ${fillStatusLabel(item.fill_status)}`
            : 'Nivel de llenado sin telemetría',
        position: [item.latitude!, item.longitude!] as [number, number],
        type: 'container' as const,
        isSimulated: false,
      })),

    ...activeTrucks
      .filter(
        (item) =>
          item.latitude !== null &&
          item.longitude !== null &&
          Number.isFinite(item.latitude) &&
          Number.isFinite(item.longitude),
      )
      .map((item) => ({
        id: `truck-${item.id}`,
        name: item.truck_code,
        description: `Última ubicación registrada: ${formatDate(item.last_location_at)}`,
        position: [item.latitude!, item.longitude!] as [number, number],
        type: 'truck' as const,
        isSimulated: false,
      })),
  ]

  return (
    <>
      <section className="stats-grid">
        <article className="stat-card">
          <div className="stat-top">
            <span>Contenedores activos</span>
            <div className="stat-icon green">
              <ContainerIcon size={20} />
            </div>
          </div>
          <div className="stat-value">
            {loading ? '—' : activeContainers.length}
          </div>
          <div className="stat-foot">Registros de la API</div>
        </article>

        <article className="stat-card">
          <div className="stat-top">
            <span>Contenedores llenos</span>
            <div className="stat-icon orange">
              <AlertTriangle size={20} />
            </div>
          </div>
          <div className="stat-value">
            {loading ? '—' : criticalContainers.length}
          </div>
          <div className="stat-foot">Estado FULL reportado</div>
        </article>

        <article className="stat-card">
          <div className="stat-top">
            <span>Camiones activos</span>
            <div className="stat-icon blue">
              <TruckIcon size={20} />
            </div>
          </div>
          <div className="stat-value">
            {loading ? '—' : activeTrucks.length}
          </div>
          <div className="stat-foot">Vehículos registrados</div>
        </article>

        <article className="stat-card">
          <div className="stat-top">
            <span>Recolecciones en curso</span>
            <div className="stat-icon purple">
              <Activity size={20} />
            </div>
          </div>
          <div className="stat-value">
            {loading ? '—' : inProgressCollections.length}
          </div>
          <div className="stat-foot">
            {collections.length} registros consultados
          </div>
        </article>
      </section>

      <section className="panel map-panel">
        <div className="panel-heading">
          <div>
            <h3>Mapa general de operaciones</h3>
            <p>Ubicaciones registradas en la base de datos</p>
          </div>

          <button
            className="text-button"
            onClick={() => setRefreshKey((value) => value + 1)}
            disabled={loading}
          >
            <RefreshCw size={13} /> Actualizar
          </button>
        </div>

        {error ? (
          <p className="page-description">
            No se pudo cargar el mapa porque falló la consulta a la API.
          </p>
        ) : (
          <>
            <MapView
              markers={mapMarkers}
              center={[-1.6635, -78.6546]}
              zoom={13}
              height="430px"
            />

            <div className="map-legend">
              <span>
                <i className="legend-dot legend-container" />
                Contenedores
              </span>
              <span>
                <i className="legend-dot legend-truck" />
                Última ubicación de camiones
              </span>
            </div>

            {mapMarkers.length === 0 && !loading && (
              <p className="page-description">
                No existen coordenadas registradas para mostrar.
              </p>
            )}
          </>
        )}
      </section>

      {error && (
        <section className="panel">
          <div className="panel-heading">
            <div>
              <h3>Error de conexión con la API</h3>
              <p>{error}</p>
            </div>
            <button
              className="text-button"
              onClick={() => setRefreshKey((value) => value + 1)}
            >
              Reintentar
            </button>
          </div>
        </section>
      )}

      <section className="dashboard-grid">
        <article className="panel containers-panel">
          <div className="panel-heading">
            <div>
              <h3>Estado de contenedores</h3>
              <p>Niveles de llenado y última comunicación</p>
            </div>
            <button
              className="text-button"
              onClick={() => onNavigate('Contenedores')}
            >
              Ver todos
            </button>
          </div>

          <div className="container-list">
            {loading ? (
              <p>Consultando contenedores...</p>
            ) : activeContainers.length === 0 ? (
              <p>No existen contenedores activos.</p>
            ) : (
              activeContainers.map((item) => (
                <div className="container-row" key={item.id}>
                  <div className="container-symbol">
                    <Box size={20} />
                  </div>

                  <div className="container-info">
                    <strong>{item.container_code}</strong>
                    <span>
                      <MapPin size={13} />
                      {item.latitude !== null && item.longitude !== null
                        ? `${item.latitude}, ${item.longitude}`
                        : 'Sin ubicación registrada'}
                    </span>
                    <span>
                      <Wifi size={12} />
                      Última comunicación: {formatDate(item.last_seen_at)}
                    </span>
                  </div>

                  <div className="fill-area">
                    <div className="fill-label">
                      <strong>
                        {item.fill_level !== null
                          ? `${item.fill_level}%`
                          : 'N/D'}
                      </strong>
                      <span>{fillStatusLabel(item.fill_status)}</span>
                    </div>

                    <div className="progress-track">
                      <div
                        className={`progress-value ${
                          item.fill_level !== null && item.fill_level >= 90
                            ? 'fill-danger'
                            : item.fill_level !== null && item.fill_level >= 75
                              ? 'fill-warning'
                              : ''
                        }`}
                        style={{
                          width: `${Math.min(100, Math.max(0, item.fill_level ?? 0))}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </article>

        <article className="panel truck-panel">
          <div className="panel-heading">
            <div>
              <h3>Estado de los camiones</h3>
              <p>Vehículos registrados en el sistema</p>
            </div>
            <button
              className="text-button"
              onClick={() => onNavigate('Camiones')}
            >
              Ver todos
            </button>
          </div>

          <div className="truck-simulation-list">
            {loading ? (
              <p>Consultando camiones...</p>
            ) : activeTrucks.length === 0 ? (
              <p>No existen camiones activos.</p>
            ) : (
              activeTrucks.map((item) => (
                <div className="truck-simulation-item" key={item.id}>
                  <div className="truck-simulation-icon">
                    <TruckIcon size={25} />
                  </div>

                  <div className="truck-simulation-info">
                    <strong>{item.truck_code}</strong>
                    <span>
                      Conductor ID: {item.driver_id ?? 'Sin asignar'}
                    </span>
                    <span>
                      <MapPin size={12} />
                      {item.latitude !== null && item.longitude !== null
                        ? `Último registro: ${formatDate(item.last_location_at)}`
                        : 'Sin ubicación registrada'}
                    </span>
                  </div>

                  <span className="truck-status truck-status-available">
                    Activo
                  </span>
                </div>
              ))
            )}
          </div>
        </article>
      </section>

      <section className="panel activity-panel">
        <div className="panel-heading">
          <div>
            <h3>Recolecciones registradas</h3>
            <p>Información obtenida del backend</p>
          </div>
          <button
            className="text-button"
            onClick={() => onNavigate('Recolecciones')}
          >
            Ver recolecciones
          </button>
        </div>

        <div className="activity-list">
          {loading ? (
            <p>Consultando recolecciones...</p>
          ) : collections.length === 0 ? (
            <p>No existen recolecciones registradas.</p>
          ) : (
            collections.slice(0, 5).map((item) => (
              <div className="activity-row" key={item.id}>
                <div className="activity-icon activity-info">
                  <Activity size={17} />
                </div>
                <div className="activity-info">
                  <strong>
                    Recolección #{item.id} · {item.status}
                  </strong>
                  <span>
                    Contenedor #{item.container_id} · Camión #{item.truck_id}
                  </span>
                </div>
                <time>{formatDate(item.updated_at)}</time>
              </div>
            ))
          )}
        </div>
      </section>

      
    </>
  )
}
