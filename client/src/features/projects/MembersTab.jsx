import React, { useState } from 'react';
import { UserPlus, Trash2, Mail, ShieldCheck, Users, Crown } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { PageHeader } from '../../components/common/PageHeader';
import { EmptyState } from '../../components/common/EmptyState';
import { useToast } from '../../context/ToastContext';
import { api } from '../../services/api';
import { getAccentGradient, getInitials } from '../../utils/format';

const ROLE_BADGES = {
  owner: 'primary',
  admin: 'warning',
  member: 'default',
};

const ROLE_LABELS = {
  owner: 'Owner',
  admin: 'Admin',
  member: 'Member',
};

export const MembersTab = ({ projectId, userRole, project, currentUserId, onProjectUpdated }) => {
  const { success, error: toastError } = useToast();

  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('member');
  const [inviteLoading, setInviteLoading] = useState(false);
  const [removeLoading, setRemoveLoading] = useState(null);
  const [pendingRemoval, setPendingRemoval] = useState(null);

  const canManageMembers = userRole === 'owner' || userRole === 'admin';
  const members = project?.members || [];

  const closeInviteModal = () => {
    if (inviteLoading) return;
    setIsInviteModalOpen(false);
    setInviteEmail('');
    setInviteRole('member');
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;

    try {
      setInviteLoading(true);
      await api.post(`/projects/${projectId}/members`, {
        email: inviteEmail.trim().toLowerCase(),
        role: inviteRole,
      });

      success(`Added ${inviteEmail.trim().toLowerCase()} to the project`);
      setIsInviteModalOpen(false);
      setInviteEmail('');
      setInviteRole('member');
      if (onProjectUpdated) onProjectUpdated();
    } catch (err) {
      toastError(err.message || 'Failed to add member');
    } finally {
      setInviteLoading(false);
    }
  };

  const handleRemoveMember = async () => {
    if (!pendingRemoval) return;
    const { id } = pendingRemoval;

    try {
      setRemoveLoading(id);
      await api.delete(`/projects/${projectId}/members/${id}`);
      success('Member removed from project');
      if (onProjectUpdated) onProjectUpdated();
      setPendingRemoval(null);
    } catch (err) {
      toastError(err.message || 'Failed to remove member');
    } finally {
      setRemoveLoading(null);
    }
  };

  const effectiveCurrentUserId = currentUserId || project?.currentUserId;

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        eyebrow="Access control"
        title="Members & Collaborators"
        description="Manage who can access this workspace and what they are allowed to do."
        actions={
          canManageMembers ? (
            <Button
              size="md"
              variant="primary"
              icon={UserPlus}
              onClick={() => setIsInviteModalOpen(true)}
            >
              Add Member
            </Button>
          ) : null
        }
      />

      {/* Role legend */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          {
            role: 'Owner',
            icon: Crown,
            tone: 'border-indigo-400/20 bg-indigo-500/[0.06] text-indigo-300',
            text: 'Full control, including sharing and deletion.',
          },
          {
            role: 'Admin',
            icon: ShieldCheck,
            tone: 'border-amber-400/20 bg-amber-500/[0.06] text-amber-300',
            text: 'Can edit project details and manage members.',
          },
          {
            role: 'Member',
            icon: Users,
            tone: 'border-line-strong bg-ink-800/60 text-slate-300',
            text: 'Can create notes, upload files, and use AI tools.',
          },
        ].map(({ role, icon: Icon, tone, text }) => (
          <div
            key={role}
            className="flex items-start gap-3 rounded-xl border border-line bg-ink-850/60 p-3.5"
          >
            <span
              className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${tone}`}
              aria-hidden="true"
            >
              <Icon className="h-4 w-4" />
            </span>
            <div>
              <p className="text-xs font-semibold text-slate-200">{role}</p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">{text}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Members List */}
      <div className="surface-panel overflow-hidden">
        <div className="flex items-center justify-between gap-3 border-b border-line/80 bg-white/[0.015] px-5 py-3.5">
          <div className="flex items-center gap-2 text-[13px] font-semibold text-slate-200">
            <Users className="h-4 w-4 text-indigo-300" />
            <span>Project members</span>
          </div>
          <Badge variant="default" size="xs" className="font-mono tabular-nums">
            {members.length}
          </Badge>
        </div>

        {members.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No members yet"
            description="Add collaborators by email to start working together on this project."
            actionLabel={canManageMembers ? 'Add Member' : undefined}
            actionIcon={UserPlus}
            onAction={canManageMembers ? () => setIsInviteModalOpen(true) : undefined}
            className="border-0 rounded-none bg-transparent"
          />
        ) : (
          <ul className="divide-y divide-line/70">
            {members.map((m) => {
              const memberUser = m.user;
              const memberId = memberUser?._id || m.user;
              const isSelf =
                !!effectiveCurrentUserId && String(memberId) === String(effectiveCurrentUserId);
              const isOwnerMember = m.role === 'owner';
              const canRemove =
                canManageMembers && !isOwnerMember && !isSelf && memberId && memberUser?._id;
              const isRemoving = removeLoading === memberUser?._id;

              return (
                <li
                  key={m._id || memberId}
                  className="flex items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-white/[0.02]"
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${getAccentGradient(
                        memberUser?.email || memberUser?.name || String(memberId)
                      )} font-display text-xs font-bold text-white ring-1 ring-inset ring-white/20`}
                      aria-hidden="true"
                    >
                      {getInitials(memberUser?.name || 'User')}
                    </span>
                    <div className="min-w-0">
                      <p className="flex items-center gap-2 truncate text-sm font-medium text-slate-100">
                        <span className="truncate">{memberUser?.name || 'User'}</span>
                        {isSelf && (
                          <span className="rounded-md border border-indigo-400/25 bg-indigo-500/10 px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wide text-indigo-200">
                            you
                          </span>
                        )}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1.5 truncate font-mono text-[11px] text-slate-500">
                        <Mail className="h-3 w-3 shrink-0" aria-hidden="true" />
                        <span className="truncate">{memberUser?.email}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2.5">
                    <Badge variant={ROLE_BADGES[m.role] || 'default'} size="xs" className="capitalize">
                      {ROLE_LABELS[m.role] || m.role || 'Member'}
                    </Badge>

                    {canRemove && (
                      <button
                        type="button"
                        title="Remove member"
                        aria-label={`Remove ${memberUser?.name || 'member'} from project`}
                        disabled={isRemoving}
                        onClick={() =>
                          setPendingRemoval({
                            id: memberUser?._id,
                            email: memberUser?.email,
                            name: memberUser?.name,
                          })
                        }
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-transparent text-slate-500 transition-colors hover:border-rose-400/30 hover:bg-rose-500/10 hover:text-rose-300 disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400/60"
                      >
                        <Trash2 className={`h-4 w-4 ${isRemoving ? 'animate-pulse' : ''}`} />
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Add Member Modal */}
      <Modal
        isOpen={isInviteModalOpen}
        onClose={closeInviteModal}
        title="Add Project Member"
        description="Add a registered CollabSphere user to this workspace using their account email."
      >
        <form onSubmit={handleAddMember} className="space-y-4">
          <Input
            label="User email address"
            id="invite-email"
            type="email"
            placeholder="teammate@example.com"
            value={inviteEmail}
            onChange={(e) => setInviteEmail(e.target.value)}
            icon={Mail}
            required
            autoComplete="email"
          />

          <div className="flex flex-col gap-1.5">
            <label htmlFor="invite-role" className="text-[13px] font-medium text-slate-300">
              Assign role
            </label>
            <select
              id="invite-role"
              value={inviteRole}
              onChange={(e) => setInviteRole(e.target.value)}
              className="h-10 w-full cursor-pointer rounded-xl border border-line-strong/80 bg-ink-900/80 px-3 text-sm text-slate-100 transition-colors hover:border-slate-500/60 focus:border-indigo-400/80 focus:outline-none focus:ring-4 focus:ring-indigo-500/15"
            >
              <option value="member">Member — create notes, upload files, use AI</option>
              <option value="admin">Admin — edit project details and manage members</option>
            </select>
          </div>

          <div className="flex justify-end gap-2 border-t border-line/80 pt-4">
            <Button variant="outline" size="sm" onClick={closeInviteModal} disabled={inviteLoading}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              isLoading={inviteLoading}
              icon={UserPlus}
            >
              Add to Project
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!pendingRemoval}
        onClose={() => {
          if (!removeLoading) setPendingRemoval(null);
        }}
        onConfirm={handleRemoveMember}
        title="Remove member"
        description={`Remove ${pendingRemoval?.name || pendingRemoval?.email || 'this member'} from the project? They will lose access immediately.`}
        confirmLabel="Remove member"
        loading={!!removeLoading}
      />
    </div>
  );
};

export default MembersTab;
