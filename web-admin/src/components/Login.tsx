import './Login.css'
import { useState, type FormEvent } from 'react'
import { LockKeyhole, Recycle, User, Eye, EyeOff, Loader2 } from 'lucide-react'

interface LoginProps {
  onLogin: (username: string, password: string) => Promise<void>
}

function Login({ onLogin }: LoginProps) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')

    if (!username.trim() || !password) {
      setError('Ingresa tu usuario y contraseña.')
      return
    }

    setLoading(true)

    try {
      await onLogin(username.trim(), password)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No fue posible iniciar sesión.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="login-page">
      <section className="login-card">
        <div className="login-brand-icon">
          <Recycle size={34} />
        </div>

        <div className="login-heading">
          <h1>ECOBYTE</h1>
          <span>SMART WASTE SYSTEM</span>
          <p>Plataforma de administración</p>
        </div>

        <div className="login-divider" />

        <div className="login-welcome">
          <h2>Bienvenido</h2>
          <p>Ingresa tus credenciales para acceder al sistema.</p>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          <label htmlFor="login-username">Usuario</label>
          <div className="login-input-wrapper">
            <User size={18} />
            <input
              id="login-username"
              type="text"
              placeholder="Nombre de usuario"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              autoComplete="username"
              disabled={loading}
              required
            />
          </div>

          <label htmlFor="login-password">Contraseña</label>
          <div className="login-input-wrapper">
            <LockKeyhole size={18} />
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Ingresa tu contraseña"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              disabled={loading}
              required
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              disabled={loading}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          {error && (
            <div className="login-error" role="alert">
              {error}
            </div>
          )}

          <button className="login-submit" type="submit" disabled={loading}>
            {loading ? (
              <>
                <Loader2 size={18} className="login-spinner" />
                Verificando acceso...
              </>
            ) : (
              'Iniciar sesión'
            )}
          </button>
        </form>

        <div className="login-security">
          <LockKeyhole size={14} />
          <span>Acceso protegido mediante autenticación</span>
        </div>
      </section>

      <footer className="login-footer">
        © 2026 ECOBYTE · Desarrollado para ESPOCH
      </footer>
    </main>
  )
}

export default Login
