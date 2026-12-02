import React, { useState, useEffect, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Search, X, ArrowRight, CornerDownLeft, History, Users, FolderKanban } from 'lucide-react';
import { sidebarMenuItems } from './Sidebar';
import { BRAND_CONFIG } from '../../../config/brand';

const RECENT_SEARCHES_KEY = `${BRAND_CONFIG.storagePrefix}recent_searches`;

export default function GlobalSearchPalette({
  isOpen,
  onClose,
  darkMode,
  searchQuery,
  setSearchQuery,
  setActiveSide,
  users = [],
  catalogItems = [],
  triggerToast,
}) {
  const [inputValue, setInputValue] = useState(searchQuery || '');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [recentSearches, setRecentSearches] = useState(() => {
    try {
      const raw = localStorage.getItem(RECENT_SEARCHES_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setInputValue(searchQuery || '');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [isOpen, searchQuery]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const results = useMemo(() => {
    const q = inputValue.trim().toLowerCase();
    const list = [];

    sidebarMenuItems.forEach((mod) => {
      if (!q || mod.label.toLowerCase().includes(q)) {
        list.push({
          id: `mod-${mod.tabIndex}`,
          group: 'Navigation Modules',
          title: mod.label,
          subtitle: 'Jump to section',
          icon: mod.icon,
          onSelect: () => {
            setActiveSide(mod.tabIndex);
            onClose();
          },
        });
      }
    });

    if (q) {
      users
        .filter((u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || u.company.toLowerCase().includes(q))
        .slice(0, 4)
        .forEach((u) => {
          list.push({
            id: `usr-${u.id}`,
            group: 'Users Directory',
            title: u.name,
            subtitle: `${u.company} • ${u.plan}`,
            icon: <Users size={15} />,
            onSelect: () => {
              setSearchQuery(u.name);
              setActiveSide(3);
              onClose();
              triggerToast?.(`Filtered directory to ${u.name}`);
            },
          });
        });

      catalogItems
        .filter((c) => c.title.toLowerCase().includes(q) || c.category.toLowerCase().includes(q))
        .slice(0, 4)
        .forEach((c) => {
          list.push({
            id: `cat-${c.id}`,
            group: 'Projects & Catalog',
            title: c.title,
            subtitle: `${c.category} • ${c.usage}`,
            icon: <FolderKanban size={15} />,
            onSelect: () => {
              setSearchQuery(c.title);
              setActiveSide(2);
              onClose();
            },
          });
        });
    }

    return list.slice(0, 10);
  }, [inputValue, users, catalogItems, setActiveSide, setSearchQuery, onClose, triggerToast]);

  const handleCommitSearch = (term) => {
    const clean = String(term || '').trim();
    if (!clean) return;
    const next = [clean, ...recentSearches.filter((r) => r.toLowerCase() !== clean.toLowerCase())].slice(0, 5);
    setRecentSearches(next);
    try {
      localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(next));
    } catch {}
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (results.length ? (prev + 1) % results.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (results.length ? (prev - 1 + results.length) % results.length : 0));
    } else if (e.key === 'Enter' && results[selectedIndex]) {
      e.preventDefault();
      handleCommitSearch(inputValue);
      results[selectedIndex].onSelect();
    }
  };

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-[9998] flex items-start justify-center pt-[10vh] px-4">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm modal-backdrop-animate" onClick={onClose} />
      <div
        className={`relative z-10 w-full max-w-[560px] rounded-[24px] border shadow-2xl overflow-hidden modal-card-animate ${
          darkMode ? 'bg-[#12141C] border-[#222634] text-white' : 'bg-white border-gray-200 text-gray-900'
        }`}
      >
        <div className={`flex items-center gap-3 px-4 py-3.5 border-b ${darkMode ? 'border-[#222634]' : 'border-gray-100'}`}>
          <Search size={17} className="text-gray-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={(e) => {
              setInputValue(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Search modules, users, projects..."
            className="flex-1 bg-transparent text-[13.5px] font-medium outline-none placeholder:text-gray-400"
          />
          {inputValue && (
            <button
              type="button"
              onClick={() => {
                setInputValue('');
                setSearchQuery('');
              }}
              className="p-1 rounded-full text-gray-400 hover:text-gray-600 dark:hover:text-white cursor-pointer"
            >
              <X size={14} />
            </button>
          )}
          <kbd
            className={`hidden sm:inline-flex px-2 py-0.5 rounded-md text-[10px] font-mono border ${
              darkMode ? 'bg-[#181B26] border-[#222634] text-gray-400' : 'bg-gray-100 border-gray-200 text-gray-500'
            }`}
          >
            ESC
          </kbd>
        </div>

        <div className="max-h-[360px] overflow-y-auto custom-scrollbar p-2 space-y-1">
          {!inputValue && recentSearches.length > 0 && (
            <div className="px-2 py-1.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5 flex items-center gap-1">
                <History size={11} />
                <span>Recent Searches</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {recentSearches.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => setInputValue(term)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-medium border cursor-pointer transition-colors ${
                      darkMode
                        ? 'bg-[#181B26] border-[#222634] text-gray-300 hover:text-white'
                        : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.length === 0 ? (
            <div className="py-10 text-center text-xs text-gray-400">No matching modules or records found.</div>
          ) : (
            results.map((item, idx) => {
              const active = idx === selectedIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setSelectedIndex(idx)}
                  onClick={() => {
                    handleCommitSearch(inputValue);
                    item.onSelect();
                  }}
                  className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left transition-colors cursor-pointer ${
                    active
                      ? darkMode
                        ? 'bg-[#181B26] text-white'
                        : 'bg-gray-100 text-gray-900'
                      : darkMode
                      ? 'text-gray-300 hover:bg-[#161822]'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border ${
                        darkMode ? 'bg-[#161822] border-[#222634] text-gray-300' : 'bg-white border-gray-200 text-gray-700'
                      }`}
                    >
                      {item.icon}
                    </div>
                    <div className="min-w-0">
                      <p className="text-[12.5px] font-semibold truncate">{item.title}</p>
                      <p className="text-[11px] text-gray-400 truncate">
                        {item.group} • {item.subtitle}
                      </p>
                    </div>
                  </div>
                  <ArrowRight size={13} className={`shrink-0 transition-opacity ${active ? 'opacity-100' : 'opacity-0'}`} />
                </button>
              );
            })
          )}
        </div>

        <div
          className={`px-4 py-2.5 border-t flex items-center justify-between text-[10.5px] text-gray-400 ${
            darkMode ? 'border-[#222634] bg-[#10121A]' : 'border-gray-100 bg-gray-50/70'
          }`}
        >
          <span className="flex items-center gap-1.5">
            <CornerDownLeft size={11} />
            <span>Enter to jump</span>
          </span>
          <span>Ctrl+K / / to toggle</span>
        </div>
      </div>
    </div>,
    document.body
  );
}
