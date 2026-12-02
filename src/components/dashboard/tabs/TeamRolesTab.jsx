import React, { useState } from 'react';
import { ShieldCheck, UserPlus, Trash2, X } from 'lucide-react';
import {
  RoleBadge,
  PermissionBadge,
  StatusBadge,
  StaffAvatar,
  AutoGenerateBadgeButton,
} from '../../ui/Badge';
import { INITIAL_TEAM_MEMBERS } from '../../../data/mockData';
import ConfirmationModal from '../modals/ConfirmationModal';
import { FilterSelect } from '../../ui/FormControls';

const ROLE_DEFS = [
  {
    id: 'admin',
    name: 'Admin',
    desc: 'Full administrative privileges across billing, team governance, and system settings.',
    permissions: ['all'],
  },
  {
    id: 'editor',
    name: 'Content Editor',
    desc: 'Creates and manages catalog items, categories, and outbound announcements.',
    permissions: ['overview', 'content', 'communications'],
  },
  {
    id: 'finance',
    name: 'Finance Lead',
    desc: 'Inspects revenue timelines, invoices, settlements, and subscription plans.',
    permissions: ['overview', 'analytics', 'finance'],
  },
  {
    id: 'support',
    name: 'Support Lead',
    desc: 'Handles customer enquiries, account status moderation, and ticket resolution.',
    permissions: ['users', 'enquiries'],
  },
];

