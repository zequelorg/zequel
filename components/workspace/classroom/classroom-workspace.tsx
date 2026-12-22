'use client'

import {
  ResizablePanelGroup,
  ResizablePanel,
  ResizableHandle,
} from '@/components/ui/resizable'
import { ClassroomSidebar } from './classroom-sidebar'
import { ClassroomBoardPanel } from './classroom-board-panel'
import { ClassroomChatPanel } from './classroom-chat-panel'
import type { Profile } from '@/types'

interface ClassroomWorkspaceProps {
  onUploadClick: () => void
  userEmail?: string
  profile?: Profile | null
}

// Desktop Classroom layout: a left sidebar of lesson resources plus a main
// workspace split vertically into the teaching whiteboard (top) and the
// lecturer <-> student conversation (bottom).
export function ClassroomWorkspace({
  onUploadClick,
  userEmail,
  profile,
}: ClassroomWorkspaceProps) {
  return (
    <div className="h-svh w-full bg-background">
      <ResizablePanelGroup direction="horizontal" className="h-full">
        {/* Left — lesson resources */}
        <ResizablePanel defaultSize={22} minSize={16} maxSize={32}>
          <ClassroomSidebar onUploadClick={onUploadClick} userEmail={userEmail} profile={profile} />
        </ResizablePanel>

        <ResizableHandle />

        {/* Center — the teaching whiteboard occupies the majority of the screen */}
        <ResizablePanel defaultSize={54} minSize={38}>
          <div className="h-full min-h-0 overflow-hidden">
            <ClassroomBoardPanel />
          </div>
        </ResizablePanel>

        <ResizableHandle />

        {/* Right — the interaction panel (conversation, timeline, session) */}
        <ResizablePanel defaultSize={24} minSize={18} maxSize={34}>
          <ClassroomChatPanel />
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  )
}
