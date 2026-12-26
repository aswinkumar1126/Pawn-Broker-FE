import { useCallback, useEffect, useState, useRef, useMemo } from 'react'
import { Link } from '@tanstack/react-router'
import { useQueryClient } from '@tanstack/react-query'
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  LogOut,
  RefreshCw,
  Search,
  ShieldAlert,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input, Select } from '@/components/ui/input'
import { useDisplay } from '@/features/settings/pages/appearance/hooks/use-display'
import { useTabId } from '@/features/workspace/hooks/use-navigation'
import { items } from '../pages/item/content/master'
import { periods } from '../pages/period/content/master'
import { ranges } from '../pages/appraisal-range/content/master'
import { disconnect, useSession } from '@/features/auth/pages/login/hooks/use-session'
import type { Session } from '@/features/auth/pages/login/types'
import { companies } from '../pages/company/content/master'
import { branches } from '../pages/branch/content/master'
import { useCompanies } from '../pages/company/hooks/use-companies'
import { CompanyField } from '../pages/branch/components/CompanyField'
import { useList } from '../hooks/use-list'
import type { Master, MasterRow } from '../types'
import { CatalogError } from '../api/catalog'
import { Lookup } from './Lookup'
import { Register } from './Register'
import { Editor, type EntryGuard } from './Editor'
import { MasterWorkspace } from '@/components/form/MasterWorkspace'
import './masters.css'

const noRows: MasterRow[] = []

