import React, { useState } from 'react';
import { PlusIcon, SearchIcon, CloseIcon, InspectionIcon } from './Icons';

export default function Clients({ clients, equipment, inspections, onAddClient, onAddEquipment, onNavigate }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedClient, setSelectedClient] = useState(null); // 目前選中的場所詳情
  const [showAddEqModal, setShowAddEqModal] = useState(false); // 新增設備模態框

  // 新增場所的 Form State
  const [newClient, setNewClient] = useState({
    name: '',
    address: '',
    contact_person: '',
    phone: ''
  });

  // 新增設備的 Form State
  const [newEq, setNewEq] = useState({
    name: '',
    type: '滅火器',
    location: '',
    status: '正常',
    install_date: new Date().toISOString().split('T')[0]
  });

  // 取得特定場所的設備數量
  const getEqCount = (clientId) => {
    return equipment.filter(e => e.client_id === clientId).length;
  };

  // 取得特定場所的異常設備數量
  const getAbnormalEqCount = (clientId) => {
    return equipment.filter(e => e.client_id === clientId && e.status === '異常').length;
  };

  // 篩選場所
  const filteredClients = clients.filter(c =>
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.address.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // 提交新增場所
  const handleAddClientSubmit = (e) => {
    e.preventDefault();
    if (!newClient.name || !newClient.address) {
      alert('請填寫場所名稱與地址');
      return;
    }
    onAddClient(newClient);
    setNewClient({ name: '', address: '', contact_person: '', phone: '' });
    setShowAddModal(false);
  };

  // 提交新增設備
  const handleAddEqSubmit = (e) => {
    e.preventDefault();
    if (!newEq.name || !newEq.location) {
      alert('請填寫設備名稱與放置位置');
      return;
    }
    onAddEquipment({
      ...newEq,
      client_id: selectedClient.id
    });
    setNewEq({
      name: '',
      type: '滅火器',
      location: '',
      status: '正常',
      install_date: new Date().toISOString().split('T')[0]
    });
    setShowAddEqModal(false);
  };

  // 取得場所設備清單
  const clientEquipment = selectedClient 
    ? equipment.filter(e => e.client_id === selectedClient.id) 
    : [];

  // 取得場所歷史檢查清單
  const clientInspections = selectedClient
    ? [...inspections].filter(i => i.client_id === selectedClient.id).sort((a, b) => new Date(b.date) - new Date(a.date))
    : [];

  return (
    <div className="space-y-6">
      {selectedClient ? (
        /* ==================== 場所詳細資訊子頁面 ==================== */
        <div className="space-y-6">
          {/* 麵包屑導覽 */}
          <div>
            <button 
              onClick={() => setSelectedClient(null)} 
              className="text-slate-500 hover:text-slate-800 text-sm font-semibold flex items-center gap-1 transition"
            >
              ← 返回場所列表
            </button>
          </div>

          {/* 場所核心資訊卡 */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-6 md:p-8 shadow-sm">
            <div className="flex flex-col md:flex-row justify-between items-start gap-4">
              <div>
                <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight">{selectedClient.name}</h2>
                <p className="text-slate-400 text-sm mt-2 flex items-center gap-1.5 font-medium">
                  <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path d="M12 2a8 8 0 0 0-8 8c0 5.25 8 12 8 12s8-6.75 8-12a8 8 0 0 0-8-8z"/>
                    <circle cx="12" cy="10" r="3"/>
                  </svg>
                  <span>{selectedClient.address}</span>
                </p>
              </div>
              <button 
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-red-500 hover:bg-red-600 active:scale-[0.98] text-white font-semibold text-sm rounded-xl transition shadow-sm shadow-red-500/10 w-full md:w-auto justify-center"
                onClick={() => onNavigate('inspections', { clientId: selectedClient.id })}
              >
                安全檢查此場所
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-6 pt-6 border-t border-slate-100">
              <div>
                <span className="text-xs font-semibold text-slate-400 block uppercase tracking-wider">聯絡人</span>
                <span className="text-base font-bold text-slate-700 mt-1 block">{selectedClient.contact_person || '未登錄'}</span>
              </div>
              <div>
                <span className="text-xs font-semibold text-slate-400 block uppercase tracking-wider">電話</span>
                <span className="text-base font-bold text-slate-700 mt-1 block">{selectedClient.phone || '未登錄'}</span>
              </div>
              <div>
                <span className="text-xs font-semibold text-slate-400 block uppercase tracking-wider">設備狀態</span>
                <span className="text-sm font-bold text-slate-700 mt-1 flex items-center gap-2">
                  <span>共 {clientEquipment.length} 件設備</span>
                  {getAbnormalEqCount(selectedClient.id) > 0 ? (
                    <span className="inline-flex px-2 py-0.5 rounded-full text-xs bg-red-50 text-red-700 border border-red-200">
                      {getAbnormalEqCount(selectedClient.id)} 異常
                    </span>
                  ) : (
                    <span className="inline-flex px-2 py-0.5 rounded-full text-xs bg-emerald-50 text-emerald-700 border border-emerald-200">
                      正常
                    </span>
                  )}
                </span>
              </div>
            </div>
          </div>

          {/* 下方分欄：設備清單與歷史 */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* 設備管理 (佔 2 欄) */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm lg:col-span-2 space-y-5">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <h3 className="text-lg font-bold text-slate-800">場所設備清單 ({clientEquipment.length})</h3>
                <button 
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs rounded-lg transition"
                  onClick={() => setShowAddEqModal(true)}
                >
                  <PlusIcon /> 新增設備
                </button>
              </div>

              {clientEquipment.length === 0 ? (
                <div className="text-center py-16 text-slate-400 text-sm">
                  本場所目前尚無登記消防設備。請點擊上方「新增設備」進行登錄。
                </div>
              ) : (
                <div className="overflow-x-auto border border-slate-100 rounded-xl">
                  <table className="w-full text-left text-sm border-collapse">
                    <thead>
                      <tr className="bg-slate-50 text-xs font-bold text-slate-400 uppercase border-b border-slate-100">
                        <th className="px-6 py-4">設備名稱</th>
                        <th className="px-6 py-4">類型</th>
                        <th className="px-6 py-4">放置位置</th>
                        <th className="px-6 py-4">狀態</th>
                        <th className="px-6 py-4">安裝日期</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {clientEquipment.map(eq => (
                        <tr key={eq.id} className="hover:bg-slate-50/30 transition">
                          <td className="px-6 py-4 font-bold text-slate-700">{eq.name}</td>
                          <td className="px-6 py-4 text-slate-500 font-medium">{eq.type}</td>
                          <td className="px-6 py-4 text-slate-600">{eq.location}</td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold border ${
                              eq.status === '正常' 
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                                : 'bg-red-50 text-red-700 border-red-200'
                            }`}>
                              {eq.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-slate-500 font-medium">{eq.install_date}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* 歷史安全檢查 (佔 1 欄) */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-5">
              <div className="pb-4 border-b border-slate-100">
                <h3 className="text-lg font-bold text-slate-800">檢查歷史紀錄</h3>
              </div>
              {clientInspections.length === 0 ? (
                <div className="text-center py-16 text-slate-400 text-sm">
                  尚無此場所的歷史檢查。
                </div>
              ) : (
                <div className="space-y-4 max-h-[400px] overflow-y-auto pr-1">
                  {clientInspections.map(ins => (
                    <div 
                      key={ins.id} 
                      className="p-4 bg-slate-50 border border-slate-100 rounded-xl hover:border-slate-200 cursor-pointer transition"
                      onClick={() => onNavigate('inspections', { viewDetailId: ins.id })}
                    >
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-sm text-slate-700">{ins.date}</span>
                        <span className={`inline-flex px-2 py-0.5 rounded-full text-[11px] font-bold border ${
                          ins.status === '合格' 
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                            : 'bg-red-50 text-red-700 border-red-200'
                        }`}>
                          {ins.status}
                        </span>
                      </div>
                      <div className="text-xs text-slate-400 mt-2 font-medium">
                        檢查員: {ins.inspector}
                      </div>
                      {ins.notes && (
                        <div className="text-xs text-slate-500 mt-2.5 pt-2.5 border-t border-dashed border-slate-200 truncate">
                          備註: {ins.notes}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* ==================== 場所列表頁面 ==================== */
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h2 className="text-2xl md:text-3xl font-extrabold text-slate-800 tracking-tight">場所/客戶管理</h2>
              <p className="text-slate-500 text-sm mt-1">登記與追蹤需要進行消防安全檢查的大樓、工廠與商場場所。</p>
            </div>
            <button 
              className="inline-flex items-center gap-2 px-4 py-2 bg-red-500 hover:bg-red-600 active:scale-[0.98] text-white font-semibold text-sm rounded-xl transition shadow-sm w-full sm:w-auto justify-center"
              onClick={() => setShowAddModal(true)}
            >
              <PlusIcon /> 新增場所
            </button>
          </div>

          {/* 搜尋欄 */}
          <div className="bg-white border border-slate-200 rounded-2xl px-5 py-4 shadow-sm">
            <div className="flex items-center gap-3">
              <span className="text-slate-400"><SearchIcon /></span>
              <input
                type="text"
                className="w-full bg-transparent border-none focus:outline-none focus:ring-0 text-slate-700 placeholder-slate-400 text-sm"
                placeholder="搜尋場所名稱、地址..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          {/* 場所卡片列表 */}
          {filteredClients.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl text-center py-16 text-slate-400 text-sm shadow-sm">
              找不到符合搜尋條件的場所，或請點擊右上角新增場所。
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredClients.map(client => {
                const abnormalCount = getAbnormalEqCount(client.id);
                return (
                  <div key={client.id} className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm hover:shadow-md transition duration-200 flex flex-col justify-between min-h-[190px]">
                    <div>
                      <div className="flex justify-between items-start gap-2">
                        <h3 
                          onClick={() => setSelectedClient(client)}
                          className="font-extrabold text-slate-800 text-base hover:text-red-500 transition duration-150 cursor-pointer"
                        >
                          {client.name}
                        </h3>
                        {abnormalCount > 0 ? (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-50 text-red-700 border border-red-200 flex-shrink-0">
                            {abnormalCount} 異常
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 flex-shrink-0">
                            良好
                          </span>
                        )}
                      </div>
                      <p className="text-slate-400 text-xs font-medium mt-2 line-clamp-2 leading-relaxed">
                        {client.address}
                      </p>
                    </div>

                    <div className="flex justify-between items-center mt-6 pt-4 border-t border-slate-100 text-xs font-semibold text-slate-500">
                      <span>設備數量: <strong className="text-slate-800 text-sm font-bold">{getEqCount(client.id)}</strong></span>
                      <button 
                        className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 active:scale-[0.98] text-slate-600 font-bold text-xs rounded-lg transition"
                        onClick={() => setSelectedClient(client)}
                      >
                        進入管理
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ==================== 視窗：新增場所 Modal ==================== */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/60 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-md p-6 md:p-8 shadow-xl animate-in fade-in zoom-in-95 duration-150">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-slate-800">新增列管場所</h3>
              <button 
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-600 transition"
              >
                <CloseIcon />
              </button>
            </div>
            <form onSubmit={handleAddClientSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">場所/客戶名稱 *</label>
                <input
                  type="text"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100 transition"
                  placeholder="例如: 台北巨盛大樓"
                  required
                  value={newClient.name}
                  onChange={(e) => setNewClient({ ...newClient, name: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">地址 *</label>
                <input
                  type="text"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100 transition"
                  placeholder="請輸入場所完整地址"
                  required
                  value={newClient.address}
                  onChange={(e) => setNewClient({ ...newClient, address: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">現場負責人/聯絡人</label>
                <input
                  type="text"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100 transition"
                  placeholder="聯絡人姓名"
                  value={newClient.contact_person}
                  onChange={(e) => setNewClient({ ...newClient, contact_person: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">聯絡電話</label>
                <input
                  type="text"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100 transition"
                  placeholder="聯絡電話或手機"
                  value={newClient.phone}
                  onChange={(e) => setNewClient({ ...newClient, phone: e.target.value })}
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

      {/* ==================== 視窗：新增設備 Modal ==================== */}
      {showAddEqModal && selectedClient && (
        <div className="fixed inset-0 bg-slate-900/60 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-md p-6 md:p-8 shadow-xl animate-in fade-in zoom-in-95 duration-150">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-slate-800">新增消防設備</h3>
              <button 
                onClick={() => setShowAddEqModal(false)}
                className="text-slate-400 hover:text-slate-600 transition"
              >
                <CloseIcon />
              </button>
            </div>
            <p className="text-xs text-slate-500 mb-5 font-semibold">
              登錄場所: <span className="text-slate-800">{selectedClient.name}</span>
            </p>
            <form onSubmit={handleAddEqSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">設備名稱 *</label>
                <input
                  type="text"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100 transition"
                  placeholder="例如: ABC乾粉滅火器"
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
                  <option value="探測器">火警探測器 (偵煙/差動)</option>
                  <option value="消防栓">消防栓/水帶</option>
                  <option value="指示燈">出口指示燈/避難引導</option>
                  <option value="廣播主機">緊急廣播/受信總機</option>
                  <option value="其他">其他</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">放置位置 *</label>
                <input
                  type="text"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100 transition"
                  placeholder="例如: 1F大門入口左側"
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
                  onClick={() => setShowAddEqModal(false)}
                >
                  取消
                </button>
                <button 
                  type="submit" 
                  className="px-5 py-2 bg-red-500 hover:bg-red-600 text-white font-semibold text-sm rounded-xl transition"
                >
                  新增設備
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
