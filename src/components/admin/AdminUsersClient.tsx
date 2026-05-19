'use client';

import { useState } from 'react';

type UserStatus = 'active' | 'suspended' | 'pending';

interface User {
  id: string;
  name: string;
  email: string;
  joinDate: string;
  status: UserStatus;
  bookings: number;
  lastLogin: string;
}

const STATUS_CONFIG: Record<UserStatus, { label: string; color: string; bg: string }> = {
  active:    { label: '有効', color: 'text-emerald-700', bg: 'bg-emerald-100' },
  suspended: { label: '停止中', color: 'text-red-600', bg: 'bg-red-100' },
  pending:   { label: '認証待ち', color: 'text-amber-600', bg: 'bg-amber-100' },
};

export function AdminUsersClient({ users: initialUsers }: { users: User[] }) {
  const [users, setUsers] = useState(initialUsers);
  const [filter, setFilter] = useState<UserStatus | ''>('');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [toast, setToast] = useState('');

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const updateStatus = (id: string, status: UserStatus) => {
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, status } : u)));
    showToast(`ステータスを「${STATUS_CONFIG[status].label}」に変更しました`);
  };

  const bulkUpdate = (status: UserStatus) => {
    setUsers((prev) => prev.map((u) => (selected.has(u.id) ? { ...u, status } : u)));
    showToast(`${selected.size}名のステータスを「${STATUS_CONFIG[status].label}」に変更しました`);
    setSelected(new Set());
  };

  const filtered = users.filter((u) => {
    if (filter && u.status !== filter) return false;
    if (query && !u.name.includes(query) && !u.email.includes(query)) return false;
    return true;
  });

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  return (
    <div>
      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 right-6 bg-slate-800 text-white text-sm px-5 py-3 rounded-xl shadow-xl z-50 flex items-center gap-2">
          <span>✅</span> {toast}
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-100 p-4 mb-4 flex flex-wrap gap-3 items-center">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="名前・メールで検索…"
          className="border border-slate-200 rounded-xl px-4 py-2 text-sm text-slate-700 focus:outline-none focus:border-blue-400 flex-1 min-w-48"
        />
        <div className="flex gap-2">
          {([['', 'すべて'], ['active', '有効'], ['suspended', '停止中'], ['pending', '認証待ち']] as const).map(([val, label]) => (
            <button
              key={val}
              onClick={() => setFilter(val)}
              className={`text-xs px-3 py-1.5 rounded-full border font-semibold transition-all ${
                filter === val
                  ? 'bg-slate-800 text-white border-slate-800'
                  : 'bg-white text-slate-500 border-slate-200 hover:border-slate-300'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Bulk actions */}
      {selected.size > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-2xl px-4 py-3 mb-4 flex items-center gap-3">
          <span className="text-sm font-semibold text-blue-800">{selected.size}名を選択中</span>
          <button onClick={() => bulkUpdate('active')} className="text-xs bg-emerald-600 text-white px-3 py-1.5 rounded-lg hover:bg-emerald-700 transition-colors">有効化</button>
          <button onClick={() => bulkUpdate('suspended')} className="text-xs bg-red-600 text-white px-3 py-1.5 rounded-lg hover:bg-red-700 transition-colors">停止</button>
          <button onClick={() => setSelected(new Set())} className="text-xs text-blue-600 hover:underline ml-auto">解除</button>
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 text-left border-b border-slate-100">
                <th className="px-4 py-3 w-10">
                  <input
                    type="checkbox"
                    className="rounded"
                    checked={selected.size === filtered.length && filtered.length > 0}
                    onChange={(e) => setSelected(e.target.checked ? new Set(filtered.map((u) => u.id)) : new Set())}
                  />
                </th>
                <th className="px-4 py-3 text-xs font-semibold text-slate-500">ユーザー</th>
                <th className="px-4 py-3 text-xs font-semibold text-slate-500">メール</th>
                <th className="px-4 py-3 text-xs font-semibold text-slate-500">登録日</th>
                <th className="px-4 py-3 text-xs font-semibold text-slate-500">最終ログイン</th>
                <th className="px-4 py-3 text-xs font-semibold text-slate-500 text-center">予約数</th>
                <th className="px-4 py-3 text-xs font-semibold text-slate-500">状態</th>
                <th className="px-4 py-3 text-xs font-semibold text-slate-500">操作</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((user) => {
                const cfg = STATUS_CONFIG[user.status];
                return (
                  <tr key={user.id} className="border-t border-slate-50 hover:bg-slate-50/50 transition-colors">
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        className="rounded"
                        checked={selected.has(user.id)}
                        onChange={() => toggleSelect(user.id)}
                      />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-violet-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                          {user.name.charAt(0)}
                        </div>
                        <span className="font-medium text-slate-700 text-xs">{user.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-500 text-xs">{user.email}</td>
                    <td className="px-4 py-3 text-slate-500 text-xs">{user.joinDate}</td>
                    <td className="px-4 py-3 text-slate-500 text-xs">{user.lastLogin}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={`text-xs font-bold ${user.bookings > 0 ? 'text-blue-600' : 'text-slate-400'}`}>
                        {user.bookings}件
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${cfg.bg} ${cfg.color}`}>
                        {cfg.label}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        {user.status !== 'active' && (
                          <button onClick={() => updateStatus(user.id, 'active')}
                            className="text-xs text-emerald-600 hover:bg-emerald-50 px-2 py-1 rounded-lg transition-colors border border-emerald-200">
                            有効化
                          </button>
                        )}
                        {user.status !== 'suspended' && (
                          <button onClick={() => updateStatus(user.id, 'suspended')}
                            className="text-xs text-red-600 hover:bg-red-50 px-2 py-1 rounded-lg transition-colors border border-red-200">
                            停止
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <div className="text-center py-12 text-slate-400 text-sm">条件に一致するユーザーが見つかりません</div>
        )}
      </div>

      <p className="text-xs text-slate-400 mt-3 text-right">{filtered.length}名 / {users.length}名</p>
    </div>
  );
}
