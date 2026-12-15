
import { useEffect, useMemo, useState } from 'react'
import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  Info,
  RefreshCw,
  Search,
  ShieldAlert,
  Check,
  Eye,
} from 'lucide-react'
import {
  getAlerts,
  getContainers,
  markAlertAsRead,
  resolveAlert,
  type AlertRecord,
  type Container,
} from '../services/api'
import './Alerts.css'

type AlertFilter = 'ALL' | AlertRecord['level']

interface SystemAlert extends AlertRecord {
  container: string
  device: string
}

export default function Alerts() {
  const [alerts, setAlerts] = useState<AlertRecord[]>([])
  const [containers, setContainers] = useState<Container[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<AlertFilter>('ALL')
  const [processingId, setProcessingId] = useState<number | null>(null)

  async function loadAlerts() {
    try {
      setLoading(true)
      setError('')

      const [alertData, containerData] = await Promise.all([
        getAlerts(),
        getContainers(),
      ])

      setAlerts(alertData)
      setContainers(containerData)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No se pudieron consultar las alertas.',
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadAlerts()
  }, [])

  const systemAlerts = useMemo<SystemAlert[]>(() => {
    return alerts.map((alert) => {
      const container = containers.find(
        (item) => item.id === alert.container_id,
      )

      return {
        ...alert,
        container: container?.container_code ??
          (alert.container_id !== null
            ? `Contenedor #${alert.container_id}`
            : 'Sin contenedor asociado'),
        device: container?.device_id ?? 'Dispositivo no disponible',
      }
    })
  }, [alerts, containers])

  const filteredAlerts = systemAlerts.filter((alert) => {
    const matchesFilter = filter === 'ALL' || alert.level === filter
    const value = search.toLowerCase()

    const matchesSearch =
      alert.container.toLowerCase().includes(value) ||
      alert.device.toLowerCase().includes(value) ||
      alert.title.toLowerCase().includes(value) ||
      alert.description.toLowerCase().includes(value)

    return matchesFilter && matchesSearch
  })

  async function handleMarkAsRead(alertId: number) {
    try {
      setProcessingId(alertId)
      setError('')

      const updated = await markAlertAsRead(alertId)

      setAlerts((current) =>
        current.map((item) => item.id === alertId ? updated : item),
      )
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No se pudo marcar la alerta como leída.',
      )
    } finally {
      setProcessingId(null)
    }
  }

  async function handleResolve(alertId: number) {
    try {
      setProcessingId(alertId)
      setError('')

      const updated = await resolveAlert(alertId)

      setAlerts((current) =>
        current.map((item) => item.id === alertId ? updated : item),
      )
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No se pudo resolver la alerta.',
      )
    } finally {
      setProcessingId(null)
    }
  }

  function formatDate(value: string | null) {
    if (!value) return 'Fecha no disponible'

    const date = new Date(value)

    return Number.isNaN(date.getTime())
      ? 'Fecha no disponible'
      : date.toLocaleString('es-EC')
  }

  const criticalCount = alerts.filter(
    (item) => item.level === 'CRITICAL' && !item.is_resolved,
  ).length

  const warningCount = alerts.filter(
    (item) => item.level === 'WARNING' && !item.is_resolved,
  ).length

  const infoCount = alerts.filter(
    (item) => item.level === 'INFO' && !item.is_resolved,
  ).length

  const pendingCount = alerts.filter(
    (item) => !item.is_resolved,
  ).length

  return (
    <section className="alerts-page">
      <div className="alerts-heading">
  <button
    className="alerts-refresh-btn"
    onClick={() => void loadAlerts()}
    disabled={loading}
  >
    <RefreshCw
      size={17}
      className={loading ? 'spin-icon' : ''}
    />
    Actualizar
  </button>
</div>

      {error && <div className="alerts-error">{error}</div>}

      <div className="alerts-summary">
        <article>
          <div className="alerts-summary-icon critical">
            <ShieldAlert size={21} />
          </div>
          <div>
            <span>Críticas pendientes</span>
            <strong>{criticalCount}</strong>
          </div>
        </article>

        <article>
          <div className="alerts-summary-icon warning">
            <AlertTriangle size={21} />
          </div>
          <div>
            <span>Advertencias pendientes</span>
            <strong>{warningCount}</strong>
          </div>
        </article>

        <article>
          <div className="alerts-summary-icon info">
            <Info size={21} />
          </div>
          <div>
            <span>Informativas pendientes</span>
            <strong>{infoCount}</strong>
          </div>
        </article>

        <article>
          <div className="alerts-summary-icon total">
            <Bell size={21} />
          </div>
          <div>
            <span>Total pendientes</span>
            <strong>{pendingCount}</strong>
          </div>
        </article>
      </div>

      <div className="alerts-toolbar">
        <div className="alerts-search">
          <Search size={18} />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar por contenedor, dispositivo o alerta..."
          />
        </div>

        <select
          value={filter}
          onChange={(event) =>
            setFilter(event.target.value as AlertFilter)
          }
        >
          <option value="ALL">Todas las prioridades</option>
          <option value="CRITICAL">Críticas</option>
          <option value="WARNING">Advertencias</option>
          <option value="INFO">Informativas</option>
        </select>
      </div>

      {loading ? (
        <div className="alerts-empty">
          <RefreshCw size={25} className="spin-icon" />
          <p>Consultando alertas registradas...</p>
        </div>
      ) : filteredAlerts.length === 0 ? (
        <div className="alerts-empty">
          <CheckCircle2 size={30} />
          <h3>No hay alertas para mostrar</h3>
          <p>
            No se encontraron alertas que coincidan con los filtros seleccionados.
          </p>
        </div>
      ) : (
        <div className="alerts-list">
          {filteredAlerts.map((alert) => (
            <article
              className={`alert-card alert-${alert.level.toLowerCase()} ${
                alert.is_resolved ? 'alert-resolved' : ''
              }`}
              key={alert.id}
            >
              <div className="alert-card-icon">
                {alert.level === 'CRITICAL' ? (
                  <ShieldAlert size={22} />
                ) : alert.level === 'WARNING' ? (
                  <AlertTriangle size={22} />
                ) : (
                  <Info size={22} />
                )}
              </div>

              <div className="alert-card-content">
                <div className="alert-card-title">
                  <h3>{alert.title}</h3>
                  <span>
                    {alert.level === 'CRITICAL'
                      ? 'CRÍTICA'
                      : alert.level === 'WARNING'
                        ? 'ADVERTENCIA'
                        : 'INFORMATIVA'}
                  </span>
                </div>

                <p>{alert.description}</p>

                <div className="alert-card-meta">
                  <strong>{alert.container}</strong>
                  <span>Dispositivo: {alert.device}</span>
                  <span>Registrada: {formatDate(alert.created_at)}</span>
                </div>

                <div className="alert-card-meta">
                  <span>
                    {alert.is_read ? 'Leída' : 'No leída'}
                  </span>
                  <span>
                    {alert.is_resolved
                      ? `Resuelta: ${formatDate(alert.resolved_at)}`
                      : 'Pendiente de resolución'}
                  </span>
                </div>

                <div className="alert-actions">
                  {!alert.is_read && (
                    <button
                      type="button"
                      onClick={() => void handleMarkAsRead(alert.id)}
                      disabled={processingId === alert.id}
                    >
                      <Eye size={15} />
                      Marcar como leída
                    </button>
                  )}

                  {!alert.is_resolved && (
                    <button
                      type="button"
                      onClick={() => void handleResolve(alert.id)}
                      disabled={processingId === alert.id}
                    >
                      <Check size={15} />
                      Resolver alerta
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <p className="alerts-disclaimer">
        Las alertas se consultan desde la base de datos del backend.
        Su generación automática a partir de cambios de telemetría
        todavía requiere implementación.
      </p>
    </section>
  )
}
