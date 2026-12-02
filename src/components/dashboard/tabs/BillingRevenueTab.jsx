import React, { useState, useMemo } from 'react';
import { CreditCard, DollarSign, RefreshCw, TrendingUp, Check, X, Download, Edit2 } from 'lucide-react';
import TopMetricCard from '../../ui/TopMetricCard';
import { Badge, PlanBadge, StatusBadge } from '../../ui/Badge';
import RevenueTimeline from '../RevenueTimeline';
import { INITIAL_TRANSACTIONS, MOCK_REVENUE_PURCHASES } from '../../../data/mockData';
import { formatCurrency } from '../../../config/brand';

const INITIAL_PLANS = [
  {
    id: 'plan-starter',
    name: 'Starter Plan',
    price: 190,
    cycle: '/month',
    badge: 'Entry Tier',
    badgeColor: 'sky',
    subscribers: '937',
    features: ['Up to 5 Team Seats', '100k API Events / mo', 'Email Support'],
  },
  {
    id: 'plan-growth',
    name: 'Growth Pro',
    price: 490,
    cycle: '/month',
    badge: 'Most Popular',
    badgeColor: 'emerald',
    subscribers: '1,591',
    features: ['Up to 25 Team Seats', '1M API Events / mo', 'Priority Queue & Webhooks'],
  },
  {
    id: 'plan-enterprise',
    name: 'Enterprise Suite',
    price: 2490,
    cycle: '/month',
    badge: 'Best Value',
    badgeColor: 'purple',
    subscribers: '2,152',
    features: ['Unlimited Seats & SSO', 'Dedicated Edge Cluster', '24/7 SLA & Audit Exports'],
  },
];

