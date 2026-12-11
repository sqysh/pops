import { AlertTriangle, CheckCircle2 } from 'lucide-react'
import { CUEBOX_ORG_ID } from '@/app/lib/constants/cueBox.constants'
import type { buildRows } from './rows'

type Board = ReturnType<typeof buildRows>

/** The one line to read first: everything is fine, or which concerts need a look. */
export function BoardHeadline({
  problems,
  publicConcerts,
  draftConcerts
}: Pick<Board, 'problems' | 'publicConcerts' | 'draftConcerts'>) {
  return (
    <div
      className={`flex items-start gap-2.5 px-4 py-3 border-b ${
        problems.length > 0 ? 'bg-red-50 border-red-100' : 'bg-emerald-50 border-emerald-100'
      }`}
    >
      {problems.length > 0 ? (
        <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
      ) : (
        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
      )}
      <div className="min-w-0">
        {problems.length === 0 ? (
          <p className="font-medium text-emerald-900">
            Everything looks right. {publicConcerts} concert{publicConcerts === 1 ? '' : 's'} on the website
            {draftConcerts > 0 && `, ${draftConcerts} still hidden while you build ${draftConcerts === 1 ? 'it' : 'them'}`}.
          </p>
        ) : (
          <>
            <p className="font-medium text-red-900">
              {problems.length} {problems.length === 1 ? 'concert needs' : 'concerts need'} a look
            </p>
            <ul role="list" className="mt-1 flex flex-col gap-0.5 text-red-800">
              {problems.map(({ name, id, text }) => (
                <li key={`${id}-${text}`}>
                  <a
                    href={`https://app.getcuebox.com/a/${CUEBOX_ORG_ID}/shows/${id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium underline underline-offset-2 hover:text-red-900"
                  >
                    {name}
                  </a>
                  <span> — {text}</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  )
}
