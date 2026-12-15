import { useEffect, useMemo, useState } from 'react'
import { Download, RefreshCw, BarChart3, Truck, Container, ClipboardList } from 'lucide-react'
import {
  getCollections,
  getContainers,
  getTrucks,
  type Collection,
  type Container as ContainerType,
  type Truck as TruckType,
} from '../services/api'
import './Reports.css'

export default function Reports() {
  const [collections, setCollections] = useState<Collection[]>([])
  const [containers, setContainers] = useState<ContainerType[]>([])
  const [trucks, setTrucks] = useState<TruckType[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function loadData() {
    try {
      setLoading(true)
      setError('')
      const [c, ct, t] = await Promise.all([
        getCollections(0, 100),
        getContainers(),
        getTrucks(0, 100),
      ])
      setCollections(c)
      setContainers(ct)
      setTrucks(t)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar los reportes')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadData()
  }, [])

  const stats = useMemo(() => ({
    total: collections.length,
    planned: collections.filter(x => x.status === 'PLANNED').length,
    progress: collections.filter(x => x.status === 'IN_PROGRESS').length,
    completed: collections.filter(x => x.status === 'COMPLETED').length,
    cancelled: collections.filter(x => x.status === 'CANCELLED').length,
    available: containers.filter(x => x.fill_status === 'AVAILABLE').length,
    nearFull: containers.filter(x => x.fill_status === 'NEAR_FULL').length,
    full: containers.filter(x => x.fill_status === 'FULL').length,
    unknown: containers.filter(x => x.fill_status === 'UNKNOWN').length,
    activeTrucks: trucks.filter(x => x.is_active).length,
    inactiveTrucks: trucks.filter(x => !x.is_active).length,
  }), [collections, containers, trucks])

  const completion = stats.total
    ? Math.round(stats.completed / stats.total * 100)
    : 0

  function exportCSV() {
    const rows = [
      ['ID', 'Contenedor ID', 'Camion ID', 'Conductor ID', 'Estado', 'Programada', 'Inicio', 'Finalizacion', 'Observaciones'],
      ...collections.map(c => [
        c.id, c.container_id, c.truck_id, c.driver_id, c.status,
        c.scheduled_at ?? '', c.started_at ?? '', c.completed_at ?? '',
        (c.observations ?? '').replace(/[\r\n,]/g, ' '),
      ]),
    ]
    const csv = '\uFEFF' + rows.map(row =>
      row.map(value => `"${String(value).replace(/"/g, '""')}"`).join(';')
    ).join('\r\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'ecobyte_recolecciones.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  const bars = [
    { label: 'Planificadas', value: stats.planned, color: 'planned' },
    { label: 'En progreso', value: stats.progress, color: 'progress' },
    { label: 'Completadas', value: stats.completed, color: 'completed' },
    { label: 'Canceladas', value: stats.cancelled, color: 'cancelled' },
  ]

  const fillBars = [
    { label: 'Disponibles', value: stats.available },
    { label: 'Casi llenos', value: stats.nearFull },
    { label: 'Llenos', value: stats.full },
    { label: 'Desconocidos', value: stats.unknown },
  ]

  if (loading) return <div className="report-message">Cargando indicadores de ECOBYTE...</div>

  return (
    <div className="reports-page">
      <div className="reports-heading">
  <div className="reports-actions">
    <button className="report-button secondary" onClick={() => void loadData()}>
      <RefreshCw size={16} /> Actualizar
    </button>
    <button className="report-button primary" onClick={exportCSV} disabled={!collections.length}>
      <Download size={16} /> Exportar CSV
    </button>
  </div>
</div>

      {error && <div className="report-error">{error}</div>}

      <div className="report-kpis">
        <article className="report-kpi">
          <ClipboardList size={21} />
          <span>Total de recolecciones</span>
          <strong>{stats.total}</strong>
        </article>
        <article className="report-kpi">
          <BarChart3 size={21} />
          <span>Recolecciones completadas</span>
          <strong>{stats.completed}</strong>
        </article>
        <article className="report-kpi">
          <Container size={21} />
          <span>Contenedores registrados</span>
          <strong>{containers.length}</strong>
        </article>
        <article className="report-kpi">
          <Truck size={21} />
          <span>Camiones activos</span>
          <strong>{stats.activeTrucks}</strong>
        </article>
      </div>

      <div className="report-panels">
        <section className="report-panel">
          <h3>Estado de las recolecciones</h3>
          <p className="report-subtitle">Distribución de operaciones registradas</p>
          {bars.map(item => (
            <div className="report-bar-row" key={item.label}>
              <div className="report-bar-label">
                <span>{item.label}</span><strong>{item.value}</strong>
              </div>
              <div className="report-bar-track">
                <div className={`report-bar-fill ${item.color}`}
                  style={{ width: `${stats.total ? item.value / stats.total * 100 : 0}%` }} />
              </div>
            </div>
          ))}
          <div className="report-completion">
            <span>Porcentaje de finalización</span>
            <strong>{completion}%</strong>
          </div>
        </section>

        <section className="report-panel">
          <h3>Estado de los contenedores</h3>
          <p className="report-subtitle">Distribución según el último estado registrado</p>
          {fillBars.map(item => (
            <div className="report-bar-row" key={item.label}>
              <div className="report-bar-label">
                <span>{item.label}</span><strong>{item.value}</strong>
              </div>
              <div className="report-bar-track">
                <div className="report-bar-fill containers-fill"
                  style={{ width: `${containers.length ? item.value / containers.length * 100 : 0}%` }} />
              </div>
            </div>
          ))}
          <div className="report-completion">
            <span>Camiones inactivos</span>
            <strong>{stats.inactiveTrucks}</strong>
          </div>
        </section>
      </div>

      <section className="report-panel report-table-panel">
        <h3>Últimas recolecciones</h3>
        <p className="report-subtitle">Registros almacenados en la base de datos</p>
        <div className="report-table-wrap">
          <table className="report-table">
            <thead>
              <tr>
                <th>ID</th><th>Contenedor</th><th>Camión</th>
                <th>Conductor</th><th>Programación</th><th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {collections.slice(0, 10).map(c => (
                <tr key={c.id}>
                  <td>#{c.id}</td>
                  <td>ID {c.container_id}</td>
                  <td>ID {c.truck_id}</td>
                  <td>ID {c.driver_id}</td>
                  <td>{c.scheduled_at ? new Date(c.scheduled_at).toLocaleString('es-EC') : 'Sin fecha'}</td>
                  <td><span className={`report-status ${c.status.toLowerCase()}`}>{{
                    PLANNED: 'Planificada',
                    IN_PROGRESS: 'En progreso',
                    COMPLETED: 'Completada',
                    CANCELLED: 'Cancelada',
                  }[c.status]}</span></td>
                </tr>
              ))}
              {!collections.length && <tr><td colSpan={6}>No hay recolecciones registradas.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
      <p className="report-disclaimer">
        Los indicadores representan los registros disponibles actualmente. No constituyen estadísticas históricas de sensores ni de materiales reciclados.
      </p>
    </div>
  )
}

