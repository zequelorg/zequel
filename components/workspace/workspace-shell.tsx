'use client'

import { useIsMobile } from '@/hooks/use-mobile'
import { ClassroomWorkspace } from './classroom/classroom-workspace'
import { ClassroomSidebar } from './classroom/classroom-sidebar'
import { ClassroomBoardPanel } from './classroom/classroom-board-panel'
import { ClassroomChatPanel } from './classroom/classroom-chat-panel'
import { useClassroomDirector } from '@/lib/classroom/director'
import { useWorkspaceStore } from '@/lib/store'
import { ThemeToggle } from '@/components/ui/theme-toggle'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'
import type { Profile } from '@/types'
import { FileText, Presentation, GraduationCap } from 'lucide-react'
import Link from 'next/link'

interface WorkspaceShellProps {
  onUploadClick: () => void
  userEmail?: string
  profile?: Profile | null
}

export function WorkspaceShell({
  onUploadClick,
  userEmail,
  profile,
}: WorkspaceShellProps) {
  const isMobile = useIsMobile()

  // The Classroom Director orchestrates the autonomous lecture (voice +
  // whiteboard + interruptions). It is mounted here, above the desktop/mobile
  // split, so it runs on both layouts and is cleaned up on exit.
  useClassroomDirector()

  if (isMobile) {
    return (
      <MobileWorkspace
        onUploadClick={onUploadClick}
        userEmail={userEmail}
        profile={profile}
      />
    )
  }

  return (
    <ClassroomWorkspace
      onUploadClick={onUploadClick}
      userEmail={userEmail}
      profile={profile}
    />
  )
}

function getDisplayName(profile?: Profile | null, userEmail?: string) {
  if (profile?.full_name) return profile.full_name
  if (profile?.display_name) return profile.display_name
  if (profile?.username) return `@${profile.username}`
  return userEmail || 'Account'
}

function getInitials(profile?: Profile | null, userEmail?: string) {
  const name =
    profile?.full_name || profile?.display_name || userEmail || 'U'
  return name
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

function MobileWorkspace({
  onUploadClick,
  userEmail,
  profile,
}: WorkspaceShellProps) {
  const { activeMobileTab, setActiveMobileTab } = useWorkspaceStore()

  return (
    <div className="flex h-svh w-full flex-col bg-background">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-2 px-3 py-2.5">
        <span className="shrink-0 font-mono text-xs font-semibold text-foreground">
          Zequel
        </span>
        <div className="flex min-w-0 items-center gap-1.5">
          <ThemeToggle />
          <Link href="/settings" className="shrink-0">
            <Avatar className="h-7 w-7">
              {profile?.avatar_url ? (
                <AvatarImage
                  src={profile.avatar_url}
                  alt={getDisplayName(profile, userEmail)}
                />
              ) : null}
              <AvatarFallback className="bg-secondary font-mono text-[9px] text-foreground">
                {getInitials(profile, userEmail)}
              </AvatarFallback>
            </Avatar>
          </Link>
        </div>
      </div>
      <Separator />

      {/* Content Area */}
      <div className="relative min-h-0 flex-1 overflow-hidden">
        <div className="absolute inset-0 overflow-hidden">
          {activeMobileTab === 'library' && (
            <ClassroomSidebar
              onUploadClick={onUploadClick}
              userEmail={userEmail}
              profile={profile}
              hideHeader
            />
          )}
          {activeMobileTab === 'board' && <ClassroomBoardPanel />}
          {activeMobileTab === 'class' && <ClassroomChatPanel />}
        </div>
      </div>

      {/* Bottom Tab Navigation */}
      <Separator />
      <nav className="flex items-center bg-background" role="tablist">
        <MobileTab
          icon={<FileText className="h-4 w-4" />}
          label="Library"
          isActive={activeMobileTab === 'library'}
          onClick={() => setActiveMobileTab('library')}
        />
        <MobileTab
          icon={<Presentation className="h-4 w-4" />}
          label="Board"
          isActive={activeMobileTab === 'board'}
          onClick={() => setActiveMobileTab('board')}
        />
        <MobileTab
          icon={<GraduationCap className="h-4 w-4" />}
          label="Class"
          isActive={activeMobileTab === 'class'}
          onClick={() => setActiveMobileTab('class')}
        />
      </nav>
    </div>
  )
}

function MobileTab({
  icon,
  label,
  isActive,
  onClick,
}: {
  icon: React.ReactNode
  label: string
  isActive: boolean
  onClick: () => void
}) {
  return (
    <button
      role="tab"
      aria-selected={isActive}
      onClick={onClick}
      className={cn(
        'flex flex-1 flex-col items-center gap-0.5 py-2.5 transition-colors',
        isActive ? 'text-foreground' : 'text-muted-foreground'
      )}
    >
      {icon}
      <span className="font-mono text-[9px] uppercase tracking-wider">
        {label}
      </span>
    </button>
  )
}
