import React, { useState } from 'react';
import { Bell, Send, CheckCheck, Smartphone } from 'lucide-react';
import { Badge } from '../../ui/Badge';
import { FilterSelect } from '../../ui/FormControls';

export default function NotificationsTab({ darkMode, notifications, setNotifications, triggerToast }) {
  const [title, setTitle] = useState('Scheduled Maintenance Complete');
  const [message, setMessage] = useState('All edge clusters are operating at peak performance with zero downtime.');
  const [audience, setAudience] = useState('All Active Users');

  const handleBroadcast = (e) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;
    const item = {
      id: `ntf-${Date.now()}`,
      title: title.trim(),
      desc: `${message.trim()} (${audience})`,
      time: 'Just now',
      type: 'system',
      category: 'Broadcast',
      priority: 'medium',
      unread: true,
    };
    setNotifications((prev) => [item, ...prev]);
    triggerToast('Notification broadcast queued (UI preview)', 'success');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 animate-tab-in">
      {/* Left: Composer + Mobile Preview */}
      <div className={`lg:col-span-5 rounded-[22px] p-5 border flex flex-col justify-between gap-4 ${darkMode ? 'bg-[#12141C] border-gray-800/80' : 'bg-white border-gray-200/80 shadow-sm'}`}>
        <form onSubmit={handleBroadcast} className="space-y-3.5">
          <div className="flex items-center justify-between">
            <h3 className="text-[15px] font-bold">Compose Broadcast</h3>
            <Badge color="purple" variant="soft">Push & In-App</Badge>
          </div>

          <div className="space-y-1.5 text-[12px]">
            <label className="font-semibold text-gray-400 block">Target Audience</label>
            <FilterSelect
              variant="field"
              align="left"
              darkMode={darkMode}
              value={audience}
              onChange={setAudience}
              options={['All Active Users', 'Enterprise Customers', 'Trial Workspaces']}
            />
          </div>

          <div className="space-y-1.5 text-[12px]">
            <label className="font-semibold text-gray-400">Notification Title</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={`w-full rounded-xl px-3 py-2 border outline-none ${darkMode ? 'bg-[#161822] border-gray-800' : 'bg-gray-50 border-gray-200'}`}
            />
          </div>

          <div className="space-y-1.5 text-[12px]">
            <label className="font-semibold text-gray-400">Message Body</label>
            <textarea
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className={`w-full rounded-xl px-3 py-2 border outline-none resize-none ${darkMode ? 'bg-[#161822] border-gray-800' : 'bg-gray-50 border-gray-200'}`}
            />
          </div>

          {/* Live Push Preview Card */}
          <div className={`p-3.5 rounded-2xl border ${darkMode ? 'bg-[#0C0D12] border-gray-800' : 'bg-gray-50 border-gray-200'}`}>
            <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider font-bold text-gray-400 mb-2">
              <Smartphone size={11} />
              <span>Live Device Preview</span>
            </div>
            <div className={`p-3 rounded-xl border shadow-sm ${darkMode ? 'bg-[#161822] border-gray-800' : 'bg-white border-gray-200/80'}`}>
              <div className="flex items-center justify-between text-[10px] text-gray-400 mb-1">
                <span className="font-bold text-emerald-500">NEXUS ADMIN</span>
                <span>now</span>
              </div>
              <p className="text-[12.5px] font-bold truncate">{title || 'Notification Title'}</p>
              <p className={`text-[11px] line-clamp-2 mt-0.5 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                {message || 'Notification message preview...'}
              </p>
            </div>
          </div>

          <button
            type="submit"
            className={`w-full h-[38px] rounded-full text-[12px] font-bold flex items-center justify-center gap-2 cursor-pointer ${
              darkMode ? 'bg-white text-black hover:bg-gray-200' : 'bg-black text-white hover:bg-neutral-800'
            }`}
          >
            <Send size={13} />
            <span>Send Preview Alert</span>
          </button>
        </form>
      </div>

      {/* Right: Activity Stream */}
      <div className={`lg:col-span-7 rounded-[22px] p-5 border flex flex-col ${darkMode ? 'bg-[#12141C] border-gray-800/80' : 'bg-white border-gray-200/80 shadow-sm'}`}>
        <div className="flex items-center justify-between pb-3.5 mb-3.5 border-b border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-2">
            <Bell size={16} />
            <h3 className="text-[15px] font-bold">Recent Activity & Alert Log</h3>
          </div>
          <button
            type="button"
            onClick={() => {
              setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
              triggerToast('All alerts marked read', 'success');
            }}
            className="text-[11px] font-semibold inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 cursor-pointer"
          >
            <CheckCheck size={13} />
            <span>Mark all read</span>
          </button>
        </div>

        <div className="space-y-2.5">
          {notifications.map((n) => (
            <div
              key={n.id}
              onClick={() => setNotifications((prev) => prev.map((x) => (x.id === n.id ? { ...x, unread: false } : x)))}
              className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-start justify-between gap-3 ${
                n.unread
                  ? darkMode
                    ? 'bg-[#181B26] border-white/15'
                    : 'bg-gray-50 border-black/10'
                  : darkMode
                  ? 'bg-[#161822]/40 border-gray-800/60 opacity-75'
                  : 'bg-white border-gray-100 opacity-75'
              }`}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  {n.unread && <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0" />}
                  <p className="text-[13px] font-bold truncate">{n.title}</p>
                  <Badge color={n.priority === 'high' ? 'red' : 'sky'} variant="soft">{n.category || 'Alert'}</Badge>
                </div>
                <p className={`text-[12px] mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{n.desc}</p>
              </div>
              <span className="text-[10.5px] text-gray-400 shrink-0">{n.time}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