export default function TeamRolesTab({ darkMode, triggerToast }) {
  const [members, setMembers] = useState(INITIAL_TEAM_MEMBERS);
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [memberToDelete, setMemberToDelete] = useState(null);
  const [inviteForm, setInviteForm] = useState({ name: '', email: '', role: 'editor', tempPassword: '' });
  const [pwdGenerated, setPwdGenerated] = useState(false);

  const handleGenerate = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%';
    let pass = '';
    for (let i = 0; i < 12; i++) pass += chars.charAt(Math.floor(Math.random() * chars.length));
    setInviteForm((prev) => ({ ...prev, tempPassword: pass }));
    setPwdGenerated(true);
    setTimeout(() => setPwdGenerated(false), 1800);
    triggerToast('Generated temporary password', 'success');
  };

  const handleInvite = (e) => {
    e.preventDefault();
    if (!inviteForm.name.trim() || !inviteForm.email.trim()) return;
    const roleDef = ROLE_DEFS.find((r) => r.id === inviteForm.role);
    const created = {
      id: `tm-${Date.now()}`,
      name: inviteForm.name.trim(),
      email: inviteForm.email.trim(),
      role: inviteForm.role,
      status: 'active',
      lastLogin: 'Invited just now',
      permissions: roleDef?.permissions || ['overview'],
    };
    setMembers((prev) => [created, ...prev]);
    setInviteForm({ name: '', email: '', role: 'editor', tempPassword: '' });
    setIsInviteOpen(false);
    triggerToast(`Invited ${created.name}`, 'success');
  };

  return (
    <div className="flex flex-col gap-4 animate-tab-in">
      {/* Role Definitions Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {ROLE_DEFS.map((r) => (
          <div
            key={r.id}
            className={`rounded-[20px] p-4 border flex flex-col justify-between gap-3 ${
              darkMode ? 'bg-[#12141C] border-gray-800/80' : 'bg-white border-gray-100 shadow-sm'
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <RoleBadge role={r.id} label={r.name} />
                <ShieldCheck size={15} className="text-gray-400" />
              </div>
              <p className={`text-[11.5px] leading-relaxed ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{r.desc}</p>
            </div>
            <div className="flex flex-wrap gap-1.5 pt-2 border-t border-gray-100 dark:border-gray-800/80">
              {r.permissions.map((p) => (
                <PermissionBadge key={p} permission={p} />
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Team Members Table */}
      <div className={`rounded-[22px] border overflow-hidden ${darkMode ? 'bg-[#12141C] border-gray-800/80' : 'bg-white border-gray-200/80 shadow-sm'}`}>
        <div className={`px-5 py-3.5 border-b flex items-center justify-between gap-2 ${darkMode ? 'border-gray-800' : 'border-gray-200/80 shadow-sm'}`}>
          <div>
            <h3 className="text-[14px] font-bold">Team & Staff Directory</h3>
            <p className="text-[11px] text-gray-400">Role-based access control preview table</p>
          </div>
          <button
            type="button"
            onClick={() => setIsInviteOpen(true)}
            className={`h-[34px] px-3.5 rounded-full text-[11.5px] font-bold flex items-center gap-1.5 cursor-pointer ${
              darkMode ? 'bg-white text-black' : 'bg-black text-white'
            }`}
          >
            <UserPlus size={13} />
            <span>Invite Member</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className={`text-[10.5px] uppercase tracking-wider font-bold border-b ${darkMode ? 'bg-[#161822]/70 border-gray-800 text-gray-400' : 'bg-gray-50 border-gray-100 text-gray-500'}`}>
                <th className="py-3 px-4">Member</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Permissions</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Last Activity</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800/70 text-[12.5px]">
              {members.map((m) => (
                <tr key={m.id} className={darkMode ? 'hover:bg-[#161822]' : 'hover:bg-gray-50/80'}>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2.5">
                      <StaffAvatar name={m.name} role={m.role} />
                      <div>
                        <p className="font-semibold">{m.name}</p>
                        <p className="text-[11px] text-gray-400">{m.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4"><RoleBadge role={m.role} /></td>
                  <td className="py-3 px-4">
                    <div className="flex flex-wrap gap-1">
                      {m.permissions.map((perm) => (
                        <PermissionBadge key={perm} permission={perm} />
                      ))}
                    </div>
                  </td>
                  <td className="py-3 px-4"><StatusBadge status={m.status} /></td>
                  <td className="py-3 px-4 text-[11.5px] text-gray-400">{m.lastLogin}</td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      disabled={m.role === 'admin'}
                      onClick={() => setMemberToDelete(m)}
                      className="w-7 h-7 rounded-full border border-gray-200 dark:border-gray-800 text-rose-500 inline-flex items-center justify-center disabled:opacity-30 cursor-pointer"
                    >
                      <Trash2 size={12} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isInviteOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setIsInviteOpen(false)} />
          <form
            onSubmit={handleInvite}
            className={`relative z-10 w-full max-w-[420px] rounded-[24px] p-6 border shadow-2xl space-y-4 modal-card-animate ${
              darkMode ? 'bg-[#12141C] border-[#222634] text-white' : 'bg-white border-gray-200 text-gray-900'
            }`}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[16px] font-bold">Invite Team Member</h3>
              <button type="button" onClick={() => setIsInviteOpen(false)} className="text-gray-400 cursor-pointer"><X size={16} /></button>
            </div>
            <div className="space-y-3 text-[12px]">
              <input
                required
                value={inviteForm.name}
                onChange={(e) => setInviteForm({ ...inviteForm, name: e.target.value })}
                placeholder="Full name"
                className={`w-full rounded-xl px-3 py-2 border outline-none ${darkMode ? 'bg-[#161822] border-gray-800' : 'bg-gray-50 border-gray-200'}`}
              />
              <input
                type="email"
                required
                value={inviteForm.email}
                onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })}
                placeholder="Email address"
                className={`w-full rounded-xl px-3 py-2 border outline-none ${darkMode ? 'bg-[#161822] border-gray-800' : 'bg-gray-50 border-gray-200'}`}
              />
              <FilterSelect
                variant="field"
                align="left"
                darkMode={darkMode}
                value={inviteForm.role}
                onChange={(val) => setInviteForm({ ...inviteForm, role: val })}
                options={[
                  { value: 'editor', label: 'Content Editor' },
                  { value: 'finance', label: 'Finance Lead' },
                  { value: 'support', label: 'Support Lead' },
                  { value: 'partner', label: 'Partner' },
                ]}
              />
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="font-semibold text-gray-400">Temporary Password</span>
                  <AutoGenerateBadgeButton onClick={handleGenerate} isGenerated={pwdGenerated} />
                </div>
                <input
                  value={inviteForm.tempPassword}
                  onChange={(e) => setInviteForm({ ...inviteForm, tempPassword: e.target.value })}
                  placeholder="Optional or auto-generate"
                  className={`w-full rounded-xl px-3 py-2 border font-mono outline-none ${darkMode ? 'bg-[#161822] border-gray-800' : 'bg-gray-50 border-gray-200'}`}
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setIsInviteOpen(false)} className="px-4 h-[36px] rounded-full text-xs border border-gray-200 dark:border-gray-800 cursor-pointer">
                Cancel
              </button>
              <button type="submit" className={`px-5 h-[36px] rounded-full text-xs font-bold cursor-pointer ${darkMode ? 'bg-white text-black' : 'bg-black text-white'}`}>
                Send Invite
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmationModal
        isOpen={Boolean(memberToDelete)}
        onClose={() => setMemberToDelete(null)}
        onConfirm={() => {
          setMembers((prev) => prev.filter((item) => item.id !== memberToDelete.id));
          triggerToast(`Revoked access for ${memberToDelete.name}`, 'warning');
          setMemberToDelete(null);
        }}
        title={`Revoke ${memberToDelete?.name}'s access?`}
        description="This removes the sample staff member from the directory."
        confirmText="Revoke"
        variant="danger"
        darkMode={darkMode}
      />
    </div>
  );
}
