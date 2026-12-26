import { useEffect, useRef, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { companyDetails } from '@/app/company'
import {
  ShieldCheck,
  CircleHelp,
  ChevronDown,
  ArrowBigUp,
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Moon,
  Sun,
  UserRound,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Brand } from '@/components/ui/brand'
import { useTheme } from '@/theme/use-theme'
import { api } from '@/api/client'
import { trustedOrigin } from './api/trusted-origin'
import { connect, useSession } from './hooks/use-session'
import { JewelleryPanel } from './components/JewelleryPanel'
import { help } from './content/login'
import './login.css'

export function LoginPage() {
  const cache = useQueryClient()
  const { dark, update } = useTheme()
  const notice = useSession((s) => s.notice)
  const [error, setError] = useState('')
  const [visible, reveal] = useState(false)
  const [pending, busy] = useState(false)
  const [capsLock, showCapsLock] = useState(false)
  const controller = useRef<AbortController | null>(null)
  useEffect(() => () => controller.current?.abort(), [])
  return (
    <main className="signin">
      <JewelleryPanel />
      <header className="signin-top">
        <Brand />
        <Button
          variant="outline"
          size="icon"
          className="signin-mode"
          aria-label={dark ? 'Use light theme' : 'Use dark theme'}
          onClick={() => update({ mode: dark ? 'light' : 'dark' })}
        >
          {dark ? <Sun size={17} /> : <Moon size={17} />}
        </Button>
      </header>
      <section className="signin-main">
        <form
          onSubmit={async (e) => {
            e.preventDefault()
            if (pending) return
            const origin = new URL(api.defaults.baseURL || '/api', window.location.href)
            if (!trustedOrigin(origin)) {
              setError('Use HTTPS or a local development server to sign in.')
              return
            }
            const form = new FormData(e.currentTarget)
            const abort = new AbortController()
            controller.current = abort
            busy(true)
            setError('')
            reveal(false)
            try {
              await connect(
                String(form.get('username')),
                String(form.get('password')),
                cache,
                abort.signal,
              )
            } catch (err) {
              if (!abort.signal.aborted)
                setError(err instanceof Error ? err.message : 'Sign-in failed.')
            } finally {
              busy(false)
            }
          }}
        >
          <div className="signin-heading">
            <span>Staff portal</span>
            <h1>Welcome back</h1>
            <p>Sign in with your branch account.</p>
          </div>
          <label>
            Username
            <span>
              <UserRound size={16} />
              <Input
                required
                name="username"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                maxLength={40}
                pattern="[a-zA-Z0-9][a-zA-Z0-9._\-]{1,39}"
                placeholder="Your username"
              />
            </span>
          </label>
          <div className="signin-password">
            <label htmlFor="portal-password">Password</label>
            <span>
              <LockKeyhole size={16} />
              <Input
                id="portal-password"
                onKeyUp={(e) => showCapsLock(e.getModifierState('CapsLock'))}
                onKeyDown={(e) => showCapsLock(e.getModifierState('CapsLock'))}
                onBlur={() => showCapsLock(false)}
                aria-label="Password"
                required
                name="password"
                type={visible ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Your password"
              />
              <button
                type="button"
                aria-label={visible ? 'Hide password' : 'Show password'}
                aria-pressed={visible}
                onClick={() => reveal(!visible)}
              >
                {visible ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </span>
            {capsLock && (
              <small role="status">
                <ArrowBigUp size={15} /> Caps Lock is on
              </small>
            )}
          </div>
          {(error || notice) && (
            <p
              className="signin-error"
              role="alert"
            >
              {error || notice}
            </p>
          )}
          <Button
            type="submit"
            loading={pending}
          >
            {pending ? (
              'Signing in...'
            ) : (
              <>
                Sign in <ArrowRight size={17} />
              </>
            )}
          </Button>
          <details>
            <summary>
              <CircleHelp size={15} />
              Need help signing in?
              <ChevronDown size={15} />
            </summary>
            <p>{help}</p>
          </details>
        </form>
      </section>
      <footer className="signin-footer">
        <span>
          {'\u00a9'} {new Date().getFullYear()} {companyDetails.name}
        </span>
        <span>
          <ShieldCheck size={15} /> Authorized staff only
        </span>
      </footer>
    </main>
  )
}
