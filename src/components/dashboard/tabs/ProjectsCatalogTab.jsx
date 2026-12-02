import React, { useState, useMemo } from 'react';
import {
  LayoutGrid,
  List,
  Plus,
  Search,
  Trash2,
  Edit2,
  Eye,
  X,
  Layers,
  CheckCircle2,
  Clock,
  Activity,
  ArrowUpDown,
  RotateCcw,
  Download,
  ChevronUp,
  ChevronDown,
  Server,
  CreditCard,
  BarChart3,
  Shield,
  Workflow,
  ArrowUpRight,
} from 'lucide-react';
import TopMetricCard from '../../ui/TopMetricCard';
import { Badge, PriorityBadge, StatusBadge, StatusActionButton } from '../../ui/Badge';
import { SegmentedControl, FilterSelect } from '../../ui/FormControls';
import EmptyState from '../../common/EmptyState';
import ConfirmationModal from '../modals/ConfirmationModal';

const CATEGORY_VISUALS = {
  Infrastructure: {
    icon: Server,
    tile: 'bg-sky-500/10 text-sky-600 border-sky-500/20 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-500/30',
    bar: 'bg-sky-500',
    badgeColor: 'sky',
  },
  Payments: {
    icon: CreditCard,
    tile: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-500/30',
    bar: 'bg-emerald-500',
    badgeColor: 'emerald',
  },
  Analytics: {
    icon: BarChart3,
    tile: 'bg-purple-500/10 text-purple-600 border-purple-500/20 dark:bg-purple-950/50 dark:text-purple-300 dark:border-purple-500/30',
    bar: 'bg-purple-500',
    badgeColor: 'purple',
  },
  Security: {
    icon: Shield,
    tile: 'bg-amber-500/10 text-amber-600 border-amber-500/20 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-500/30',
    bar: 'bg-amber-500',
    badgeColor: 'amber',
  },
  Automation: {
    icon: Workflow,
    tile: 'bg-orange-500/10 text-orange-600 border-orange-500/20 dark:bg-orange-950/50 dark:text-orange-300 dark:border-orange-500/30',
    bar: 'bg-orange-500',
    badgeColor: 'orange',
  },
};