export default function BillingRevenueTab({ darkMode, triggerToast }) {
  const [statusFilter, setStatusFilter] = useState('all');
  const [plans, setPlans] = useState(INITIAL_PLANS);
  const [editingPlan, setEditingPlan] = useState(null);
  const [selectedInvoice, setSelectedInvoice] = useState(null);

  const filtered = useMemo(() => {
    return INITIAL_TRANSACTIONS.filter((t) => statusFilter === 'all' || t.status === statusFilter);
  }, [statusFilter]);

  const handleSavePlan = (e) => {
    e.preventDefault();
    if (!editingPlan) return;
    setPlans((prev) => prev.map((p) => (p.id === editingPlan.id ? editingPlan : p)));
    triggerToast(`Updated ${editingPlan.name} pricing`, 'success');
    setEditingPlan(null);
  };

  return (
    <div className="flex flex-col gap-4 animate-tab-in">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <TopMetricCard title="Monthly Recurring (MRR)" badge={<Badge color="emerald" variant="soft" dot pulse>Live</Badge>} value="$118,940" trend="+22.4%" subtext="vs last month" icon={<DollarSign size={9} />} darkMode={darkMode} />
        <TopMetricCard title="Annual Run Rate (ARR)" badge={<Badge color="purple" variant="soft">Projected</Badge>} value="$1.42M" trend="+31.5%" subtext="Net expansion" accent="purple" icon={<TrendingUp size={9} />} darkMode={darkMode} />
        <TopMetricCard title="Avg Invoice Value" badge={<Badge color="sky" variant="soft">ARPPU</Badge>} value="$1,430" trend="+$120" subtext="Enterprise weighted" accent="sky" icon={<CreditCard size={9} />} darkMode={darkMode} />
        <TopMetricCard title="Net Retention" badge={<Badge color="amber" variant="soft">Healthy</Badge>} value="114.2%" trend="+2.1%" subtext="Low churn < 1.5%" accent="amber" icon={<RefreshCw size={9} />} darkMode={darkMode} />
      </div>

      {/* Subscription Plan Tiers */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {plans.map((plan) => (
          <div
            key={plan.id}
            className={`rounded-[22px] p-5 border flex flex-col justify-between gap-4 transition-all hover:shadow-md ${
              darkMode ? 'bg-[#12141C] border-gray-800/80 hover:border-gray-700' : 'bg-white border-gray-100 hover:border-gray-200'
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <Badge color={plan.badgeColor} variant="soft">{plan.badge}</Badge>
                <button
                  type="button"
                  onClick={() => setEditingPlan({ ...plan })}
                  className={`w-7 h-7 rounded-full border flex items-center justify-center cursor-pointer ${
                    darkMode ? 'border-gray-800 bg-[#181B26] text-gray-300 hover:text-white' : 'border-gray-200 bg-gray-50 text-gray-600 hover:text-black'
                  }`}
                  title="Edit Plan"
                >
                  <Edit2 size={11} />
                </button>
              </div>
              <h3 className="text-[15px] font-bold">{plan.name}</h3>
              <div className="mt-2 flex items-baseline gap-1">
                <span className="text-[28px] font-extrabold tracking-tight tabular-nums">{formatCurrency(plan.price)}</span>
                <span className="text-xs text-gray-400">{plan.cycle}</span>
              </div>
              <ul className="mt-4 space-y-2 text-[12px]">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-gray-500 dark:text-gray-300">
                    <span className="w-4 h-4 rounded-full bg-emerald-500/15 text-emerald-500 flex items-center justify-center shrink-0">
                      <Check size={10} strokeWidth={2.8} />
                    </span>
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className={`pt-3 border-t flex items-center justify-between text-[11px] ${darkMode ? 'border-gray-800 text-gray-400' : 'border-gray-100 text-gray-500'}`}>
              <span>Active Workspaces</span>
              <span className="font-bold text-foreground">{plan.subscribers}</span>
            </div>
          </div>
        ))}
      </div>

      <RevenueTimeline title="Net Settlement & Invoice Flow" purchases={MOCK_REVENUE_PURCHASES} darkMode={darkMode} className="min-h-[340px]" />

      {/* Invoices Table */}
      <div className={`rounded-[16px] border overflow-hidden ${darkMode ? 'bg-[#12141C] border-gray-800/80' : 'bg-white border-gray-200/70 shadow-sm'}`}>
        <div className={`px-5 py-3.5 border-b flex flex-wrap items-center justify-between gap-2 ${darkMode ? 'border-gray-800' : 'border-gray-200/80 shadow-sm'}`}>
          <div className="flex items-center gap-2">
            <h3 className="text-[14px] font-bold">Recent Invoices & Transactions</h3>
            <Badge color="slate" variant="soft">{filtered.length} Records</Badge>
          </div>
          <div className="flex items-center gap-1.5">
            {['all', 'paid', 'review', 'refunded'].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStatusFilter(s)}
                className={`px-3 py-1 rounded-full text-[11px] font-semibold capitalize cursor-pointer transition-colors ${
                  statusFilter === s
                    ? darkMode
                      ? 'bg-white text-black'
                      : 'bg-black text-white'
                    : darkMode
                    ? 'bg-[#181B26] text-gray-400 hover:text-white'
                    : 'bg-gray-100 text-gray-600 hover:text-black'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[11.5px]">
            <thead>
              <tr className={`text-[10px] uppercase tracking-wider font-bold border-b ${darkMode ? 'bg-[#161822] border-gray-800 text-gray-400' : 'bg-gray-50 border-gray-100 text-gray-500'}`}>
                <th className="py-2.5 px-4">Invoice ID</th>
                <th className="py-2.5 px-4">Customer</th>
                <th className="py-2.5 px-4">Plan</th>
                <th className="py-2.5 px-4">Method</th>
                <th className="py-2.5 px-4">Status</th>
                <th className="py-2.5 px-4 text-right">Amount</th>
                <th className="py-2.5 px-4 text-right">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.04] dark:divide-white/[0.05]">
              {filtered.map((txn) => (
                <tr
                  key={txn.id}
                  onClick={() => setSelectedInvoice(txn)}
                  className={`cursor-pointer transition-colors h-[46px] ${darkMode ? 'hover:bg-[#181B26]' : 'hover:bg-gray-50/80'}`}
                >
                  <td className="py-2 px-4 font-mono text-[11px] font-bold">{txn.id}</td>
                  <td className="py-2 px-4">
                    <p className="font-semibold">{txn.customer}</p>
                    <p className="text-[10.5px] text-gray-400">{txn.company}</p>
                  </td>
                  <td className="py-2 px-4"><PlanBadge plan={txn.plan} /></td>
                  <td className="py-2 px-4 text-gray-400">{txn.method}</td>
                  <td className="py-2 px-4"><StatusBadge status={txn.status} /></td>
                  <td className="py-2 px-4 text-right font-bold tabular-nums">{formatCurrency(txn.amount)}</td>
                  <td className="py-2 px-4 text-right text-[11px] text-gray-400">{txn.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invoice Receipt Modal */}
      {selectedInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm modal-backdrop-animate" onClick={() => setSelectedInvoice(null)} />
          <div className={`relative z-10 w-full max-w-[400px] rounded-[24px] p-6 border shadow-2xl space-y-4 modal-card-animate ${darkMode ? 'bg-[#12141C] border-[#222634] text-white' : 'bg-white border-gray-200 text-gray-900'}`}>
            <div className="flex items-center justify-between">
              <div>
                <span className="font-mono text-[11px] text-gray-400">{selectedInvoice.id}</span>
                <h3 className="text-[16px] font-bold">Invoice Receipt</h3>
              </div>
              <button type="button" onClick={() => setSelectedInvoice(null)} className="text-gray-400 cursor-pointer"><X size={16} /></button>
            </div>
            <div className={`p-4 rounded-2xl border space-y-2.5 text-[12px] ${darkMode ? 'bg-[#161822] border-gray-800' : 'bg-gray-50 border-gray-200/70'}`}>
              <div className="flex justify-between"><span className="text-gray-400">Customer</span><span className="font-semibold">{selectedInvoice.customer}</span></div>
              <div className="flex justify-between"><span className="text-gray-400">Company</span><span className="font-semibold">{selectedInvoice.company}</span></div>
              <div className="flex justify-between"><span className="text-gray-400">Plan</span><PlanBadge plan={selectedInvoice.plan} /></div>
              <div className="flex justify-between"><span className="text-gray-400">Method</span><span>{selectedInvoice.method}</span></div>
              <div className="flex justify-between"><span className="text-gray-400">Status</span><StatusBadge status={selectedInvoice.status} /></div>
              <div className="pt-2 border-t border-gray-500/15 flex justify-between items-center">
                <span className="font-bold">Total</span>
                <span className="text-[18px] font-extrabold">{formatCurrency(selectedInvoice.amount)}</span>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setSelectedInvoice(null)} className="px-4 h-[36px] rounded-full text-xs border border-gray-200 dark:border-gray-800 cursor-pointer">
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  triggerToast(`Downloaded ${selectedInvoice.id}.pdf (UI preview)`, 'success');
                  setSelectedInvoice(null);
                }}
                className={`px-5 h-[36px] rounded-full text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${darkMode ? 'bg-white text-black' : 'bg-black text-white'}`}
              >
                <Download size={12} />
                <span>Download PDF</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Plan Modal */}
      {editingPlan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm modal-backdrop-animate" onClick={() => setEditingPlan(null)} />
          <form onSubmit={handleSavePlan} className={`relative z-10 w-full max-w-[380px] rounded-[24px] p-6 border shadow-2xl space-y-4 modal-card-animate ${darkMode ? 'bg-[#12141C] border-[#222634] text-white' : 'bg-white border-gray-200 text-gray-900'}`}>
            <div className="flex items-center justify-between">
              <h3 className="text-[16px] font-bold">Edit Plan Pricing</h3>
              <button type="button" onClick={() => setEditingPlan(null)} className="text-gray-400 cursor-pointer"><X size={16} /></button>
            </div>
            <div className="space-y-3 text-[12px]">
              <input
                required
                value={editingPlan.name}
                onChange={(e) => setEditingPlan({ ...editingPlan, name: e.target.value })}
                className={`w-full rounded-xl px-3 py-2 border outline-none ${darkMode ? 'bg-[#161822] border-gray-800' : 'bg-gray-50 border-gray-200'}`}
              />
              <input
                type="number"
                required
                value={editingPlan.price}
                onChange={(e) => setEditingPlan({ ...editingPlan, price: Number(e.target.value) })}
                className={`w-full rounded-xl px-3 py-2 border outline-none ${darkMode ? 'bg-[#161822] border-gray-800' : 'bg-gray-50 border-gray-200'}`}
              />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setEditingPlan(null)} className="px-4 h-[36px] rounded-full text-xs border border-gray-200 dark:border-gray-800 cursor-pointer">
                Cancel
              </button>
              <button type="submit" className={`px-5 h-[36px] rounded-full text-xs font-bold cursor-pointer ${darkMode ? 'bg-white text-black' : 'bg-black text-white'}`}>
                Save Plan
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
