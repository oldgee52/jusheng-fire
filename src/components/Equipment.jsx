import React, { useState } from 'react';
import { PlusIcon, SearchIcon, CloseIcon, TrashIcon, EditIcon } from './Icons';

export default function Equipment({ clients, equipment, onAddEquipment, onUpdateEquipment, onDeleteEquipment }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterClient, setFilterClient] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingEq, setEditingEq] = useState(null);

  // 新增設備的 Form State
  const [newEq, setNewEq] = useState({
    client_id: '',
    name: '',
    type: '滅火器',
    location: '',
    status: '正常',
    install_date: new Date().toISOString().split('T')[0]
  });

  // 取得場所名稱
  const getClientName = (clientId) => {
    const client = clients.find(c => c.id === clientId);
    return client ? client.name : '未知場所';
  };

  // 篩選後設備
  const filteredEquipment = equipment.filter(eq => {
    const matchesSearch = eq.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          eq.location.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesClient = filterClient === 'all' || eq.client_id === filterClient;
    const matchesType = filterType === 'all' || eq.type === filterType;
    const matchesStatus = filterStatus === 'all' || eq.status === filterStatus;
    
    return matchesSearch && matchesClient && matchesType && matchesStatus;
  });

  // 提交新增設備
  const handleAddSubmit = (e) => {
    e.preventDefault();
    if (!newEq.client_id) {
      alert('請選擇所屬場所');
      return;
    }
    if (!newEq.name || !newEq.location) {
      alert('請填寫設備名稱與位置');
      return;
    }
    onAddEquipment(newEq);
    // 重設狀態
    setNewEq({
      client_id: clients[0]?.id || '',
      name: '',
      type: '滅火器',
      location: '',
      status: '正常',
      install_date: new Date().toISOString().split('T')[0]
    });
    setShowAddModal(false);
  };

  // 開啟編輯模態框
  const openEditModal = (eq) => {
    setEditingEq({ ...eq });
    setShowEditModal(true);
  };

  // 提交編輯設備
  const handleEditSubmit = (e) => {
    e.preventDefault();
    if (!editingEq.name || !editingEq.location) {
      alert('請填寫設備名稱與位置');
      return;
    }
    onUpdateEquipment(editingEq);
    setShowEditModal(false);
    setEditingEq(null);
  };

  // 刪除設備
  const handleDeleteClick = (id, name) => {
    if (window.confirm(`確定要刪除設備「${name}」嗎？這將會同步從 Google Sheet 中移除。`)) {
      onDeleteEquipment(id);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-extrabold text-slate-800 tracking-tight">消防設備管理</h2>
          <p className="text-slate-500 text-sm mt-1">
            檢視與管理所有場所登記的消防栓、滅火器、偵煙感知器等防護設備清冊。
          </p>
        </div>
        <button 
          className="inline-flex items-center gap-2 px-4 py-2 bg-red-500 hover:bg-red-600 active:scale-[0.98] text-white font-semibold text-sm rounded-xl transition shadow-sm w-full sm:w-auto justify-center"
          onClick={() => {
            if (clients.length === 0) {
              alert('請先到「場所管理」頁面新增場所！');
              return;
            }
            setNewEq(prev => ({ ...prev, client_id: clients[0].id }));
            setShowAddModal(true);
          }}
        >
          <PlusIcon /> 新增列管設備
        </button>
      </div>

      {/* 複合篩選與搜尋欄 */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* 關鍵字搜尋 */}
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">搜尋關鍵字</label>
            <div className="relative flex items-center">
              <span className="absolute left-3 text-slate-400"><SearchIcon /></span>
              <input
                type="text"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-sm text-slate-700 placeholder-slate-400 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100 transition"
                placeholder="搜尋名稱或位置..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          {/* 依場所篩選 */}
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">篩選場所</label>
            <select 
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-700 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100 transition"
              value={filterClient} 
              onChange={(e) => setFilterClient(e.target.value)}
            >
              <option value="all">所有場所</option>
              {clients.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          {/* 依類型篩選 */}
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">設備類型</label>
            <select 
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-700 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100 transition"
              value={filterType} 
              onChange={(e) => setFilterType(e.target.value)}
            >
              <option value="all">所有類型</option>
              <option value="滅火器">滅火器</option>
              <option value="探測器">火警探測器</option>
              <option value="消防栓">消防栓/水帶</option>
              <option value="指示燈">出口指示燈</option>
              <option value="廣播主機">緊急廣播/受信總機</option>
              <option value="其他">其他</option>
            </select>
          </div>

          {/* 依狀態篩選 */}
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">設備狀態</label>
            <select 
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-700 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100 transition"
              value={filterStatus} 
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option value="all">所有狀態</option>
              <option value="正常">正常</option>
              <option value="異常">異常</option>
            </select>
          </div>
        </div>
      </div>

      {/* 設備列表表格 */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        {filteredEquipment.length === 0 ? (
          <div className="text-center py-16 text-slate-400 text-sm">
            找不到符合篩選條件的列管設備。
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-slate-50 text-xs font-bold text-slate-400 uppercase border-b border-slate-200">
                  <th className="px-6 py-4">設備名稱</th>
                  <th className="px-6 py-4">所屬場所</th>
                  <th className="px-6 py-4">類型</th>
                  <th className="px-6 py-4">放置位置</th>
                  <th className="px-6 py-4">目前狀態</th>
                  <th className="px-6 py-4">安裝日期</th>
                  <th className="px-6 py-4 text-center" style={{ width: '120px' }}>操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredEquipment.map(eq => (
                  <tr key={eq.id} className="hover:bg-slate-50/30 transition">
                    <td className="px-6 py-4 font-bold text-slate-700">{eq.name}</td>
                    <td className="px-6 py-4 text-slate-600 font-medium">{getClientName(eq.client_id)}</td>
                    <td className="px-6 py-4 text-slate-500">{eq.type}</td>
                    <td className="px-6 py-4 text-slate-500">{eq.location}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                        eq.status === '正常' 
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                          : 'bg-red-50 text-red-700 border-red-200'
                      }`}>
                        {eq.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-500 font-medium">{eq.install_date}</td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2.5 justify-center">
                        <button 
                          className="p-1.5 bg-slate-50 hover:bg-slate-150 border border-slate-200 text-slate-500 hover:text-slate-700 rounded-lg transition"
                          onClick={() => openEditModal(eq)}
                          title="編輯設備"
                        >
                          <EditIcon />
                        </button>
                        <button 
                          className="p-1.5 bg-slate-50 hover:bg-red-50 border border-slate-200 hover:border-red-200 text-slate-500 hover:text-red-600 rounded-lg transition"
                          onClick={() => handleDeleteClick(eq.id, eq.name)}
                          title="刪除設備"
                        >
                          <TrashIcon />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ==================== 視窗：新增設備 Modal ==================== */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/60 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-md p-6 md:p-8 shadow-xl animate-in fade-in zoom-in-95 duration-150">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-slate-800">新增列管設備</h3>
              <button 
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-600 transition"
              >
                <CloseIcon />
              </button>
            </div>
            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">選擇所屬場所 *</label>
                <select 
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100 transition"
                  required
                  value={newEq.client_id}
                  onChange={(e) => setNewEq({ ...newEq, client_id: e.target.value })}
                >
                  {clients.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">設備名稱 *</label>
                <input
                  type="text"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100 transition"
                  placeholder="例如: 3F 走廊滅火器"
                  required
                  value={newEq.name}
                  onChange={(e) => setNewEq({ ...newEq, name: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">設備類型 *</label>
                <select 
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100 transition"
                  value={newEq.type}
                  onChange={(e) => setNewEq({ ...newEq, type: e.target.value })}
                >
                  <option value="滅火器">滅火器</option>
                  <option value="探測器">火警探測器</option>
                  <option value="消防栓">消防栓/水帶</option>
                  <option value="指示燈">出口指示燈</option>
                  <option value="廣播主機">緊急廣播/受信總機</option>
                  <option value="其他">其他</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">放置位置 *</label>
                <input
                  type="text"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100 transition"
                  placeholder="例如: 3樓西側走廊牆面"
                  required
                  value={newEq.location}
                  onChange={(e) => setNewEq({ ...newEq, location: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">安裝啟用日期</label>
                <input
                  type="date"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100 transition"
                  value={newEq.install_date}
                  onChange={(e) => setNewEq({ ...newEq, install_date: e.target.value })}
                />
              </div>
              <div className="flex gap-3 justify-end pt-4">
                <button 
                  type="button" 
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold text-sm rounded-xl transition"
                  onClick={() => setShowAddModal(false)}
                >
                  取消
                </button>
                <button 
                  type="submit" 
                  className="px-5 py-2 bg-red-500 hover:bg-red-600 text-white font-semibold text-sm rounded-xl transition"
                >
                  確認新增
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== 視窗：編輯設備 Modal ==================== */}
      {showEditModal && editingEq && (
        <div className="fixed inset-0 bg-slate-900/60 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-md p-6 md:p-8 shadow-xl animate-in fade-in zoom-in-95 duration-150">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-slate-800">編輯設備資訊</h3>
              <button 
                onClick={() => {
                  setShowEditModal(false);
                  setEditingEq(null);
                }}
                className="text-slate-400 hover:text-slate-600 transition"
              >
                <CloseIcon />
              </button>
            </div>
            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">所屬場所</label>
                <input
                  type="text"
                  className="w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-500 cursor-not-allowed"
                  value={getClientName(editingEq.client_id)}
                  disabled
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">設備名稱 *</label>
                <input
                  type="text"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100 transition"
                  required
                  value={editingEq.name}
                  onChange={(e) => setEditingEq({ ...editingEq, name: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">設備類型 *</label>
                <select 
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100 transition"
                  value={editingEq.type}
                  onChange={(e) => setEditingEq({ ...editingEq, type: e.target.value })}
                >
                  <option value="滅火器">滅火器</option>
                  <option value="探測器">火警探測器</option>
                  <option value="消防栓">消防栓/水帶</option>
                  <option value="指示燈">出口指示燈</option>
                  <option value="廣播主機">緊急廣播/受信總機</option>
                  <option value="其他">其他</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">放置位置 *</label>
                <input
                  type="text"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100 transition"
                  required
                  value={editingEq.location}
                  onChange={(e) => setEditingEq({ ...editingEq, location: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">目前狀態 *</label>
                <select 
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100 transition"
                  value={editingEq.status}
                  onChange={(e) => setEditingEq({ ...editingEq, status: e.target.value })}
                >
                  <option value="正常">正常</option>
                  <option value="異常">異常</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">安裝啟用日期</label>
                <input
                  type="date"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100 transition"
                  value={editingEq.install_date}
                  onChange={(e) => setEditingEq({ ...editingEq, install_date: e.target.value })}
                />
              </div>
              <div className="flex gap-3 justify-end pt-4">
                <button 
                  type="button" 
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold text-sm rounded-xl transition"
                  onClick={() => {
                    setShowEditModal(false);
                    setEditingEq(null);
                  }}
                >
                  取消
                </button>
                <button 
                  type="submit" 
                  className="px-5 py-2 bg-red-500 hover:bg-red-600 text-white font-semibold text-sm rounded-xl transition"
                >
                  儲存修改
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