export default function ProjectsCatalogTab({ darkMode, catalogItems, setCatalogItems, searchQuery = '', triggerToast }) {
  const [viewMode, setViewMode] = useState('grid');
  const [localSearch, setLocalSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('priority-asc');

  const [inspectItem, setInspectItem] = useState(null);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [editingItem, setEditingItem] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'Infrastructure',
    owner: 'Platform Core',
    tag: 'New',
  });

  const q = (localSearch || searchQuery).trim().toLowerCase();

  const categoryOptions = useMemo(() => {
    const cats = ['All', 'Infrastructure', 'Payments', 'Analytics', 'Security', 'Automation'];
    return cats.map((cat) => ({
      id: cat,
      label: cat,
      count: cat === 'All' ? catalogItems.length : catalogItems.filter((i) => i.category === cat).length,
    }));
  }, [catalogItems]);

  const statusCounts = useMemo(
    () => ({
      all: catalogItems.length,
      published: catalogItems.filter((i) => i.status === 'published').length,
      review: catalogItems.filter((i) => i.status === 'review').length,
      draft: catalogItems.filter((i) => i.status === 'draft').length,
      paused: catalogItems.filter((i) => i.status === 'paused').length,
    }),
    [catalogItems]
  );

  const statusOptions = [
    { id: 'all', label: 'All', count: statusCounts.all },
    { id: 'published', label: 'Published', count: statusCounts.published },
    { id: 'review', label: 'Review', count: statusCounts.review },
    { id: 'draft', label: 'Draft', count: statusCounts.draft },
    { id: 'paused', label: 'Paused', count: statusCounts.paused, tone: 'danger' },
  ];

  const filtered = useMemo(() => {
    const list = catalogItems
      .filter((item) => categoryFilter === 'All' || item.category === categoryFilter)
      .filter((item) => statusFilter === 'all' || item.status === statusFilter)
      .filter((item) => {
        if (!q) return true;
        return (
          item.title.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          (item.description || '').toLowerCase().includes(q) ||
          item.owner.toLowerCase().includes(q)
        );
      });

    return [...list].sort((a, b) => {
      if (sortBy === 'priority-desc') return b.priority - a.priority;
      if (sortBy === 'revenue-desc') return (b.revenueNum || 0) - (a.revenueNum || 0);
      if (sortBy === 'usage-desc') return (b.usageNum || 0) - (a.usageNum || 0);
      if (sortBy === 'title-asc') return a.title.localeCompare(b.title);
      return a.priority - b.priority;
    });
  }, [catalogItems, categoryFilter, statusFilter, q, sortBy]);

  const resetFilters = () => {
    setCategoryFilter('All');
    setStatusFilter('all');
    setSortBy('priority-asc');
    setLocalSearch('');
  };

  const handleToggle = (item) => {
    const next = item.status === 'published' ? 'paused' : 'published';
    setCatalogItems((prev) => prev.map((c) => (c.id === item.id ? { ...c, status: next } : c)));
    if (inspectItem?.id === item.id) setInspectItem({ ...item, status: next });
    triggerToast(`${item.title} set to ${next}`, 'info');
  };

  const handleMovePriority = (id, dir) => {
    setCatalogItems((prev) => {
      const sorted = [...prev].sort((a, b) => a.priority - b.priority);
      const idx = sorted.findIndex((i) => i.id === id);
      if (idx === -1) return prev;
      const swapIdx = dir === 'up' ? idx - 1 : idx + 1;
      if (swapIdx < 0 || swapIdx >= sorted.length) return prev;
      const a = sorted[idx];
      const b = sorted[swapIdx];
      return sorted.map((item) => {
        if (item.id === a.id) return { ...item, priority: b.priority };
        if (item.id === b.id) return { ...item, priority: a.priority };
        return item;
      });
    });
  };

  const handleCreate = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    const created = {
      id: `cat-${Date.now()}`,
      priority: catalogItems.length + 1,
      title: form.title.trim(),
      description: form.description.trim() || 'Modular service component configured for workspace deployment.',
      category: form.category,
      status: 'published',
      usage: '1.2k',
      usageNum: 1200,
      revenue: '$2,400',
      revenueNum: 2400,
      adoption: 32,
      owner: form.owner || 'Core Team',
      updatedAt: 'Just now',
      tag: form.tag,
    };
    setCatalogItems((prev) => [created, ...prev]);
    setForm({ title: '', description: '', category: 'Infrastructure', owner: 'Platform Core', tag: 'New' });
    setIsModalOpen(false);
    triggerToast(`Created "${created.title}"`, 'success');
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (!editingItem) return;
    setCatalogItems((prev) => prev.map((c) => (c.id === editingItem.id ? { ...editingItem, updatedAt: 'Just now' } : c)));
    triggerToast(`Updated "${editingItem.title}"`, 'success');
    setEditingItem(null);
  };

  const exportCSV = () => {
    const header = ['Priority', 'Title', 'Category', 'Owner', 'Usage', 'Revenue', 'Status'];
    const rows = filtered.map((c) => [c.priority, c.title, c.category, c.owner, c.usage, c.revenue, c.status]);
    const csv = [header, ...rows].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'catalog-modules.csv';
    a.click();
    URL.revokeObjectURL(url);
    triggerToast(`Exported ${filtered.length} catalog items`, 'success');
  };

  const hasActiveFilters = categoryFilter !== 'All' || statusFilter !== 'all' || localSearch || sortBy !== 'priority-asc';

  return (
    <div className="flex flex-col gap-3.5 animate-tab-in">
      {/* 1. TOP 4 KPI CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <TopMetricCard title="Catalog Modules" badge={<Badge color="slate">Total</Badge>} value={catalogItems.length} trend="Organized" subtext="Priority indexed" icon={<Layers size={9} />} darkMode={darkMode} />
        <TopMetricCard title="Published Live" badge={<Badge color="emerald" dot pulse>Live</Badge>} value={statusCounts.published} trend="Active" subtext="Serving traffic" icon={<CheckCircle2 size={9} />} darkMode={darkMode} />
        <TopMetricCard title="Pending Review" badge={<Badge color="amber">Queue</Badge>} value={statusCounts.review + statusCounts.draft} trend="In pipeline" subtext="Awaiting sign-off" accent="amber" icon={<Clock size={9} />} darkMode={darkMode} />
        <TopMetricCard title="Combined Hits" badge={<Badge color="purple">Telemetry</Badge>} value="413k" trend="+16.8%" subtext="Last 30 days" accent="purple" icon={<Activity size={9} />} darkMode={darkMode} />
      </div>

      {/* 2. TWO-TIER COMMAND BAR (Category Slider + Actions | Search + Status Slider + Sort) */}
      <div
        className={`rounded-[18px] p-3.5 border shadow-[0_1px_4px_rgba(0,0,0,0.02)] flex flex-col gap-3 transition-all ${
          darkMode ? 'bg-[#12141C] border-gray-800/80' : 'bg-white border-gray-200/70'
        }`}
      >
        {/* Tier 1: Category Segmented Control + View Switcher + Primary CTA */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <SegmentedControl options={categoryOptions} value={categoryFilter} onChange={setCategoryFilter} darkMode={darkMode} />

          <div className="flex items-center gap-2 shrink-0">
            <div className={`inline-flex p-0.5 rounded-full border ${darkMode ? 'bg-[#0C0D12] border-gray-800' : 'bg-gray-100 border-gray-200'}`}>
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`w-7 h-7 rounded-full flex items-center justify-center cursor-pointer transition-all ${
                  viewMode === 'grid' ? 'bg-white text-black dark:bg-[#181B26] dark:text-white shadow-sm' : 'text-gray-400 hover:text-gray-700 dark:hover:text-white'
                }`}
                title="Grid View"
              >
                <LayoutGrid size={13} />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`w-7 h-7 rounded-full flex items-center justify-center cursor-pointer transition-all ${
                  viewMode === 'table' ? 'bg-white text-black dark:bg-[#181B26] dark:text-white shadow-sm' : 'text-gray-400 hover:text-gray-700 dark:hover:text-white'
                }`}
                title="Table View"
              >
                <List size={13} />
              </button>
            </div>

            <button
              type="button"
              onClick={exportCSV}
              className={`h-[32px] px-3 rounded-full border text-[11px] font-semibold flex items-center gap-1.5 cursor-pointer ${
                darkMode ? 'bg-[#161822] border-gray-800 text-gray-300 hover:border-gray-700' : 'bg-gray-50 border-gray-200 text-gray-700 hover:border-gray-300'
              }`}
            >
              <Download size={12} />
              <span className="hidden sm:inline">Export</span>
            </button>

            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className={`h-[32px] px-3.5 rounded-full text-[11px] font-bold flex items-center gap-1.5 cursor-pointer active:scale-95 transition-all ${
                darkMode ? 'bg-white text-black hover:bg-gray-200' : 'bg-black text-white hover:bg-neutral-800'
              }`}
            >
              <Plus size={13} strokeWidth={2.5} />
              <span>Add Item</span>
            </button>
          </div>
        </div>

        {/* Tier 2: Search + Status Filter + Sort */}
        <div className={`pt-2.5 border-t flex flex-wrap items-center justify-between gap-2.5 ${darkMode ? 'border-gray-800/70' : 'border-gray-200/80 shadow-sm'}`}>
          <div className={`h-[32px] px-3 rounded-full flex items-center gap-2 border w-full sm:w-[220px] ${darkMode ? 'bg-[#161822] border-gray-800' : 'bg-gray-50 border-gray-200'}`}>
            <Search size={12.5} className="text-gray-400 shrink-0" />
            <input
              type="text"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Search modules, owners..."
              className="w-full bg-transparent text-[11px] outline-none placeholder:text-gray-400"
            />
            {localSearch && (
              <button type="button" onClick={() => setLocalSearch('')} className="text-gray-400 hover:text-gray-600 cursor-pointer">
                <X size={11} />
              </button>
            )}
          </div>

          <SegmentedControl options={statusOptions} value={statusFilter} onChange={setStatusFilter} darkMode={darkMode} />

          <div className="flex items-center gap-2 shrink-0">
            <FilterSelect
              ariaLabel="Sort catalog items"
              darkMode={darkMode}
              value={sortBy}
              onChange={setSortBy}
              icon={<ArrowUpDown size={11.5} />}
              buttonClassName="h-[32px]"
              options={[
                { value: 'priority-asc', label: 'Priority (Top 1)' },
                { value: 'usage-desc', label: 'Highest Usage' },
                { value: 'revenue-desc', label: 'Highest Revenue' },
                { value: 'title-asc', label: 'Title (A–Z)' },
                { value: 'priority-desc', label: 'Lowest Priority' },
              ]}
            />

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className={`h-[32px] px-2.5 rounded-full border text-[11px] font-semibold flex items-center gap-1 cursor-pointer ${
                  darkMode ? 'bg-[#161822] border-gray-800 text-gray-400 hover:text-white' : 'bg-gray-100 border-gray-200 text-gray-600 hover:text-black'
                }`}
                title="Reset Filters"
              >
                <RotateCcw size={11} />
                <span className="hidden sm:inline">Reset</span>
              </button>
            )}

            <span className="hidden xl:inline text-[11px] text-gray-400 font-medium pl-1">
              {filtered.length} of {catalogItems.length}
            </span>
          </div>
        </div>
      </div>

      {/* 3. CATALOG GRID OR TABLE */}
      {filtered.length === 0 ? (
        <EmptyState
          darkMode={darkMode}
          title="No catalog modules match"
          description="Try clearing your search or switching category and status filters."
          actionLabel="Reset Filters"
          onAction={resetFilters}
        />
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((item) => {
            const visual = CATEGORY_VISUALS[item.category] || CATEGORY_VISUALS.Infrastructure;
            const Icon = visual.icon;
            return (
              <div
                key={item.id}
                onClick={() => setInspectItem(item)}
                className={`group rounded-[22px] p-5 border flex flex-col justify-between gap-4 transition-all duration-200 cursor-pointer hover:shadow-lg hover:-translate-y-0.5 ${
                  darkMode
                    ? 'bg-[#12141C] border-gray-800/80 hover:border-gray-700'
                    : 'bg-white border-gray-200/70 hover:border-gray-300 shadow-[0_2px_10px_rgba(0,0,0,0.02)]'
                }`}
              >
                <div>
                  {/* Card Top Meta Row */}
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div className="flex items-center gap-2 min-w-0">
                      <PriorityBadge priority={item.priority} showLabel={false} />
                      <Badge color={visual.badgeColor} variant="soft">{item.category}</Badge>
                      {item.tag && (
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${darkMode ? 'bg-[#181B26] border-gray-800 text-gray-300' : 'bg-gray-50 border-gray-200 text-gray-600'}`}>
                          {item.tag}
                        </span>
                      )}
                    </div>
                    <StatusBadge status={item.status} />
                  </div>

                  {/* Card Hero Header */}
                  <div className="flex items-start gap-3.5">
                    <div className={`w-11 h-11 rounded-2xl border flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105 ${visual.tile}`}>
                      <Icon size={20} strokeWidth={2} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <h3 className="text-[15.5px] font-bold tracking-tight truncate">{item.title}</h3>
                        <ArrowUpRight size={14} className="opacity-0 group-hover:opacity-100 transition-opacity text-gray-400 shrink-0" />
                      </div>
                      <p className={`text-[12px] leading-relaxed line-clamp-2 mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                        {item.description || 'Enterprise workspace service module.'}
                      </p>
                    </div>
                  </div>

                  {/* Adoption Progress Bar */}
                  <div className="mt-4">
                    <div className="flex items-center justify-between text-[11px] mb-1.5">
                      <span className="text-gray-400 font-medium">Workspace Adoption</span>
                      <span className="font-bold tabular-nums">{item.adoption ?? 50}%</span>
                    </div>
                    <div className={`w-full h-1.5 rounded-full overflow-hidden ${darkMode ? 'bg-gray-800' : 'bg-gray-100'}`}>
                      <div className={`h-full rounded-full ${visual.bar} transition-all duration-500`} style={{ width: `${item.adoption ?? 50}%` }} />
                    </div>
                  </div>
                </div>

                {/* Elevated Metrics Strip + Actions */}
                <div className="space-y-3 pt-1">
                  <div className={`grid grid-cols-3 gap-2 rounded-2xl p-3 border ${darkMode ? 'bg-[#161822] border-gray-800/80' : 'bg-gray-50/90 border-gray-200/80 shadow-sm'}`}>
                    <div>
                      <span className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold block">Usage</span>
                      <span className="text-[13px] font-bold tabular-nums">{item.usage}</span>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold block">Revenue</span>
                      <span className="text-[13px] font-bold tabular-nums">{item.revenue}</span>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold block">Owner</span>
                      <span className="text-[12px] font-semibold truncate block">{item.owner}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2" onClick={(e) => e.stopPropagation()}>
                    <span className="text-[11px] text-gray-400">Updated {item.updatedAt}</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setInspectItem(item)}
                        className={`w-[26px] h-[26px] rounded-full border flex items-center justify-center cursor-pointer transition-colors ${
                          darkMode ? 'border-gray-800 bg-[#181B26] text-gray-300 hover:text-sky-300 hover:border-sky-500/40' : 'border-gray-200 bg-white text-gray-600 hover:text-sky-600 hover:border-sky-300'
                        }`}
                        title="Inspect Module"
                      >
                        <Eye size={11.5} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingItem({ ...item })}
                        className={`w-[26px] h-[26px] rounded-full border flex items-center justify-center cursor-pointer transition-colors ${
                          darkMode ? 'border-gray-800 bg-[#181B26] text-gray-300 hover:text-white' : 'border-gray-200 bg-white text-gray-600 hover:text-black'
                        }`}
                        title="Edit"
                      >
                        <Edit2 size={11} />
                      </button>
                      <span className={`w-[1px] h-3.5 mx-0.5 ${darkMode ? 'bg-gray-800' : 'bg-gray-200'}`} />
                      <StatusActionButton isActive={item.status === 'published'} onClick={() => handleToggle(item)} darkMode={darkMode} />
                      <button
                        type="button"
                        onClick={() => setItemToDelete(item)}
                        className={`w-[26px] h-[26px] rounded-full border flex items-center justify-center cursor-pointer transition-colors ${
                          darkMode ? 'border-gray-800 bg-[#181B26] text-rose-400 hover:bg-rose-950/40' : 'border-gray-200 bg-white text-rose-600 hover:bg-rose-50'
                        }`}
                        title="Delete"
                      >
                        <Trash2 size={11} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className={`rounded-[16px] border overflow-hidden ${darkMode ? 'bg-[#12141C] border-gray-800/80' : 'bg-white border-gray-200/70 shadow-sm'}`}>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[11.5px] min-w-[820px]">
              <thead>
                <tr className={`text-[10px] uppercase tracking-wider font-bold border-b ${darkMode ? 'bg-[#161822] border-gray-800 text-gray-400' : 'bg-gray-50 border-gray-100 text-gray-500'}`}>
                  <th className="py-2.5 px-4">Priority</th>
                  <th className="py-2.5 px-4">Module</th>
                  <th className="py-2.5 px-4">Category</th>
                  <th className="py-2.5 px-4">Owner</th>
                  <th className="py-2.5 px-4">Usage</th>
                  <th className="py-2.5 px-4">Revenue</th>
                  <th className="py-2.5 px-4">Status</th>
                  <th className="py-2.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.04] dark:divide-white/[0.05]">
                {filtered.map((item) => {
                  const visual = CATEGORY_VISUALS[item.category] || CATEGORY_VISUALS.Infrastructure;
                  const Icon = visual.icon;
                  return (
                    <tr
                      key={item.id}
                      onClick={() => setInspectItem(item)}
                      className={`h-[50px] cursor-pointer transition-colors ${darkMode ? 'hover:bg-[#181B26]' : 'hover:bg-gray-50/80'}`}
                    >
                      <td className="py-2 px-4" onClick={(e) => e.stopPropagation()}>
                        <div className="inline-flex items-center gap-1.5">
                          <PriorityBadge priority={item.priority} showLabel={false} />
                          <div className="flex flex-col">
                            <button type="button" onClick={() => handleMovePriority(item.id, 'up')} className="text-gray-400 hover:text-foreground cursor-pointer">
                              <ChevronUp size={10} />
                            </button>
                            <button type="button" onClick={() => handleMovePriority(item.id, 'down')} className="text-gray-400 hover:text-foreground cursor-pointer">
                              <ChevronDown size={10} />
                            </button>
                          </div>
                        </div>
                      </td>
                      <td className="py-2 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className={`w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 ${visual.tile}`}>
                            <Icon size={14} />
                          </div>
                          <div>
                            <p className="font-bold text-[12px]">{item.title}</p>
                            <p className="text-[10.5px] text-gray-400">Updated {item.updatedAt}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-2 px-4"><Badge color={visual.badgeColor} variant="soft">{item.category}</Badge></td>
                      <td className="py-2 px-4 text-gray-400 font-medium">{item.owner}</td>
                      <td className="py-2 px-4 font-bold tabular-nums">{item.usage}</td>
                      <td className="py-2 px-4 font-bold tabular-nums">{item.revenue}</td>
                      <td className="py-2 px-4"><StatusBadge status={item.status} /></td>
                      <td className="py-2 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setEditingItem({ ...item })}
                            className="w-[24px] h-[24px] rounded-full border border-gray-200 dark:border-gray-800 flex items-center justify-center cursor-pointer"
                          >
                            <Edit2 size={10.5} />
                          </button>
                          <StatusActionButton isActive={item.status === 'published'} onClick={() => handleToggle(item)} darkMode={darkMode} />
                          <button
                            type="button"
                            onClick={() => setItemToDelete(item)}
                            className="w-[24px] h-[24px] rounded-full border border-gray-200 dark:border-gray-800 text-rose-500 flex items-center justify-center cursor-pointer"
                          >
                            <Trash2 size={11} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Slide-Over Module Inspector Drawer */}
      {inspectItem && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setInspectItem(null)} />
          <div className={`relative z-10 w-full max-w-[440px] h-full border-l shadow-2xl flex flex-col ${darkMode ? 'bg-[#12141C] border-gray-800 text-white' : 'bg-white border-gray-200 text-gray-900'}`}>
            <div className={`px-5 py-4 border-b flex items-center justify-between ${darkMode ? 'border-gray-800' : 'border-gray-200/80 shadow-sm'}`}>
              <div className="flex items-center gap-2.5 min-w-0">
                <PriorityBadge priority={inspectItem.priority} showLabel={false} />
                <h3 className="text-[15px] font-bold truncate">{inspectItem.title}</h3>
              </div>
              <button type="button" onClick={() => setInspectItem(null)} className="w-8 h-8 rounded-full bg-gray-100 dark:bg-[#181B26] flex items-center justify-center cursor-pointer">
                <X size={15} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              <div className="flex items-center gap-2">
                <StatusBadge status={inspectItem.status} />
                <Badge color={(CATEGORY_VISUALS[inspectItem.category] || CATEGORY_VISUALS.Infrastructure).badgeColor}>{inspectItem.category}</Badge>
                {inspectItem.tag && <Badge color="slate">{inspectItem.tag}</Badge>}
              </div>
              <p className={`text-[13px] leading-relaxed ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>{inspectItem.description}</p>
              <div className={`p-4 rounded-2xl border space-y-3 text-[12px] ${darkMode ? 'bg-[#161822] border-gray-800' : 'bg-gray-50 border-gray-200/70'}`}>
                <div className="flex justify-between"><span className="text-gray-400">Owner Squad</span><span className="font-semibold">{inspectItem.owner}</span></div>
                <div className="flex justify-between"><span className="text-gray-400">30d Usage</span><span className="font-bold">{inspectItem.usage}</span></div>
                <div className="flex justify-between"><span className="text-gray-400">Attributed Revenue</span><span className="font-bold">{inspectItem.revenue}</span></div>
                <div className="flex justify-between"><span className="text-gray-400">Workspace Adoption</span><span className="font-bold">{inspectItem.adoption ?? 50}%</span></div>
                <div className="flex justify-between"><span className="text-gray-400">Last Updated</span><span>{inspectItem.updatedAt}</span></div>
              </div>
            </div>
            <div className={`px-5 py-4 border-t flex items-center gap-2 ${darkMode ? 'border-gray-800 bg-[#10121A]' : 'border-gray-100 bg-gray-50'}`}>
              <button
                type="button"
                onClick={() => {
                  setEditingItem({ ...inspectItem });
                  setInspectItem(null);
                }}
                className={`flex-1 h-[38px] rounded-full text-[12px] font-bold cursor-pointer ${darkMode ? 'bg-white text-black' : 'bg-black text-white'}`}
              >
                Edit Module
              </button>
              <button
                type="button"
                onClick={() => handleToggle(inspectItem)}
                className="px-4 h-[38px] rounded-full text-[12px] font-semibold border border-gray-200 dark:border-gray-800 cursor-pointer"
              >
                {inspectItem.status === 'published' ? 'Pause' : 'Publish'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm modal-backdrop-animate" onClick={() => setIsModalOpen(false)} />
          <form
            onSubmit={handleCreate}
            className={`relative z-10 w-full max-w-[420px] rounded-[24px] p-6 border shadow-2xl space-y-4 modal-card-animate ${
              darkMode ? 'bg-[#12141C] border-[#222634] text-white' : 'bg-white border-gray-200 text-gray-900'
            }`}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[16px] font-bold">Create Catalog Module</h3>
              <button type="button" onClick={() => setIsModalOpen(false)} className="text-gray-400 cursor-pointer"><X size={16} /></button>
            </div>
            <div className="space-y-3 text-[12px]">
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Module title"
                className={`w-full rounded-xl px-3 py-2 border outline-none ${darkMode ? 'bg-[#161822] border-gray-800' : 'bg-gray-50 border-gray-200'}`}
              />
              <textarea
                rows={2}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Short summary description..."
                className={`w-full rounded-xl px-3 py-2 border outline-none resize-none ${darkMode ? 'bg-[#161822] border-gray-800' : 'bg-gray-50 border-gray-200'}`}
              />
              <FilterSelect
                variant="field"
                align="left"
                darkMode={darkMode}
                value={form.category}
                onChange={(val) => setForm({ ...form, category: val })}
                options={['Infrastructure', 'Payments', 'Analytics', 'Security', 'Automation']}
              />
              <input
                value={form.owner}
                onChange={(e) => setForm({ ...form, owner: e.target.value })}
                placeholder="Owner squad"
                className={`w-full rounded-xl px-3 py-2 border outline-none ${darkMode ? 'bg-[#161822] border-gray-800' : 'bg-gray-50 border-gray-200'}`}
              />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 h-[36px] rounded-full text-xs border border-gray-200 dark:border-gray-800 cursor-pointer">
                Cancel
              </button>
              <button type="submit" className={`px-5 h-[36px] rounded-full text-xs font-bold cursor-pointer ${darkMode ? 'bg-white text-black' : 'bg-black text-white'}`}>
                Save Module
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Modal */}
      {editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm modal-backdrop-animate" onClick={() => setEditingItem(null)} />
          <form
            onSubmit={handleSaveEdit}
            className={`relative z-10 w-full max-w-[420px] rounded-[24px] p-6 border shadow-2xl space-y-4 modal-card-animate ${
              darkMode ? 'bg-[#12141C] border-[#222634] text-white' : 'bg-white border-gray-200 text-gray-900'
            }`}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[16px] font-bold">Edit Catalog Module</h3>
              <button type="button" onClick={() => setEditingItem(null)} className="text-gray-400 cursor-pointer"><X size={16} /></button>
            </div>
            <div className="space-y-3 text-[12px]">
              <input
                required
                value={editingItem.title}
                onChange={(e) => setEditingItem({ ...editingItem, title: e.target.value })}
                className={`w-full rounded-xl px-3 py-2 border outline-none ${darkMode ? 'bg-[#161822] border-gray-800' : 'bg-gray-50 border-gray-200'}`}
              />
              <textarea
                rows={2}
                value={editingItem.description || ''}
                onChange={(e) => setEditingItem({ ...editingItem, description: e.target.value })}
                className={`w-full rounded-xl px-3 py-2 border outline-none resize-none ${darkMode ? 'bg-[#161822] border-gray-800' : 'bg-gray-50 border-gray-200'}`}
              />
              <FilterSelect
                variant="field"
                align="left"
                darkMode={darkMode}
                value={editingItem.category}
                onChange={(val) => setEditingItem({ ...editingItem, category: val })}
                options={['Infrastructure', 'Payments', 'Analytics', 'Security', 'Automation']}
              />
              <input
                value={editingItem.owner}
                onChange={(e) => setEditingItem({ ...editingItem, owner: e.target.value })}
                className={`w-full rounded-xl px-3 py-2 border outline-none ${darkMode ? 'bg-[#161822] border-gray-800' : 'bg-gray-50 border-gray-200'}`}
              />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setEditingItem(null)} className="px-4 h-[36px] rounded-full text-xs border border-gray-200 dark:border-gray-800 cursor-pointer">
                Cancel
              </button>
              <button type="submit" className={`px-5 h-[36px] rounded-full text-xs font-bold cursor-pointer ${darkMode ? 'bg-white text-black' : 'bg-black text-white'}`}>
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmationModal
        isOpen={Boolean(itemToDelete)}
        onClose={() => setItemToDelete(null)}
        onConfirm={() => {
          setCatalogItems((prev) => prev.filter((c) => c.id !== itemToDelete.id));
          triggerToast(`Deleted "${itemToDelete.title}"`, 'warning');
          setItemToDelete(null);
        }}
        title={`Delete "${itemToDelete?.title}"?`}
        description="This removes the item from the template catalog preview."
        confirmText="Delete"
        variant="danger"
        darkMode={darkMode}
      />
    </div>
  );
}
