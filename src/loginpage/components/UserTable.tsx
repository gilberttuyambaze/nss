import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { deleteAccessProfileRecord, updateAccessProfileRecord } from '@/services/firestoreService'
import { rolePermissions } from '../lib/rbac'
import { Role, SystemUser } from '../types'
import { ShieldCheck, UserCog, Sparkles, CheckCircle2 } from 'lucide-react'

const editableRoles: Role[] = [
  'Headmaster',
  'AdmissionsOfficer',
  'DOS',
  'DOD',
  'Bursar',
  'HOD',
  'Teacher',
  'Student',
  'StudentLeader',
  'Animator',
  'Animatress',
  'Parent',
  'ParentLeader',
  'ContentManager',
  'Applicant',
  'Guest',
]

type FormState = {
  fullName: string
  department: string
  status: SystemUser['status']
  role: Role
}

const buildFormState = (user: SystemUser): FormState => ({
  fullName: user.fullName,
  department: user.department,
  status: user.status,
  role: user.role,
})

export function UserTable({
  users,
  viewerRole,
  viewerUid,
  viewerEmail,
  onUsersChanged,
}: {
  users: SystemUser[]
  viewerRole: Role
  viewerUid?: string
  viewerEmail?: string | null
  onUsersChanged: () => Promise<void>
}) {
  const [query, setQuery] = useState('')
  const [selectedUserId, setSelectedUserId] = useState<string | null>(users[0]?.id ?? null)
  const [formState, setFormState] = useState<FormState | null>(users[0] ? buildFormState(users[0]) : null)
  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const normalizedViewerEmail = viewerEmail?.toLowerCase() ?? ''
  const visibleUsers = useMemo(() => {
    const search = query.trim().toLowerCase()
    if (!search) return users

    return users.filter((user) =>
      [user.fullName, user.email, user.role, user.department, user.status].some((value) =>
        value.toLowerCase().includes(search)
      )
    )
  }, [query, users])

  const selectedUser =
    visibleUsers.find((user) => user.id === selectedUserId) ??
    users.find((user) => user.id === selectedUserId) ??
    visibleUsers[0] ??
    users[0] ??
    null

  const isSelectedSelf =
    !!selectedUser &&
    (selectedUser.id === viewerUid || selectedUser.email.toLowerCase() === normalizedViewerEmail)

  const canManageUsers = ['SuperAdmin', 'Headmaster', 'DOS', 'HOD', 'AdmissionsOfficer'].includes(viewerRole)
  const canEditSelected = !!selectedUser && canManageUsers && !selectedUser.isProtected && !isSelectedSelf
  const canDeleteSelected = canEditSelected
  const canChangeRole = !!selectedUser && viewerRole === 'SuperAdmin' && !selectedUser.isProtected && !isSelectedSelf

  useEffect(() => {
    if (!selectedUser) {
      setFormState(null)
      return
    }

    setSelectedUserId(selectedUser.id)
    setFormState(buildFormState(selectedUser))
  }, [selectedUser])

  const handleSave = async () => {
    if (!selectedUser || !formState || !canEditSelected) {
      return
    }

    setSaving(true)
    setMessage('')
    try {
      await updateAccessProfileRecord(selectedUser.id, {
        fullName: formState.fullName.trim(),
        displayName: formState.fullName.trim(),
        department: formState.department.trim(),
        status: formState.status,
        ...(canChangeRole
          ? {
              role: formState.role,
              permissions: rolePermissions[formState.role],
            }
          : {}),
        updated_at: new Date().toISOString(),
      } as Partial<SystemUser> & { updated_at: string })
      setMessage('User access profile updated successfully.')
      await onUsersChanged()
    } catch (error) {
      console.error('Failed to update access profile:', error)
      const code = typeof error === 'object' && error && 'code' in error ? String(error.code) : ''
      setMessage(code === 'permission-denied'
        ? 'Firestore denied this change. Deploy the current rules, then sign out and sign in again with the SuperAdmin account.'
        : 'Could not update this user right now.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!selectedUser || !canDeleteSelected) {
      return
    }

    const confirmed = window.confirm(
      `Delete the access profile for ${selectedUser.fullName}? The Firebase sign-in account will remain, but system access will be removed.`
    )

    if (!confirmed) {
      return
    }

    setDeleting(true)
    setMessage('')
    try {
      await deleteAccessProfileRecord(selectedUser.id)
      setMessage('User access profile deleted.')
      setSelectedUserId(null)
      setFormState(null)
      await onUsersChanged()
    } catch (error) {
      console.error('Failed to delete access profile:', error)
      const code = typeof error === 'object' && error && 'code' in error ? String(error.code) : ''
      setMessage(code === 'permission-denied'
        ? 'Firestore denied deletion. Deploy the current rules, then sign out and sign in again with the SuperAdmin account.'
        : 'Could not delete this user right now.')
    } finally {
      setDeleting(false)
    }
  }

  const profileHint = isSelectedSelf
    ? 'Use My Profile for your personal account changes.'
    : selectedUser?.isProtected
      ? 'This protected root account can only be managed through My Profile.'
      : canManageUsers
        ? 'Authorized leadership managers can update or adjust non-protected user access.'
        : 'Read-only directory view. Only school leadership administrators may modify role assignments.'

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-base font-bold text-slate-900">System User Directory</h3>
          <p className="text-xs text-slate-500">Search and audit all registered staff, learners, and role profiles.</p>
        </div>
        <div className="w-full sm:max-w-sm">
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by name, role, department..."
            className="rounded-xl border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus-visible:ring-blue-600 text-xs"
          />
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(320px,0.9fr)]">
        <div className="overflow-hidden rounded-2xl md:rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="max-h-[38rem] overflow-auto">
            <Table>
              <TableHeader className="sticky top-0 z-10 bg-slate-50/95 backdrop-blur border-b border-slate-200">
                <TableRow className="border-slate-200 hover:bg-transparent">
                  <TableHead className="text-xs font-bold uppercase tracking-wider text-slate-600">User Identity</TableHead>
                  <TableHead className="text-xs font-bold uppercase tracking-wider text-slate-600">RBAC Role</TableHead>
                  <TableHead className="text-xs font-bold uppercase tracking-wider text-slate-600">Department</TableHead>
                  <TableHead className="text-xs font-bold uppercase tracking-wider text-slate-600">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visibleUsers.map((user) => {
                  const isActive = user.id === selectedUserId
                  const masked =
                    viewerRole !== 'SuperAdmin' &&
                    user.isGhost &&
                    user.id !== viewerUid &&
                    user.email.toLowerCase() !== normalizedViewerEmail

                  return (
                    <TableRow
                      key={user.id}
                      className={`cursor-pointer border-slate-100 transition-colors ${
                        isActive ? 'bg-blue-50/80 text-slate-900 font-medium' : 'hover:bg-slate-50/70'
                      }`}
                      onClick={() => setSelectedUserId(user.id)}
                    >
                      <TableCell>
                        <div className="space-y-0.5">
                          <p className="text-xs font-bold text-slate-900">{masked ? 'System Ghost' : user.fullName}</p>
                          <p className="text-[11px] text-slate-500 font-mono">
                            {masked ? 'Protected identity' : user.email}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className="bg-blue-50 text-blue-700 border border-blue-200 text-[11px]">
                          {user.role}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs text-slate-600">{user.department}</TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1.5">
                          <Badge
                            className={`text-[10px] ${
                              user.status === 'active'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : user.status === 'invited'
                                  ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                  : 'bg-rose-50 text-rose-700 border border-rose-200'
                            }`}
                          >
                            {user.status}
                          </Badge>
                          {user.isProtected ? (
                            <Badge className="bg-purple-50 text-purple-700 border border-purple-200 text-[10px]">
                              Protected
                            </Badge>
                          ) : null}
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
        </div>

        {/* Selected User Detail Card */}
        <div className="self-start rounded-2xl md:rounded-3xl border border-slate-200 bg-white p-5 shadow-sm xl:sticky xl:top-20 xl:max-h-[38rem] xl:overflow-auto">
          {selectedUser && formState ? (
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-blue-700">Account Dossier</p>
                  <h3 className="mt-1 text-lg font-bold text-slate-900">{selectedUser.fullName}</h3>
                  <p className="text-xs text-slate-500 font-mono">{selectedUser.email}</p>
                </div>
                <Badge className="bg-nss-navy text-white text-xs">{selectedUser.role}</Badge>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Permissions</p>
                  <p className="mt-1 text-base font-bold text-slate-900">{selectedUser.permissions.length} active</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Department</p>
                  <p className="mt-1 text-base font-bold text-slate-900 truncate">{selectedUser.department}</p>
                </div>
              </div>

              <div className="space-y-3.5 rounded-xl border border-slate-200 bg-slate-50/50 p-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-slate-700" htmlFor="user-full-name">
                    Full Name
                  </Label>
                  <Input
                    id="user-full-name"
                    value={formState.fullName}
                    disabled={!canEditSelected}
                    onChange={(event) =>
                      setFormState((current) => (current ? { ...current, fullName: event.target.value } : current))
                    }
                    className="rounded-xl border-slate-300 bg-white text-xs text-slate-900"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-slate-700" htmlFor="user-department">
                    Department
                  </Label>
                  <Input
                    id="user-department"
                    value={formState.department}
                    disabled={!canEditSelected}
                    onChange={(event) =>
                      setFormState((current) => (current ? { ...current, department: event.target.value } : current))
                    }
                    className="rounded-xl border-slate-300 bg-white text-xs text-slate-900"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-slate-700">Account Status</Label>
                  <Select
                    value={formState.status}
                    disabled={!canEditSelected}
                    onValueChange={(value: SystemUser['status']) =>
                      setFormState((current) => (current ? { ...current, status: value } : current))
                    }
                  >
                    <SelectTrigger className="rounded-xl border-slate-300 bg-white text-xs text-slate-900">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent className="border-slate-200 bg-white text-slate-900 shadow-lg">
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="invited">Invited</SelectItem>
                      <SelectItem value="suspended">Suspended</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-slate-700">RBAC Role</Label>
                  <Select
                    value={formState.role}
                    disabled={!canChangeRole}
                    onValueChange={(value: Role) =>
                      setFormState((current) => (current ? { ...current, role: value } : current))
                    }
                  >
                    <SelectTrigger className="rounded-xl border-slate-300 bg-white text-xs text-slate-900">
                      <SelectValue placeholder="Select role" />
                    </SelectTrigger>
                    <SelectContent className="border-slate-200 bg-white text-slate-900 shadow-lg">
                      {editableRoles.map((role) => (
                        <SelectItem key={role} value={role}>
                          {role}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-[11px] text-slate-500">
                    Role elevations require SuperAdmin authorization.
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3.5 text-xs text-blue-800">
                <p>{profileHint}</p>
              </div>

              <div className="flex flex-wrap gap-2.5 pt-1">
                <Button
                  onClick={handleSave}
                  disabled={!canEditSelected || saving}
                  className="rounded-xl bg-nss-navy hover:bg-nss-blue text-white font-semibold text-xs shadow-xs"
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </Button>
                <Button
                  variant="outline"
                  onClick={handleDelete}
                  disabled={!canDeleteSelected || deleting}
                  className="rounded-xl border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs"
                >
                  {deleting ? 'Deleting...' : 'Delete Access'}
                </Button>
                {isSelectedSelf ? (
                  <Button
                    asChild
                    variant="outline"
                    className="rounded-xl border-slate-200 bg-white text-slate-700 hover:bg-slate-50 text-xs"
                  >
                    <Link to="/system/profile">My Profile</Link>
                  </Button>
                ) : null}
              </div>

              {message ? (
                <p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 p-2.5 rounded-lg border border-emerald-200">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  {message}
                </p>
              ) : null}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-200 p-8 text-center text-xs text-slate-500">
              Select a user from the directory table to inspect or update their privileges.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
