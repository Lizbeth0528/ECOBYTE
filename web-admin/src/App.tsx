
import { useEffect, useState } from 'react'
import {
  AlertTriangle,
  BarChart3,
  Bell,
  ClipboardList,
  Container,
  LayoutDashboard,
  LogOut,
  Menu,
  Recycle,
  Search,
  Settings,
  Truck,
  Users as UsersIcon,
  X,
} from 'lucide-react'

import Users from './components/Users'
import Containers from './components/Containers'
import Trucks from './components/Trucks'
import Login from './components/Login'
import Dashboard from './components/Dashboard'
import Alerts from './components/Alerts'
import Collections from './components/Collections'
import Reports from './components/Reports'

import {
  getCurrentUser,
  getToken,
  login,
  logout,
  type User,
} from './services/api'

import './App.css'

const navigation = [
  { label: 'Dashboard', icon: LayoutDashboard },
  { label: 'Contenedores', icon: Container },
  { label: 'Camiones', icon: Truck },
  { label: 'Usuarios', icon: UsersIcon },
  { label: 'Alertas', icon: AlertTriangle },
  { label: 'Recolecciones', icon: ClipboardList },
  { label: 'Reportes', icon: BarChart3 },
]

function App() {
  const [user, setUser] = useState<User | null>(null)
  const [checkingSession, setCheckingSession] = useState(
    () => Boolean(getToken()),
  )
  const [activePage, setActivePage] = useState('Dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [search, setSearch] = useState('')

  useEffect(() => {
    if (!getToken()) return

    let mounted = true

    const validateSession = async () => {
      try {
        const currentUser = await getCurrentUser()

        if (!mounted) return

        if (currentUser.role !== 'ADMIN') {
          logout()
          setUser(null)
          return
        }

        setUser(currentUser)
      } catch {
        if (mounted) {
          logout()
          setUser(null)
        }
      } finally {
        if (mounted) setCheckingSession(false)
      }
    }

    void validateSession()

    return () => {
      mounted = false
    }
  }, [])

  const handleLogin = async (username: string, password: string) => {
    await login(username, password)

    try {
      const currentUser = await getCurrentUser()

      if (currentUser.role !== 'ADMIN') {
        logout()
        throw new Error(
          'Esta cuenta no tiene permisos para acceder al panel administrativo.',
        )
      }

      setUser(currentUser)
      setActivePage('Dashboard')
    } catch (error) {
      logout()
      throw error
    }
  }

  const handleLogout = () => {
    logout()
    setUser(null)
    setActivePage('Dashboard')
    setSearch('')
  }

  const pageDescription: Record<string, string> = {
    Dashboard: 'Resumen general del sistema de gestión de residuos.',
    Contenedores:
      'Consulta y supervisión de los contenedores inteligentes.',
    Camiones: 'Estado y disponibilidad de los vehículos recolectores.',
    Usuarios: 'Administración de usuarios y roles del sistema.',
    Alertas: 'Seguimiento de eventos y alertas del sistema.',
    Recolecciones:
      'Gestión y seguimiento de las operaciones de recolección.',
    Reportes: 'Indicadores y estadísticas de operación.',
    Configuración: 'Preferencias generales del sistema ECOBYTE.',
  }

  if (checkingSession) {
    return (
      <div
        className="app-container"
        style={{
          minHeight: '100vh',
          display: 'grid',
          placeItems: 'center',
        }}
      >
        <p>Verificando sesión...</p>
      </div>
    )
  }

  if (!user) {
    return <Login onLogin={handleLogin} />
  }

  const initials =
    user.full_name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase() || 'AD'

  return (
    <div className="app-container">
      {sidebarOpen && (
        <button
          className="sidebar-overlay"
          aria-label="Cerrar menú"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-icon">
            <Recycle size={25} />
          </div>

          <div>
            <h2>ECOBYTE</h2>
            <span>SMART WASTE SYSTEM</span>
          </div>

          <button
            className="mobile-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Cerrar menú"
          >
            <X size={20} />
          </button>
        </div>

        <div className="menu-caption">MENÚ PRINCIPAL</div>

        <nav className="navigation">
          {navigation.map(({ label, icon: Icon }) => (
            <button
              key={label}
              className={`nav-item ${
                activePage === label ? 'nav-active' : ''
              }`}
              onClick={() => {
                setActivePage(label)
                setSidebarOpen(false)
              }}
            >
              <Icon size={19} />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <button
            className={`nav-item ${
              activePage === 'Configuración' ? 'nav-active' : ''
            }`}
            onClick={() => setActivePage('Configuración')}
          >
            <Settings size={19} />
            <span>Configuración</span>
          </button>

          <div className="sidebar-version">
            <span className="version-dot" />
            ECOBYTE · Versión 0.1.0
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="menu-toggle"
              onClick={() => setSidebarOpen(true)}
              aria-label="Abrir menú"
            >
              <Menu size={22} />
            </button>

            <div className="breadcrumb">
              ECOBYTE <span>/</span> {activePage}
            </div>
          </div>

          <div className="topbar-actions">
            <label className="search-box">
              <Search size={17} />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Buscar..."
                aria-label="Buscar"
              />
            </label>

            <button
              className="notification-button"
              aria-label="Notificaciones"
              onClick={() => setActivePage('Alertas')}
            >
              <Bell size={19} />
              <span />
            </button>

            <div className="profile">
              <div className="avatar">{initials}</div>

              <div className="profile-info">
                <strong>{user.full_name}</strong>
                <span>{user.role}</span>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                title="Cerrar sesión"
                aria-label="Cerrar sesión"
                style={{
                  border: 'none',
                  background: 'transparent',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  padding: '6px',
                }}
              >
                <LogOut size={18} />
              </button>
            </div>
          </div>
        </header>

        <div className="page-content">
          <section className="page-heading">
            <div>
              <p className="eyebrow">PANEL DE CONTROL</p>
              <h1>{activePage}</h1>
              <p className="page-description">
                {pageDescription[activePage] ??
                  'Administración del sistema ECOBYTE.'}
              </p>
            </div>
          </section>

          {activePage === 'Dashboard' ? (
            <Dashboard onNavigate={setActivePage} />
          ) : activePage === 'Contenedores' ? (
            <Containers />
          ) : activePage === 'Usuarios' ? (
            <Users />
          ) : activePage === 'Camiones' ? (
            <Trucks />
          ) : activePage === 'Alertas' ? (
            <Alerts />
          ) : activePage === 'Recolecciones' ? (
            <Collections />
          ) : activePage === 'Reportes' ? (
            <Reports />
          ) : (
            <section className="panel module-placeholder">
              <div className="placeholder-icon">
                <ClipboardList size={32} />
              </div>

              <h3>Módulo de {activePage}</h3>

              <p>
                La configuración del sistema se encuentra pendiente de
                implementación.
              </p>

              <span className="coming-soon">EN DESARROLLO</span>
            </section>
          )}

          <footer className="footer">
            <span>
              © 2026 ECOBYTE · Sistema inteligente de gestión de residuos
            </span>
            <span>Desarrollado para ESPOCH</span>
          </footer>
        </div>
      </main>
    </div>
  )
}

export default App
