import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import Card from '@/components/Card'
import EmptyState from '@/components/EmptyState'
import ErrorState from '@/components/ErrorState'
import PageHeader from '@/components/PageHeader'
import { SkeletonList } from '@/components/Skeleton'
import { useAsync } from '@/hooks/useAsync'
import { useProfile } from '@/hooks/useProfile'
import ChatComposer from '@/features/chat/ChatComposer'
import MessageList from '@/features/chat/MessageList'
import { useChat } from '@/features/chat/useChat'
import { listMembers } from '@/features/team/teamService'

export default function ChatPage() {
  const { teamId, userId } = useProfile()
  const location = useLocation()
  const navigate = useNavigate()
  const chat = useChat({ teamId, userId })
  const members = useAsync(() => listMembers(teamId), [teamId])
  const [initial] = useState(() => location.state)

  useEffect(() => {
    if (initial?.prefill) navigate('/chat', { replace: true, state: null })
  }, [initial, navigate])

  return (
    <>
      <PageHeader
        title="Chat del equipo"
        subtitle="Coordina con tu equipo. Menciona a alguien con @ para avisarle."
      />
      <Card className="flex h-[calc(100dvh-15rem)] min-h-96 flex-col overflow-hidden p-0! md:h-[calc(100dvh-12rem)]">
        {chat.error && (
          <div className="p-4">
            <ErrorState error={chat.error} onRetry={chat.reload} />
          </div>
        )}
        {chat.loading && (
          <div className="flex-1 p-4">
            <SkeletonList count={4} className="h-14" />
          </div>
        )}
        {!chat.loading && !chat.error && chat.messages.length === 0 && (
          <div className="flex-1 p-4">
            <EmptyState title="Aún no hay mensajes">
              Escribe el primero. Usa @ para mencionar a alguien del equipo.
            </EmptyState>
          </div>
        )}
        {!chat.loading && !chat.error && chat.messages.length > 0 && (
          <MessageList messages={chat.messages} members={members.data ?? []} userId={userId} />
        )}
        {!chat.loading && !chat.error && (
          <ChatComposer
            userId={userId}
            members={members.data ?? []}
            initial={initial}
            onSend={chat.send}
          />
        )}
      </Card>
    </>
  )
}
