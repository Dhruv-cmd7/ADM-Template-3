import React, { useState, useMemo } from 'react';
import {
  Users,
  UserPlus,
  Search,
  X,
  ArrowUpDown,
  Download,
  RotateCcw,
  Eye,
  Edit2,
  Lock,
  Unlock,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Ticket,
  TrendingUp,
  Mail,
} from 'lucide-react';
import TopMetricCard from '../../ui/TopMetricCard';
import { Badge, PlanBadge, StatusBadge, PromoCodeBadge } from '../../ui/Badge';
import { SegmentedControl, FilterSelect } from '../../ui/FormControls';
import UserAvatar from '../../ui/UserAvatar';
import UserDetailDrawer from '../modals/UserDetailDrawer';
import ConfirmationModal from '../modals/ConfirmationModal';
import { formatCurrency } from '../../../config/brand';

export default function UsersTab({ darkMode, users, setUsers, searchQuery = '', triggerToast }) {
  const [statusFilter, setStatusFilter] = useState('All');
  const [planFilter, setPlanFilter] = useState('All');
  const [sortBy, setSortBy] = useState('spend-desc');
  const [localSearch, setLocalSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 7;

  const [selectedUser, setSelectedUser] = useState(null);
  const [userToEdit, setUserToEdit] = useState(null);
  const [userToDelete, setUserToDelete] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newUserForm, setNewUserForm] = useState({ name: '', email: '', company: '', plan: 'Growth Pro' });

  const statusCounts = useMemo(
    () => ({
      All: users.length,
      active: users.filter((u) => u.status === 'active').length,
      inactive: users.filter((u) => u.status === 'inactive').length,
      suspended: users.filter((u) => u.status === 'suspended').length,
    }),
    [users]
  );

  const statusOptions = [
    { id: 'All', label: 'All', count: statusCounts.All },
    { id: 'active', label: 'Active', count: statusCounts.active },
    { id: 'inactive', label: 'Inactive', count: statusCounts.inactive },
    { id: 'suspended', label: 'Suspended', count: statusCounts.suspended, tone: 'danger' },
  ];

  const effectiveSearch = (localSearch || searchQuery).trim().toLowerCase();

  const filteredUsers = useMemo(() => {
    const list = users
      .filter((u) => statusFilter === 'All' || u.status === statusFilter)
      .filter((u) => planFilter === 'All' || u.plan === planFilter)
      .filter((u) => {
        if (!effectiveSearch) return true;
        return (
          u.name.toLowerCase().includes(effectiveSearch) ||
          u.email.toLowerCase().includes(effectiveSearch) ||
          u.company.toLowerCase().includes(effectiveSearch)
        );
      });

    return [...list].sort((a, b) => {
      if (sortBy === 'name-asc') return a.name.localeCompare(b.name);
      if (sortBy === 'company-asc') return a.company.localeCompare(b.company);
      return Number(b.spend || 0) - Number(a.spend || 0);
    });
  }, [users, statusFilter, planFilter, effectiveSearch, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / pageSize));
  const paginatedUsers = filteredUsers.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const totalSpend = users.reduce((sum, u) => sum + Number(u.spend || 0), 0);
  const paidCount = users.filter((u) => u.plan !== 'Free Tier').length;

  const resetFilters = () => {
    setStatusFilter('All');
    setPlanFilter('All');
    setSortBy('spend-desc');
    setLocalSearch('');
    setCurrentPage(1);
  };

  const exportCSV = () => {
    const header = ['Name', 'Email', 'Organization', 'Plan', 'Status', 'LTV Spend'];
    const rows = filteredUsers.map((u) => [u.name, u.email, u.company, u.plan, u.status, u.spend]);
    const csv = [header, ...rows].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'users-directory.csv';
    a.click();
    URL.revokeObjectURL(url);
    triggerToast(`Exported ${filteredUsers.length} accounts to CSV`, 'success');
  };

  const handleToggleStatus = (u) => {
    const nextStatus = u.status === 'suspended' ? 'active' : 'suspended';
    setUsers((prev) => prev.map((item) => (item.id === u.id ? { ...item, status: nextStatus } : item)));
    if (selectedUser?.id === u.id) setSelectedUser({ ...u, status: nextStatus });
    triggerToast(`${u.name} marked as ${nextStatus}`, 'info');
  };

  const handleAddUser = (e) => {
    e.preventDefault();
    if (!newUserForm.name.trim() || !newUserForm.email.trim()) return;
    const created = {
      id: `usr-${Date.now()}`,
      name: newUserForm.name.trim(),
      email: newUserForm.email.trim(),
      phone: '+1 (415) 555-0199',
      company: newUserForm.company.trim() || 'Independent',
      plan: newUserForm.plan,
      status: 'active',
      spend: newUserForm.plan === 'Enterprise Suite' ? 2490 : newUserForm.plan === 'Growth Pro' ? 490 : 190,
      country: 'United States',
      lastActive: 'Just now',
      promoCode: '',
      projectsCount: 1,
    };
    setUsers((prev) => [created, ...prev]);
    setNewUserForm({ name: '', email: '', company: '', plan: 'Growth Pro' });
    setIsAddModalOpen(false);
    triggerToast(`Added ${created.name} to directory`, 'success');
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (!userToEdit) return;
    setUsers((prev) => prev.map((item) => (item.id === userToEdit.id ? userToEdit : item)));
    triggerToast(`Updated ${userToEdit.name}`, 'success');
    setUserToEdit(null);
  };

  return (
    <div className="flex flex-col gap-3.5 animate-tab-in">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <TopMetricCard
          title="Registered Accounts"
          badge={<Badge color="slate" variant="soft" size="xs">Directory</Badge>}
          value={users.length}
          trend="+14%"
          subtext="This quarter"
          darkMode={darkMode}
        />
        <TopMetricCard
          title="Active Users"
          badge={<Badge color="emerald" variant="soft" size="xs" dot pulse>Live</Badge>}
          value={statusCounts.active}
          trend={`${users.length ? Math.round((statusCounts.active / users.length) * 100) : 0}% Active`}
          subtext="Verified seats"
          icon={<Eye size={9} />}
          darkMode={darkMode}
        />
        <TopMetricCard
          title="Paid Plans"
          badge={<Badge color="purple" variant="soft" size="xs">Subscriptions</Badge>}
          value={paidCount}
          trend={`${users.length ? Math.round((paidCount / users.length) * 100) : 0}% Paid`}
          subtext="Active billing"
          accent="purple"
          icon={<Ticket size={9} />}
          darkMode={darkMode}
        />
        <TopMetricCard
          title="Account LTV"
          badge={<Badge color="amber" variant="soft" size="xs">USD</Badge>}
          value={formatCurrency(totalSpend)}
          trend="Settled"
          subtext="Cumulative volume"
          accent="amber"
          icon={<TrendingUp size={9} />}
          darkMode={darkMode}
        />
      </div>

      {/* Compact Command & Filter Bar */}
      <div
        className={`rounded-[16px] px-3 py-2 border flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-2.5 ${
          darkMode ? 'bg-[#12141C] border-gray-800/80' : 'bg-white border-gray-200/70 shadow-sm'
        }`}
      >
        <SegmentedControl
          options={statusOptions}
          value={statusFilter}
          onChange={(val) => {
            setStatusFilter(val);
            setCurrentPage(1);
          }}
          darkMode={darkMode}
        />

        <div className="flex flex-wrap items-center gap-1.5 min-w-0">
          <div className={`flex items-center h-[28px] px-2.5 rounded-full border ${darkMode ? 'bg-[#161822] border-gray-800' : 'bg-gray-50 border-gray-200'}`}>
            <Search size={12} className="text-gray-400 mr-1.5 shrink-0" />
            <input
              type="text"
              value={localSearch}
              onChange={(e) => {
                setLocalSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search users..."
              className="text-[11px] bg-transparent outline-none w-[125px] sm:w-[155px] font-medium"
            />
            {localSearch && (
              <button type="button" onClick={() => setLocalSearch('')} className="text-gray-400 cursor-pointer ml-1">
                <X size={11} />
              </button>
            )}
          </div>

          <FilterSelect
            ariaLabel="Filter by plan"
            darkMode={darkMode}
            value={planFilter}
            onChange={(val) => {
              setPlanFilter(val);
              setCurrentPage(1);
            }}
            buttonClassName="h-[28px] px-2.5 text-[10.5px]"
            options={[
              { value: 'All', label: 'All Plans' },
              'Enterprise Suite',
              'Growth Pro',
              'Starter Plan',
              'Free Tier',
            ]}
          />

          <FilterSelect
            ariaLabel="Sort users"
            darkMode={darkMode}
            value={sortBy}
            onChange={setSortBy}
            icon={<ArrowUpDown size={11} />}
            buttonClassName="h-[28px] px-2.5 text-[10.5px]"
            options={[
              { value: 'spend-desc', label: 'Highest Spend' },
              { value: 'name-asc', label: 'Name (A–Z)' },
              { value: 'company-asc', label: 'Organization (A–Z)' },
            ]}
          />

          {(statusFilter !== 'All' || planFilter !== 'All' || localSearch || sortBy !== 'spend-desc') && (
            <button
              type="button"
              onClick={resetFilters}
              className={`h-[28px] w-[28px] rounded-full border flex items-center justify-center cursor-pointer ${
                darkMode ? 'bg-[#161822] border-gray-800 text-gray-400 hover:text-white' : 'bg-gray-50 border-gray-200 text-gray-600 hover:text-black'
              }`}
              title="Reset Filters"
            >
              <RotateCcw size={11} />
            </button>
          )}

          <button
            type="button"
            onClick={exportCSV}
            className={`h-[28px] px-2.5 rounded-full border text-[10.5px] font-semibold flex items-center gap-1 cursor-pointer ${
              darkMode ? 'bg-[#161822] border-gray-800 text-gray-300 hover:border-gray-700' : 'bg-gray-50 border-gray-200 text-gray-700 hover:border-gray-300'
            }`}
          >
            <Download size={11} />
            <span className="hidden sm:inline">Export</span>
          </button>

          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className={`h-[28px] px-3 rounded-full text-[11px] font-bold flex items-center gap-1 cursor-pointer active:scale-95 transition-all ${
              darkMode ? 'bg-white text-black hover:bg-zinc-200' : 'bg-black text-white hover:bg-neutral-800'
            }`}
          >
            <UserPlus size={12} strokeWidth={2.4} />
            <span>Add User</span>
          </button>
        </div>
      </div>

      {/* Symmetrical Data Table */}
      <div className={`rounded-[16px] border overflow-hidden ${darkMode ? 'bg-[#12141C] border-gray-800/80' : 'bg-white border-gray-200/70 shadow-sm'}`}>
        <div className="overflow-x-auto min-w-0">
          <table className="w-full text-left border-collapse text-[11px] table-fixed min-w-[920px]">
            <colgroup>
              <col className="w-[24%]" />
              <col className="w-[17%]" />
              <col className="w-[14%]" />
              <col className="w-[12%]" />
              <col className="w-[11%]" />
              <col className="w-[9%]" />
              <col className="w-[13%]" />
            </colgroup>
            <thead>
              <tr className={`border-b text-[10px] uppercase font-bold tracking-wider ${darkMode ? 'border-gray-800/80 text-gray-400 bg-[#161822]' : 'border-gray-100 text-gray-500 bg-gray-50/70'}`}>
                <th className="py-2.5 pl-4 pr-3 font-semibold">User</th>
                <th className="py-2.5 px-3 font-semibold">Organization</th>
                <th className="py-2.5 px-3 font-semibold">Plan</th>
                <th className="py-2.5 px-3 font-semibold">Promo Code</th>
                <th className="py-2.5 px-3 font-semibold">Status</th>
                <th className="py-2.5 px-3 text-right font-semibold">Spend</th>
                <th className="py-2.5 pr-4 pl-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.04] dark:divide-white/[0.05]">
              {paginatedUsers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center">
                    <Users size={28} className="mx-auto text-gray-400 mb-1.5 opacity-40" />
                    <p className="text-[12px] font-semibold text-gray-400">No users found matching current filters.</p>
                    <button type="button" onClick={resetFilters} className="mt-2 text-[11px] font-bold hover:underline cursor-pointer">
                      Clear search & filters
                    </button>
                  </td>
                </tr>
              ) : (
                paginatedUsers.map((u) => {
                  const isSuspended = u.status === 'suspended';
                  return (
                    <tr key={u.id} className={`group transition-colors h-[46px] ${darkMode ? 'hover:bg-[#181B26]' : 'hover:bg-gray-50/80'}`}>
                      <td className="py-1.5 pl-4 pr-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <UserAvatar name={u.name} className="w-[28px] h-[28px] rounded-full border border-black/10 dark:border-white/10 group-hover:scale-105 transition-transform" />
                          <div className="min-w-0">
                            <span
                              onClick={() => setSelectedUser(u)}
                              className="text-[12px] font-bold truncate block cursor-pointer hover:underline"
                            >
                              {u.name}
                            </span>
                            <span className="text-[10.5px] text-gray-400 truncate flex items-center gap-1">
                              <Mail size={9.5} className="shrink-0 opacity-70" />
                              <span className="truncate">{u.email}</span>
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="py-1.5 px-3 font-medium truncate">{u.company}</td>
                      <td className="py-1.5 px-3"><PlanBadge plan={u.plan} /></td>
                      <td className="py-1.5 px-3"><PromoCodeBadge code={u.promoCode} /></td>
                      <td className="py-1.5 px-3"><StatusBadge status={u.status} /></td>
                      <td className="py-1.5 px-3 text-right font-bold tabular-nums">{formatCurrency(u.spend)}</td>
                      <td className="py-1.5 pr-4 pl-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedUser(u)}
                            className={`w-[24px] h-[24px] rounded-full border flex items-center justify-center cursor-pointer transition-all ${
                              darkMode
                                ? 'border-gray-800 bg-[#161822] text-gray-400 hover:text-sky-300 hover:border-sky-500/40'
                                : 'border-gray-200/90 bg-white text-gray-500 hover:text-sky-600 hover:border-sky-300'
                            }`}
                            title="View Details"
                          >
                            <Eye size={11} strokeWidth={2.2} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setUserToEdit({ ...u })}
                            className={`w-[24px] h-[24px] rounded-full border flex items-center justify-center cursor-pointer transition-all ${
                              darkMode
                                ? 'border-gray-800 bg-[#161822] text-gray-400 hover:text-white hover:border-gray-600'
                                : 'border-gray-200/90 bg-white text-gray-500 hover:text-gray-900 hover:border-gray-300'
                            }`}
                            title="Edit User"
                          >
                            <Edit2 size={10.5} strokeWidth={2.2} />
                          </button>
                          <span className={`w-[1px] h-3 mx-0.5 shrink-0 ${darkMode ? 'bg-gray-800' : 'bg-gray-200'}`} />
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(u)}
                            className={`w-[24px] h-[24px] rounded-full border flex items-center justify-center cursor-pointer transition-all ${
                              isSuspended
                                ? 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/60'
                                : darkMode
                                ? 'border-gray-800 bg-[#161822] text-gray-400 hover:text-rose-300 hover:border-rose-500/40'
                                : 'border-gray-200/90 bg-white text-gray-500 hover:text-rose-600 hover:border-rose-200'
                            }`}
                            title={isSuspended ? 'Restore Account' : 'Suspend Account'}
                          >
                            {isSuspended ? <Unlock size={11} strokeWidth={2.2} /> : <Lock size={11} strokeWidth={2.2} />}
                          </button>
                          <button
                            type="button"
                            onClick={() => setUserToDelete(u)}
                            className={`w-[24px] h-[24px] rounded-full border flex items-center justify-center cursor-pointer transition-all ${
                              darkMode
                                ? 'border-gray-800 bg-[#161822] text-gray-400 hover:text-rose-400 hover:border-rose-500/40'
                                : 'border-gray-200/90 bg-white text-gray-500 hover:text-rose-600 hover:border-rose-300'
                            }`}
                            title="Delete User"
                          >
                            <Trash2 size={11} strokeWidth={2.2} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className={`px-4 py-2.5 border-t flex items-center justify-between text-[11px] ${darkMode ? 'border-gray-800/80 text-gray-400' : 'border-gray-100 bg-gray-50/70 text-gray-500'}`}>
          <span>
            Showing {paginatedUsers.length} of {filteredUsers.length} accounts
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="w-7 h-7 rounded-full border border-gray-200 dark:border-gray-800 flex items-center justify-center disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft size={13} />
            </button>
            <span className="px-2 font-semibold">
              {currentPage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="w-7 h-7 rounded-full border border-gray-200 dark:border-gray-800 flex items-center justify-center disabled:opacity-40 cursor-pointer"
            >
              <ChevronRight size={13} />
            </button>
          </div>
        </div>
      </div>

      {/* Add User Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm modal-backdrop-animate" onClick={() => setIsAddModalOpen(false)} />
          <form
            onSubmit={handleAddUser}
            className={`relative z-10 w-full max-w-[420px] rounded-[24px] p-6 border shadow-2xl space-y-4 modal-card-animate ${
              darkMode ? 'bg-[#12141C] border-[#222634] text-white' : 'bg-white border-gray-200 text-gray-900'
            }`}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[16px] font-bold">Add New Account</h3>
              <button type="button" onClick={() => setIsAddModalOpen(false)} className="text-gray-400 cursor-pointer"><X size={16} /></button>
            </div>
            <div className="space-y-3 text-[12px]">
              <input
                required
                value={newUserForm.name}
                onChange={(e) => setNewUserForm({ ...newUserForm, name: e.target.value })}
                placeholder="Full Name"
                className={`w-full rounded-xl px-3 py-2 border outline-none ${darkMode ? 'bg-[#161822] border-gray-800' : 'bg-gray-50 border-gray-200'}`}
              />
              <input
                type="email"
                required
                value={newUserForm.email}
                onChange={(e) => setNewUserForm({ ...newUserForm, email: e.target.value })}
                placeholder="Work Email"
                className={`w-full rounded-xl px-3 py-2 border outline-none ${darkMode ? 'bg-[#161822] border-gray-800' : 'bg-gray-50 border-gray-200'}`}
              />
              <input
                value={newUserForm.company}
                onChange={(e) => setNewUserForm({ ...newUserForm, company: e.target.value })}
                placeholder="Organization"
                className={`w-full rounded-xl px-3 py-2 border outline-none ${darkMode ? 'bg-[#161822] border-gray-800' : 'bg-gray-50 border-gray-200'}`}
              />
              <FilterSelect
                variant="field"
                align="left"
                darkMode={darkMode}
                value={newUserForm.plan}
                onChange={(val) => setNewUserForm({ ...newUserForm, plan: val })}
                options={['Enterprise Suite', 'Growth Pro', 'Starter Plan', 'Free Tier']}
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setIsAddModalOpen(false)} className="px-4 h-[36px] rounded-full text-xs border border-gray-200 dark:border-gray-800 cursor-pointer">
                Cancel
              </button>
              <button type="submit" className={`px-5 h-[36px] rounded-full text-xs font-bold cursor-pointer ${darkMode ? 'bg-white text-black' : 'bg-black text-white'}`}>
                Create Account
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit User Modal */}
      {userToEdit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm modal-backdrop-animate" onClick={() => setUserToEdit(null)} />
          <form
            onSubmit={handleSaveEdit}
            className={`relative z-10 w-full max-w-[420px] rounded-[24px] p-6 border shadow-2xl space-y-4 modal-card-animate ${
              darkMode ? 'bg-[#12141C] border-[#222634] text-white' : 'bg-white border-gray-200 text-gray-900'
            }`}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[16px] font-bold">Edit Account</h3>
              <button type="button" onClick={() => setUserToEdit(null)} className="text-gray-400 cursor-pointer"><X size={16} /></button>
            </div>
            <div className="space-y-3 text-[12px]">
              <input
                required
                value={userToEdit.name}
                onChange={(e) => setUserToEdit({ ...userToEdit, name: e.target.value })}
                className={`w-full rounded-xl px-3 py-2 border outline-none ${darkMode ? 'bg-[#161822] border-gray-800' : 'bg-gray-50 border-gray-200'}`}
              />
              <input
                required
                value={userToEdit.company}
                onChange={(e) => setUserToEdit({ ...userToEdit, company: e.target.value })}
                className={`w-full rounded-xl px-3 py-2 border outline-none ${darkMode ? 'bg-[#161822] border-gray-800' : 'bg-gray-50 border-gray-200'}`}
              />
              <FilterSelect
                variant="field"
                align="left"
                darkMode={darkMode}
                value={userToEdit.plan}
                onChange={(val) => setUserToEdit({ ...userToEdit, plan: val })}
                options={['Enterprise Suite', 'Growth Pro', 'Starter Plan', 'Free Tier']}
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setUserToEdit(null)} className="px-4 h-[36px] rounded-full text-xs border border-gray-200 dark:border-gray-800 cursor-pointer">
                Cancel
              </button>
              <button type="submit" className={`px-5 h-[36px] rounded-full text-xs font-bold cursor-pointer ${darkMode ? 'bg-white text-black' : 'bg-black text-white'}`}>
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

      <UserDetailDrawer
        isOpen={Boolean(selectedUser)}
        onClose={() => setSelectedUser(null)}
        user={selectedUser}
        darkMode={darkMode}
        onToggleStatus={handleToggleStatus}
        triggerToast={triggerToast}
      />

      <ConfirmationModal
        isOpen={Boolean(userToDelete)}
        onClose={() => setUserToDelete(null)}
        onConfirm={() => {
          setUsers((prev) => prev.filter((item) => item.id !== userToDelete.id));
          triggerToast(`Removed ${userToDelete.name}`, 'warning');
          setUserToDelete(null);
        }}
        title={`Remove ${userToDelete?.name}?`}
        description="This removes the sample row from the UI preview table."
        confirmText="Remove"
        variant="danger"
        darkMode={darkMode}
      />
    </div>
  );
}
