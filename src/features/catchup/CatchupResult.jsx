import Avatar from '@/components/Avatar'
import Chip from '@/components/Chip'
import Eyebrow from '@/components/Eyebrow'
import Feedback from '@/features/catchup/Feedback'
import Panel, { Nothing } from '@/features/catchup/Panel'

function count(list, singular, plural) {
  return `${list.length} ${list.length === 1 ? singular : plural}`
}

function Highlights({ items }) {
  return (
    <Panel
      title="Lo más importante"
      className="lg:col-span-2"
      aside={
        <Eyebrow className="normal-case tracking-normal">
          {count(items, 'punto', 'puntos')}
        </Eyebrow>
      }
    >
      {items.length ? (
        <ul className="space-y-2.5">
          {items.map((item, index) => (
            <li key={index} className="flex gap-2.5 text-[13px] leading-snug">
              <span
                aria-hidden="true"
                className="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent"
              />
              {item}
            </li>
          ))}
        </ul>
      ) : (
        <Nothing />
      )}
    </Panel>
  )
}

function Mentions({ items }) {
  return (
    <Panel
      title="Te mencionaron"
      aside={items.length > 0 && <Chip tone="red">{items.length}</Chip>}
    >
      {items.length ? (
        <ul className="space-y-2">
          {items.map((item, index) => (
            <li
              key={index}
              className="rounded-control bg-sunken p-3 text-[13px] leading-snug"
            >
              {item}
            </li>
          ))}
        </ul>
      ) : (
        <Nothing />
      )}
    </Panel>
  )
}

function Decisions({ items }) {
  return (
    <Panel
      title="Decisiones tomadas"
      aside={<Eyebrow className="normal-case tracking-normal">{items.length}</Eyebrow>}
    >
      {items.length ? (
        <ul className="space-y-3">
          {items.map((item, index) => (
            <li key={index} className="text-[13px] font-medium leading-snug">
              {item}
            </li>
          ))}
        </ul>
      ) : (
        <Nothing />
      )}
    </Panel>
  )
}

function Blockers({ items }) {
  return (
    <Panel
      title="Bloqueos abiertos"
      aside={
        items.length > 0 && <Chip tone="amber">{count(items, 'activo', 'activos')}</Chip>
      }
    >
      {items.length ? (
        <ul className="space-y-3">
          {items.map((blocker, index) => (
            <li key={index} className="flex items-start gap-2.5">
              <Avatar name={blocker.who} size="sm" />
              <p className="text-[13px] leading-snug">
                <span className="sr-only">{blocker.who}: </span>
                {blocker.what}
                <span className="block text-[11px] text-warn" aria-hidden="true">
                  {blocker.who}
                </span>
              </p>
            </li>
          ))}
        </ul>
      ) : (
        <Nothing />
      )}
    </Panel>
  )
}

function FirstActions({ items }) {
  return (
    <Panel title="Por dónde empezar" tone="soft">
      {items.length ? (
        <ol className="space-y-3">
          {items.map((item, index) => (
            <li key={index} className="flex items-start gap-2.5 text-[13px] leading-snug">
              <span
                aria-hidden="true"
                className="flex size-5 shrink-0 items-center justify-center rounded-full bg-accent-strong text-[11px] font-semibold text-white"
              >
                {index + 1}
              </span>
              {item}
            </li>
          ))}
        </ol>
      ) : (
        <Nothing />
      )}
    </Panel>
  )
}

export default function CatchupResult({ data, onRefresh, refreshing }) {
  const { result, cached } = data
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-card border border-info-line bg-info-soft px-4 py-2.5 text-xs text-info">
        <span className="font-semibold">Generado por IA</span>
        <span>Resumen creado solo con la información registrada en Pulse.</span>
        <span className="font-mono text-[11px] sm:ml-auto">
          {cached ? 'en caché' : 'generado ahora'}
        </span>
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Highlights items={result.highlights ?? []} />
        <Mentions items={result.mentions_you ?? []} />
        <Decisions items={result.decisions ?? []} />
        <Blockers items={result.open_blockers ?? []} />
        <FirstActions items={result.suggested_first_actions ?? []} />
      </div>
      <Feedback onRefresh={onRefresh} refreshing={refreshing} />
    </div>
  )
}
