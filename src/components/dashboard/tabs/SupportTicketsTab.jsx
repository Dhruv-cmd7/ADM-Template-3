import React, { useState, useMemo } from 'react';
import { Send, CheckCircle2, Clock, Inbox, AlertTriangle, RotateCcw } from 'lucide-react';
import TopMetricCard from '../../ui/TopMetricCard';
import { Badge, StatusBadge } from '../../ui/Badge';
import { SegmentedControl } from '../../ui/FormControls';

export default function SupportTicketsTab({ darkMode, tickets, setTickets, triggerToast }) {
  const [selectedId, setSelectedId] = useState(tickets[0]?.id || null);
  const [filter, setFilter] = useState('all');
  const [replyText, setReplyText] = useState('');
  const [repliesByTicket, setRepliesByTicket] = useState({});

  const counts = useMemo(
    () => ({
      all: tickets.length,
      open: tickets.filter((t) => t.status === 'open').length,
      resolved: tickets.filter((t) => t.status === 'resolved').length,
      high: tickets.filter((t) => t.priority === 'high').length,
    }),
    [tickets]
  );

  const filtered = tickets.filter((t) => filter === 'all' || t.status === filter);
  const activeTicket = tickets.find((t) => t.id === selectedId) || filtered[0] || null;

  const handleToggleStatus = (ticket) => {
    const next = ticket.status === 'resolved' ? 'open' : 'resolved';
    setTickets((prev) => prev.map((t) => (t.id === ticket.id ? { ...t, status: next } : t)));
    triggerToast(`Ticket ${ticket.id} marked as ${next}`, 'success');
  };

  const handleSendReply = (e) => {
    e.preventDefault();
    if (!replyText.trim() || !activeTicket) return;
    const msg = {
      id: `rep-${Date.now()}`,
      author: 'Admin Support',
      text: replyText.trim(),
      time: 'Just now',
    };
    setRepliesByTicket((prev) => ({
      ...prev,
      [activeTicket.id]: [...(prev[activeTicket.id] || []), msg],
    }));
    triggerToast(`Reply sent to ${activeTicket.sender}`, 'success');
    setReplyText('');
  };

  const activeReplies = activeTicket ? repliesByTicket[activeTicket.id] || [] : [];

  return (
    <div className="flex flex-col gap-3.5 animate-tab-in">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <TopMetricCard title="Total Tickets" badge={<Badge color="slate">Inbox</Badge>} value={counts.all} trend="All queues" subtext="Support desk" icon={<Inbox size={9} />} darkMode={darkMode} />
        <TopMetricCard title="Open Tickets" badge={<Badge color="amber" dot pulse>Pending</Badge>} value={counts.open} trend="Needs reply" subtext="Active queue" accent="amber" icon={<Clock size={9} />} darkMode={darkMode} />
        <TopMetricCard title="High Priority" badge={<Badge color="red">Urgent</Badge>} value={counts.high} trend="SLA < 1h" subtext="Escalated items" accent="rose" icon={<AlertTriangle size={9} />} darkMode={darkMode} />
        <TopMetricCard title="Resolved" badge={<Badge color="emerald">Closed</Badge>} value={counts.resolved} trend="98% CSAT" subtext="Avg 18m response" accent="emerald" icon={<CheckCircle2 size={9} />} darkMode={darkMode} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 min-h-[480px]">
        {/* Left Inbox */}
        <div className={`lg:col-span-5 rounded-[22px] border flex flex-col overflow-hidden ${darkMode ? 'bg-[#12141C] border-gray-800/80' : 'bg-white border-gray-100 shadow-sm'}`}>
          <div className={`p-3.5 border-b flex items-center justify-between gap-2 ${darkMode ? 'border-gray-800' : 'border-gray-200/80 shadow-sm'}`}>
            <h3 className="text-[14px] font-bold">Support Inbox</h3>
            <SegmentedControl
              value={filter}
              onChange={setFilter}
              darkMode={darkMode}
              options={[
                { id: 'all', label: 'All', count: counts.all },
                { id: 'open', label: 'Open', count: counts.open },
                { id: 'resolved', label: 'Resolved', count: counts.resolved },
              ]}
            />
          </div>

          <div className="flex-1 overflow-y-auto custom-scrollbar p-2.5 space-y-2">
            {filtered.map((t) => {
              const isSelected = activeTicket?.id === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSelectedId(t.id)}
                  className={`w-full text-left p-3.5 rounded-2xl border transition-all cursor-pointer ${
                    isSelected
                      ? darkMode
                        ? 'bg-[#181B26] border-white/25'
                        : 'bg-gray-100 border-black/15'
                      : darkMode
                      ? 'bg-[#161822]/40 border-gray-800/70 hover:bg-[#161822]'
                      : 'bg-gray-50/70 border-gray-100 hover:bg-gray-100/70'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-mono text-[10.5px] font-bold text-gray-400">{t.id}</span>
                    <StatusBadge status={t.status} />
                  </div>
                  <p className="text-[13px] font-bold truncate">{t.subject}</p>
                  <div className="flex items-center justify-between text-[11px] text-gray-400 mt-1.5">
                    <span>{t.sender}</span>
                    <span className="flex items-center gap-1"><Clock size={10} /> {t.createdAt}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Detail Thread */}
        <div className={`lg:col-span-7 rounded-[22px] border flex flex-col justify-between overflow-hidden ${darkMode ? 'bg-[#12141C] border-gray-800/80' : 'bg-white border-gray-100 shadow-sm'}`}>
          {activeTicket ? (
            <>
              <div className={`p-5 border-b flex flex-wrap items-center justify-between gap-3 ${darkMode ? 'border-gray-800' : 'border-gray-200/80 shadow-sm'}`}>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono text-[11px] font-bold text-gray-400">{activeTicket.id}</span>
                    <Badge color={activeTicket.priority === 'high' ? 'red' : 'amber'} variant="soft">
                      {activeTicket.priority} priority
                    </Badge>
                    <Badge color="sky" variant="soft">{activeTicket.category}</Badge>
                  </div>
                  <h3 className="text-[16px] font-bold">{activeTicket.subject}</h3>
                  <p className="text-[11.5px] text-gray-400 mt-0.5">
                    From {activeTicket.sender} ({activeTicket.email})
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggleStatus(activeTicket)}
                  className={`h-[34px] px-3.5 rounded-full text-[11.5px] font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                    activeTicket.status === 'resolved'
                      ? darkMode
                        ? 'bg-[#181B26] border border-gray-700 text-gray-200'
                        : 'bg-gray-100 text-gray-800'
                      : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                  }`}
                >
                  {activeTicket.status === 'resolved' ? <RotateCcw size={12} /> : <CheckCircle2 size={13} />}
                  <span>{activeTicket.status === 'resolved' ? 'Reopen Ticket' : 'Mark Resolved'}</span>
                </button>
              </div>

              <div className="flex-1 p-5 space-y-3 overflow-y-auto custom-scrollbar">
                <div className={`p-4 rounded-2xl border text-[13px] leading-relaxed ${darkMode ? 'bg-[#161822] border-gray-800 text-gray-200' : 'bg-gray-50 border-gray-200/70 text-gray-800'}`}>
                  <div className="flex items-center justify-between text-[10.5px] text-gray-400 mb-1.5">
                    <span className="font-bold">{activeTicket.sender}</span>
                    <span>{activeTicket.createdAt}</span>
                  </div>
                  {activeTicket.message}
                </div>

                {activeReplies.map((rep) => (
                  <div
                    key={rep.id}
                    className={`p-4 rounded-2xl border text-[13px] leading-relaxed ml-6 ${
                      darkMode ? 'bg-emerald-950/25 border-emerald-500/25 text-emerald-100' : 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10.5px] opacity-70 mb-1">
                      <span className="font-bold">{rep.author}</span>
                      <span>{rep.time}</span>
                    </div>
                    {rep.text}
                  </div>
                ))}
              </div>

              <form onSubmit={handleSendReply} className={`p-4 border-t flex items-center gap-2 ${darkMode ? 'border-gray-800 bg-[#10121A]' : 'border-gray-100 bg-gray-50'}`}>
                <input
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder={`Reply to ${activeTicket.sender}...`}
                  className={`flex-1 h-[38px] rounded-full px-4 text-[12px] border outline-none ${
                    darkMode ? 'bg-[#161822] border-gray-800 text-white' : 'bg-white border-gray-200 text-gray-900'
                  }`}
                />
                <button
                  type="submit"
                  className={`h-[38px] px-4 rounded-full text-[12px] font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                    darkMode ? 'bg-white text-black' : 'bg-black text-white'
                  }`}
                >
                  <Send size={12} />
                  <span>Send</span>
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-xs text-gray-400">Select a ticket to inspect.</div>
          )}
        </div>
      </div>
    </div>
  );
}
