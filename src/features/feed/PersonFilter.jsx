import Pill from '@/components/Pill'

export default function PersonFilter({ members, value, onChange }) {
  return (
    <div role="group" aria-label="Filtrar por persona" className="flex flex-wrap gap-2">
      <Pill active={value === ''} onClick={() => onChange('')}>
        Todos
      </Pill>
      {members.map((member) => (
        <Pill
          key={member.id}
          active={value === member.id}
          title={member.full_name}
          onClick={() => onChange(member.id)}
        >
          {member.full_name.split(' ')[0]}
        </Pill>
      ))}
    </div>
  )
}
