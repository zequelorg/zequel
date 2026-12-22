'use client'

import { useEffect, useState } from 'react'
import { WorkspaceShell } from '@/components/workspace/workspace-shell'
import { UploadDialog } from '@/components/workspace/upload-dialog'
import { Toaster } from '@/components/ui/toaster'
import { useWorkspaceStore } from '@/lib/store'
import type { Document, Profile } from '@/types'

interface WorkspaceClientProps {
  userId: string
  userEmail: string
  initialDocuments: Document[]
  profile: Profile | null
}

export function WorkspaceClient({
  userId,
  userEmail,
  initialDocuments,
  profile,
}: WorkspaceClientProps) {
  const { setDocuments } = useWorkspaceStore()
  const [uploadOpen, setUploadOpen] = useState(false)

  useEffect(() => {
    setDocuments(initialDocuments)
  }, [initialDocuments, setDocuments])

  return (
    <>
      <WorkspaceShell
        onUploadClick={() => setUploadOpen(true)}
        userEmail={userEmail}
        profile={profile}
      />
      <UploadDialog
        open={uploadOpen}
        onOpenChange={setUploadOpen}
        userId={userId}
      />
      <Toaster />
    </>
  )
}
