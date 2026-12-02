import React, { useState } from 'react';
import { Sparkles, ShieldAlert, CheckCircle2, Info } from 'lucide-react';
import {
  Badge,
  StatusBadge,
  PlanBadge,
  RoleBadge,
  PermissionBadge,
  PriorityBadge,
  PromoCodeBadge,
  StaffAvatar,
  AutoGenerateBadgeButton,
} from '../../ui/Badge';
import { ToggleSwitch, SegmentedControl } from '../../ui/FormControls';
import TopMetricCard from '../../ui/TopMetricCard';
import RippleWaveLoader from '../../ui/RippleWaveLoader';
import InteractiveHoverButton from '../../ui/interactive-hover-button';
import EmptyState from '../../common/EmptyState';
import ErrorState from '../../common/ErrorState';
import ConfirmationModal from '../modals/ConfirmationModal';

export default function UIKitTab({ darkMode, triggerToast }) {
  const [modalVariant, setModalVariant] = useState(null);
  const [generated, setGenerated] = useState(false);
  const [toggleA, setToggleA] = useState(true);
  const [toggleB, setToggleB] = useState(false);
  const [seg, setSeg] = useState('all');

  return (
    <div className="flex flex-col gap-4 animate-tab-in">
      <div className={`rounded-[22px] p-5 border ${darkMode ? 'bg-[#12141C] border-gray-800/80' : 'bg-white border-gray-100 shadow-sm'}`}>
        <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
          <div>
            <h2 className="text-[16px] font-bold">Design System & Component Kit</h2>
            <p className="text-[12px] text-gray-400">
              All reusable UI primitives included in this template for copy-paste into future projects.
            </p>
          </div>
          <Badge color="purple" variant="soft" icon={<Sparkles size={10} />}>Template Kit v2.0</Badge>
        </div>

        <div className="space-y-4 pt-3 border-t border-gray-100 dark:border-gray-800/80">
          <div>
            <h4 className="text-[11px] uppercase tracking-wider font-bold text-gray-400 mb-2">Status & Plan Pills</h4>
            <div className="flex flex-wrap gap-2">
              <StatusBadge status="active" />
              <StatusBadge status="published" />
              <StatusBadge status="review" />
              <StatusBadge status="draft" />
              <StatusBadge status="paused" />
              <StatusBadge status="suspended" />
              <PlanBadge plan="Enterprise Suite" />
              <PlanBadge plan="Growth Pro" />
              <PlanBadge plan="Starter Plan" />
              <PromoCodeBadge code="SAVE25" />
            </div>
          </div>

          <div>
            <h4 className="text-[11px] uppercase tracking-wider font-bold text-gray-400 mb-2">RBAC Roles, Permissions & Controls</h4>
            <div className="flex flex-wrap items-center gap-2">
              <RoleBadge role="admin" />
              <RoleBadge role="editor" />
              <RoleBadge role="finance" />
              <RoleBadge role="support" />
              <PermissionBadge permission="all" />
              <PermissionBadge permission="analytics" />
              <PermissionBadge permission="finance" />
              <PriorityBadge priority={1} />
              <PriorityBadge priority={2} />
              <StaffAvatar name="Alex Morgan" role="admin" />
              <StaffAvatar name="Jordan Lee" role="editor" />
              <AutoGenerateBadgeButton
                isGenerated={generated}
                onClick={() => {
                  setGenerated(true);
                  setTimeout(() => setGenerated(false), 1600);
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* KPI Card Variants */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <TopMetricCard title="Emerald Accent" badge={<Badge color="emerald" dot pulse>Live</Badge>} value="$48,200" trend="+14.2%" subtext="Monthly run rate" accent="emerald" darkMode={darkMode} />
        <TopMetricCard title="Purple Accent" badge={<Badge color="purple">Pro</Badge>} value="1,284" trend="+9.4%" subtext="Active seats" accent="purple" darkMode={darkMode} />
        <TopMetricCard title="Sky Accent" badge={<Badge color="sky">API</Badge>} value="99.98%" trend="+0.02%" subtext="SLA uptime" accent="sky" darkMode={darkMode} />
        <TopMetricCard title="Amber Accent" badge={<Badge color="amber">Queue</Badge>} value="14 ms" trend="-4 ms" subtext="Edge latency" accent="amber" darkMode={darkMode} />
      </div>

      {/* Form Controls & Interactive Triggers */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
        <div className={`rounded-[22px] p-5 border space-y-4 ${darkMode ? 'bg-[#12141C] border-gray-800/80' : 'bg-white border-gray-100 shadow-sm'}`}>
          <h3 className="text-[14px] font-bold">Segmented Controls & Toggle Switches</h3>
          <SegmentedControl
            value={seg}
            onChange={setSeg}
            darkMode={darkMode}
            options={[
              { id: 'all', label: 'All Items', count: 24 },
              { id: 'active', label: 'Active', count: 18 },
              { id: 'archived', label: 'Archived', count: 6 },
            ]}
          />
          <div className="space-y-3 pt-2">
            <ToggleSwitch checked={toggleA} onChange={setToggleA} label="Real-time Telemetry" description="Stream live metric deltas" darkMode={darkMode} />
            <ToggleSwitch checked={toggleB} onChange={setToggleB} label="Maintenance Banner" description="Display read-only notice" darkMode={darkMode} />
          </div>
        </div>

        <div className={`rounded-[22px] p-5 border space-y-4 ${darkMode ? 'bg-[#12141C] border-gray-800/80' : 'bg-white border-gray-100 shadow-sm'}`}>
          <h3 className="text-[14px] font-bold">Toasts, Executive Modals & Wave Loaders</h3>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => triggerToast('Operation completed cleanly', 'success')} className="px-3 py-1.5 rounded-full text-[11px] font-semibold bg-emerald-600 text-white inline-flex items-center gap-1 cursor-pointer">
              <CheckCircle2 size={12} /> Success Toast
            </button>
            <button type="button" onClick={() => triggerToast('Check configuration details', 'warning')} className="px-3 py-1.5 rounded-full text-[11px] font-semibold bg-amber-500 text-black inline-flex items-center gap-1 cursor-pointer">
              <ShieldAlert size={12} /> Warning Toast
            </button>
            <button type="button" onClick={() => triggerToast('Synced workspace metadata', 'info')} className="px-3 py-1.5 rounded-full text-[11px] font-semibold bg-sky-600 text-white inline-flex items-center gap-1 cursor-pointer">
              <Info size={12} /> Info Toast
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {['danger', 'warning', 'info', 'success'].map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setModalVariant(v)}
                className={`px-3 py-1.5 rounded-full text-[11px] font-semibold border capitalize cursor-pointer ${
                  darkMode ? 'bg-[#181B26] border-gray-800 hover:border-gray-600' : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                }`}
              >
                {v} Modal
              </button>
            ))}
          </div>
          <div className="flex items-center justify-between gap-4 pt-2 border-t border-gray-100 dark:border-gray-800">
            <RippleWaveLoader color={darkMode ? '#ffffff' : '#111111'} height="22px" bars={5} />
            <div className="w-[210px]">
              <InteractiveHoverButton
                text="Primary Action"
                variant={darkMode ? 'dark' : 'light'}
                onClick={() => triggerToast('Interactive hover button triggered!', 'info')}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Empty & Error States Showcase */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
        <EmptyState
          darkMode={darkMode}
          title="Reusable Empty State"
          description="Drop this into any list, table, or drawer when no records match."
          actionLabel="Create Sample"
          onAction={() => triggerToast('Empty state action clicked', 'info')}
        />
        <ErrorState
          darkMode={darkMode}
          title="Reusable Error State"
          message="Graceful retry UI card for network or validation failures."
          onRetry={() => triggerToast('Retried sample fetch', 'success')}
        />
      </div>

      <ConfirmationModal
        isOpen={Boolean(modalVariant)}
        onClose={() => setModalVariant(null)}
        onConfirm={() => {
          triggerToast(`Confirmed ${modalVariant} modal action`, 'success');
          setModalVariant(null);
        }}
        title={`Sample ${modalVariant || ''} Dialog`}
        description="Executive capsule dialog with solid pastel emblems and crisp typography."
        variant={modalVariant || 'info'}
        darkMode={darkMode}
      />
    </div>
  );
}