export function MasterPage({ master }: { master: Master }) {
  const session = useSession((s) => s.session)
  if (!session) return null
  return (
    <main className="lm compact-entry">
      <h1 className="sr-only">{master.title}</h1>
      <p className="sr-only">{master.hint}</p>
      <CatalogPage
        key={session.key}
        session={session}
        master={master}
      />
    </main>
  )
}
function CatalogPage({ master, session }: { master: Master; session: Session }) {
  const setup = master.area === 'setup'
  const cache = useQueryClient()
  const { page, search, setSearch, filters, filter } = useList(master, session)
  const { offset, limit, status, parentId } = filters
  const [preview, inspect] = useState<string>()
  const [entry, setEntry] = useState<{ id: string; revision: number } | null>()
  const guard = useRef<EntryGuard>(null)
  const addButton = useRef<HTMLButtonElement>(null)
  const startEntry = useCallback((id: string) => {
    inspect(undefined)
    const replace = () =>
      setEntry((previous) => ({ id, revision: (previous?.revision ?? 0) + 1 }))
    if (guard.current) guard.current(replace)
    else replace()
  }, [])
  function closeEditor() {
    setEntry(null)
    requestAnimationFrame(() => addButton.current?.focus({ preventScroll: true }))
  }
  const active = useTabId()
  const input = useRef<HTMLInputElement>(null)
  const path = `/masters/${master.resource}` as const
  const privacy = useDisplay().hideAmounts && master.resource === 'ranges'
  const isBranch = master.resource === 'branches'
  const directory = useCompanies(session, isBranch)
  const parent = directory.data?.find((r) => r.id === parentId)
  const denied = page.error instanceof CatalogError && page.error.status === 403
  const readOnly = session.readOnly[master.area ?? 'lending']
  const writable =
    !readOnly &&
    !privacy &&
    !denied &&
    page.isSuccess &&
    (!isBranch || directory.isSuccess)
  const source = page.data?.rows ?? noRows
  const rows = useMemo(() => {
    if (!isBranch) return source
    const names = new Map(
      directory.data?.map((r) => [r.id, r.name + ' (' + r.code + ')']),
    )
    return source.map((row) => ({
      ...row,
      companyName: names.get(String(row.companyId)) ?? row.companyId,
    }))
  }, [directory.data, isBranch, source])
  const filtered = !!(search || parentId || status !== 'all')
  useEffect(() => {
    if (active !== path || preview) return
    function shortcut(event: KeyboardEvent) {
      if (!event.altKey || document.querySelector('[role=dialog],dialog[open]')) return
      if (event.key.toLowerCase() === 'i' && writable) {
        event.preventDefault()
        startEntry('new')
      }
      if (event.key === '/') {
        event.preventDefault()
        input.current?.focus()
      }
    }
    window.addEventListener('keydown', shortcut)
    return () => window.removeEventListener('keydown', shortcut)
  }, [active, path, preview, writable, startEntry])
  const showEntry = entry !== null && (writable || !!entry)
  const shared = {
    master,
    session,
    companies: isBranch ? directory.data : undefined,
    masked: privacy,
  }
  return (
    <>
      <header className="lm-head">
        <nav
          aria-label={setup ? 'Organization setup' : 'Lending setup'}
          className="lm-nav"
        >
          {(setup ? [companies, branches] : [items, periods, ranges]).map(
            ({ resource, icon: Icon, title, hint }) => (
              <Link
                key={resource}
                title={hint}
                to={`/masters/${resource}`}
                data-current={resource === master.resource}
              >
                <Icon size={16} />
                {title}
              </Link>
            ),
          )}
        </nav>
        <div className="lm-line lm-account">
          <span>
            <i />
            {session.user} · {setup ? 'Organization setup' : 'All branches'}
          </span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              if (guard.current) guard.current(() => disconnect(cache))
              else disconnect(cache)
            }}
          >
            <LogOut size={14} />
            Sign out
          </Button>
        </div>
      </header>
      {readOnly && (
        <p className="lm-sub">
          Read only · {setup ? 'Setup' : 'Catalog write'} permission is required to edit
          records.
        </p>
      )}
      <MasterWorkspace
        listTitle={master.singular + ' list'}
        form={
          showEntry && (
            <Editor
              {...shared}
              key={entry?.revision ?? 0}
              id={entry?.id ?? 'new'}
              parent={parent?.active ? parent.id : undefined}
              editing
              guard={guard}
              autoFocus={!!entry?.revision}
              onStart={() => setEntry((current) => current ?? { id: 'new', revision: 0 })}
              close={closeEditor}
            />
          )
        }
        actions={
          writable && (
            <Button
              size="sm"
              ref={addButton}
              title="Alt+I"
              onClick={() => startEntry('new')}
            >
              <Plus size={15} /> Add {master.singular}
            </Button>
          )
        }
        toolbar={
          <>
            <div className="lm-search">
              <Search size={15} />
              <Input
                ref={input}
                type="search"
                title="Search (Alt+/)"
                aria-label="Search masters"
                maxLength={160}
                placeholder={
                  master.resource === 'ranges'
                    ? 'Search items or periods…'
                    : 'Search ' + master.resource + '…'
                }
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            {isBranch && !denied && (
              <CompanyField
                session={session}
                value={parentId}
                filter
                onChange={(v) => filter({ parentId: v })}
              />
            )}
            {master.resource === 'ranges' && !denied && (
              <Lookup
                kind="items"
                filter
                session={session}
                value={parentId}
                onChange={(v) => filter({ parentId: v })}
              />
            )}
            <Select
              aria-label="Record status"
              value={status}
              onChange={(e) => filter({ status: e.target.value })}
            >
              <option value="all">All statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </Select>
            <Button
              size="icon"
              variant="outline"
              className="lm-refresh"
              aria-label="Refresh records"
              disabled={page.isFetching}
              onClick={() => page.refetch()}
            >
              <RefreshCw size={15} />
            </Button>
          </>
        }
      >
        {privacy ? (
          <div className="lm-empty">
            <ShieldAlert />
            Appraisal amounts hidden in privacy mode.
          </div>
        ) : page.isPending ? (
          <div
            role="status"
            className="lm-empty"
          >
            Loading {master.resource}…
          </div>
        ) : page.error ? (
          <div
            className="lm-empty"
            role="alert"
          >
            {page.error.message}
            <Button
              variant="outline"
              size="sm"
              onClick={() => page.refetch()}
            >
              Retry
            </Button>
          </div>
        ) : rows.length ? null : (
          <div className="lm-empty">
            <master.icon size={28} />
            <strong>
              {filtered
                ? 'No matching records'
                : offset
                  ? 'No more records'
                  : 'No ' + master.resource + ' yet'}
            </strong>
            {filtered ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearch('')
                  filter({ q: '', parentId: '', status: 'all' })
                }}
              >
                Clear filters
              </Button>
            ) : (
              !offset &&
              writable && <p>Use Add {master.singular} to create the first record.</p>
            )}
          </div>
        )}
        {!privacy && (
          <div hidden={!rows.length || !!page.error}>
            <p className="sr-only">
              Select a name for details. Grid filters and exports apply to this page.
            </p>
            <Register
              master={master}
              rows={rows}
              open={inspect}
              edit={writable ? startEntry : undefined}
              session={session}
              offset={offset}
              query={search}
              onSearch={setSearch}
            />
          </div>
        )}
        {!privacy && (
          <footer className="lm-line">
            <span>
              {rows.length
                ? offset + 1 + '–' + (offset + rows.length) + ' loaded'
                : 'Page ' + (offset / limit + 1)}
            </span>
            <Select
              aria-label="Rows per request"
              value={limit}
              onChange={(e) => filter({ limit: Number(e.target.value) })}
            >
              {[25, 50, 100, 200].map((n) => (
                <option
                  key={n}
                  value={n}
                >
                  {n} per page
                </option>
              ))}
            </Select>
            <Button
              size="sm"
              variant="outline"
              disabled={!offset || page.isFetching}
              onClick={() => filter({ offset: Math.max(0, offset - limit) })}
            >
              <ChevronLeft size={14} />
              Previous
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={!page.data?.more || page.isFetching}
              onClick={() => filter({ offset: offset + limit })}
            >
              Next
              <ChevronRight size={14} />
            </Button>
          </footer>
        )}
      </MasterWorkspace>
      {preview && (
        <Editor
          {...shared}
          id={preview}
          editing={false}
          onEdit={() => startEntry(preview)}
          close={() => inspect(undefined)}
        />
      )}
    </>
  )
}
