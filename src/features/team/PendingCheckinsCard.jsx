import Avatar from '@/components/Avatar'
import Card from '@/components/Card'
import Eyebrow from '@/components/Eyebrow'

export default function PendingCheckinsCard({ missing, total }) {
  return (
    <Card as="section" aria-labelledby="pending-checkins" className="p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 id="pending-checkins" className="text-[13px] font-semibold">
          Aún sin check-in
        </h2>
        <Eyebrow className="normal-case tracking-normal">
          {missing.length} de {total}
        </Eyebrow>
      </div>
      {missing.length ? (
        <ul className="flex flex-wrap gap-x-4 gap-y-2">
          {missing.map((member) => (
            <li key={member.id} className="flex items-center gap-2 text-[13px]">
              <Avatar name={member.full_name} size="sm" />
              {member.full_name.split(' ')[0]}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-[13px] text-muted">Todo el equipo ya hizo su check-in.</p>
      )}
    </Card>
  )
}
