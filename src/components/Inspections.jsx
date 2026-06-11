import React, { useState, useEffect } from 'react';
import { PlusIcon, SearchIcon, CloseIcon } from './Icons';

export default function Inspections({ 
  clients, 
  equipment, 
  inspections, 
  onAddInspection, 
  navigationParams, 
  onClearNavigationParams 
}) {
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'new'
  const [selectedInsDetail, setSelectedInsDetail] = useState(null); // 當前查看細節的檢查紀錄

  // 新增檢查的 Form State
  const [selectedClientId, setSelectedClientId] = useState('');
  const [inspector, setInspector] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');
  const [itemDetails, setItemDetails] = useState({}); // { eqId: { status: '正常'|'異常', comment: '' } }

  // 監聽來自場所詳細頁面「安全檢查此場所」的導航跳轉
  useEffect(() => {
    if (navigationParams) {
      if (navigationParams.clientId) {
        setSelectedClientId(navigationParams.clientId);
        setViewMode('new');
        onClearNavigationParams();
      } else if (navigationParams.viewDetailId) {
        const ins = inspections.find(i => i.id === navigationParams.viewDetailId);
        if (ins) {
          setSelectedInsDetail(ins);
        }
        onClearNavigationParams();
      }
    }
  }, [navigationParams, inspections]);

  // 依場所動態載入設備並初始化勾選狀態
  useEffect(() => {
    if (selectedClientId) {
      const clientEq = equipment.filter(e => e.client_id === selectedClientId);
      const initialDetails = {};
      clientEq.forEach(eq => {
        initialDetails[eq.id] = {
          status: eq.status || '正常',
          comment: ''
        };
      });
      setItemDetails(initialDetails);
    } else {
      setItemDetails({});
    }
  }, [selectedClientId, equipment]);

  // 取得場所名稱
  const getClientName = (clientId) => {
    const client = clients.find(c => c.id === clientId);
    return client ? client.name : '未知場所';
  };

  // 取得場所地址
  const getClientAddress = (clientId) => {
    const client = clients.find(c => c.id === clientId);
    return client ? client.address : '';
  };

  // 修改個別設備的檢查狀態
  const handleItemStatusChange = (eqId, status) => {
    setItemDetails(prev => ({
      ...prev,
      [eqId]: {
        ...prev[eqId],
        status
      }
    }));
  };

  // 修改個別設備的檢查備註
  const handleItemCommentChange = (eqId, comment) => {
    setItemDetails(prev => ({
      ...prev,
      [eqId]: {
        ...prev[eqId],
        comment
      }
    }));
  };

  // 送出安全檢查
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedClientId) {
      alert('請選擇檢查場所');
      return;
    }
    if (!inspector) {
      alert('請填寫檢查人員');
      return;
    }

    // 判斷整體檢查結果是否合格 (若有任何一個設備為異常，則整體為不合格)
    let overallStatus = '合格';
    Object.values(itemDetails).forEach(item => {
      if (item.status === '異常') {
        overallStatus = '不合格';
      }
    });

    const inspectionRecord = {
      client_id: selectedClientId,
      inspector,
      date,
      status: overallStatus,
      notes,
      item_details: itemDetails
    };

    onAddInspection(inspectionRecord);
    
    // 重設表單並返回列表
    setSelectedClientId('');
    setInspector('');
    setDate(new Date().toISOString().split('T')[0]);
    setNotes('');
    setViewMode('list');
  };

  // 取得選取場所底下的所有設備
  const activeClientEq = equipment.filter(e => e.client_id === selectedClientId);

  return (
    <div className="space-y-6">
      {viewMode === 'new' ? (
        /* ==================== 模式：新增消防檢查 ==================== */
        <div className="space-y-6">
          <div>
            <button 
              onClick={() => setViewMode('list')} 
              className="text-slate-500 hover:text-slate-800 text-sm font-semibold flex items-center gap-1 transition"
            >
              ← 返回歷史紀錄
            </button>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 shadow-sm">
            <h3 className="text-xl font-extrabold text-slate-800 tracking-tight mb-6">填寫安全檢查紀錄</h3>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">受檢場所 *</label>
                  <select 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-700 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100 transition"
                    required
                    value={selectedClientId}
                    onChange={(e) => setSelectedClientId(e.target.value)}
                  >
                    <option value="">-- 請選擇場所 --</option>
                    {clients.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">檢查人員 *</label>
                  <input
                    type="text"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100 transition"
                    placeholder="請輸入檢查員姓名"
                    required
                    value={inspector}
                    onChange={(e) => setInspector(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">檢查日期 *</label>
                  <input
                    type="date"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100 transition"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                  />
                </div>
              </div>

              {/* 設備動態檢查表 */}
              {selectedClientId && (
                <div className="pt-6 border-t border-slate-100 space-y-4">
                  <h4 className="text-sm font-bold text-red-500 uppercase tracking-wider mb-4">
                    場所設備現場狀態勾選 ({activeClientEq.length})
                  </h4>

                  {activeClientEq.length === 0 ? (
                    <div className="p-8 text-center bg-slate-50 border border-slate-100 rounded-2xl text-slate-400 text-sm">
                      該場所尚未登錄任何設備。請先到「場所管理」或「設備管理」中為該場所新增消防設備。
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {activeClientEq.map(eq => {
                        const state = itemDetails[eq.id] || { status: '正常', comment: '' };
                        return (
                          <div 
                            key={eq.id} 
                            className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-4 bg-slate-50 border border-slate-200/65 rounded-xl gap-4 hover:border-slate-300 transition"
                          >
                            <div>
                              <span className="font-bold text-sm text-slate-700">{eq.name}</span>
                              <span className="ml-2.5 text-[10px] font-bold px-2 py-0.5 bg-slate-200 text-slate-500 rounded-md">
                                {eq.type}
                              </span>
                              <div className="text-xs text-slate-400 mt-1 font-medium">放置位置: {eq.location}</div>
                            </div>

                            <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
                              <input
                                type="text"
                                className="bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-700 placeholder-slate-400 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-100 transition w-full max-w-[200px]"
                                placeholder="檢驗評語 (如: 正常)"
                                value={state.comment}
                                onChange={(e) => handleItemCommentChange(eq.id, e.target.value)}
                              />

                              <div className="inline-flex p-0.5 bg-slate-200/70 border border-slate-300/60 rounded-lg flex-shrink-0">
                                <button
                                  type="button"
                                  className={`px-3 py-1 text-xs font-bold rounded-md transition ${
                                    state.status === '正常' 
                                      ? 'bg-emerald-500 text-white shadow-sm' 
                                      : 'text-slate-400 hover:text-slate-600 bg-transparent'
                                  }`}
                                  onClick={() => handleItemStatusChange(eq.id, '正常')}
                                >
                                  正常
                                </button>
                                <button
                                  type="button"
                                  className={`px-3 py-1 text-xs font-bold rounded-md transition ${
                                    state.status === '異常' 
                                      ? 'bg-red-500 text-white shadow-sm' 
                                      : 'text-slate-400 hover:text-slate-600 bg-transparent'
                                  }`}
                                  onClick={() => handleItemStatusChange(eq.id, '異常')}
                                >
                                  異常
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* 總結評語 */}
              <div className="pt-4">
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">安全檢查總結與改善建議</label>
                <textarea
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100 transition resize-y"
                  rows="3"
                  placeholder="請輸入本次檢查的綜合評估與建議..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              <div className="flex gap-3 justify-end pt-4">
                <button 
                  type="button" 
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold text-sm rounded-xl transition"
                  onClick={() => setViewMode('list')}
                >
                  取消
                </button>
                <button 
                  type="submit" 
                  className="px-5 py-2 bg-red-500 hover:bg-red-600 text-white font-semibold text-sm rounded-xl transition"
                  disabled={selectedClientId && activeClientEq.length === 0}
                >
                  送出安全檢查表
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : (
        /* ==================== 模式：歷史檢查清單 ==================== */
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h2 className="text-2xl md:text-3xl font-extrabold text-slate-800 tracking-tight">消防安全檢查紀錄</h2>
              <p className="text-slate-500 text-sm mt-1">記錄每次消防安全現場點檢申報，包含滅火設備、信號探測等防護狀態。</p>
            </div>
            <button 
              className="inline-flex items-center gap-2 px-4 py-2 bg-red-500 hover:bg-red-600 active:scale-[0.98] text-white font-semibold text-sm rounded-xl transition shadow-sm w-full sm:w-auto justify-center"
              onClick={() => setViewMode('new')}
            >
              <PlusIcon /> 新增安全檢查
            </button>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
            {inspections.length === 0 ? (
              <div className="text-center py-16 text-slate-400 text-sm">
                目前尚無任何安全檢查紀錄。請點擊右上角新增點檢。
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-xs font-bold text-slate-400 uppercase border-b border-slate-200">
                      <th className="px-6 py-4">檢查日期</th>
                      <th className="px-6 py-4">受檢場所</th>
                      <th className="px-6 py-4">檢查人員</th>
                      <th className="px-6 py-4">檢驗結果</th>
                      <th className="px-6 py-4">綜合評估</th>
                      <th className="px-6 py-4 text-center" style={{ width: '100px' }}>明細</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {[...inspections]
                      .sort((a, b) => new Date(b.date) - new Date(a.date))
                      .map(ins => (
                        <tr key={ins.id} className="hover:bg-slate-50/30 transition">
                          <td className="px-6 py-4 font-semibold text-slate-600">{ins.date}</td>
                          <td className="px-6 py-4 font-bold text-slate-700">{getClientName(ins.client_id)}</td>
                          <td className="px-6 py-4 text-slate-600 font-medium">{ins.inspector}</td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                              ins.status === '合格' 
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                                : 'bg-red-50 text-red-700 border-red-200'
                            }`}>
                              {ins.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-slate-400 font-medium max-w-[280px] truncate">
                            {ins.notes || '無備註'}
                          </td>
                          <td className="px-6 py-4 text-center">
                            <button 
                              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs rounded-lg transition"
                              onClick={() => setSelectedInsDetail(ins)}
                            >
                              檢視
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== 視窗：安全檢查明細 Modal ==================== */}
      {selectedInsDetail && (
        <div className="fixed inset-0 bg-slate-900/60 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-xl p-6 md:p-8 shadow-xl animate-in fade-in zoom-in-95 duration-150 space-y-6">
            <div className="flex justify-between items-center pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-bold text-slate-800">消防安全檢查明細報告</h3>
                <span className="text-[10px] font-bold text-slate-400">單號: {selectedInsDetail.id}</span>
              </div>
              <button 
                onClick={() => setSelectedInsDetail(null)}
                className="text-slate-400 hover:text-slate-600 transition"
              >
                <CloseIcon />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-[11px] font-bold text-slate-400 block uppercase tracking-wider">受檢場所</span>
                <strong className="text-slate-700 text-sm mt-0.5 block">{getClientName(selectedInsDetail.client_id)}</strong>
              </div>
              <div>
                <span className="text-[11px] font-bold text-slate-400 block uppercase tracking-wider">地址</span>
                <span className="text-slate-550 text-xs mt-0.5 block">{getClientAddress(selectedInsDetail.client_id)}</span>
              </div>
              <div>
                <span className="text-[11px] font-bold text-slate-400 block uppercase tracking-wider">檢查人員</span>
                <strong className="text-slate-700 text-sm mt-0.5 block">{selectedInsDetail.inspector}</strong>
              </div>
              <div>
                <span className="text-[11px] font-bold text-slate-400 block uppercase tracking-wider">檢查日期</span>
                <strong className="text-slate-700 text-sm mt-0.5 block">{selectedInsDetail.date}</strong>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-slate-450 uppercase tracking-wider">安全評估總評</span>
                <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                  selectedInsDetail.status === '合格' 
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                    : 'bg-red-50 text-red-700 border-red-200'
                }`}>
                  {selectedInsDetail.status}
                </span>
              </div>
              <p className="text-slate-650 text-sm leading-relaxed">
                {selectedInsDetail.notes || '無特殊備註與改善要求。'}
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">消防點檢設備細項</h4>
              <div className="max-h-[180px] overflow-y-auto border border-slate-200 rounded-xl divide-y divide-slate-100">
                {Object.entries(
                  typeof selectedInsDetail.item_details === 'string' 
                    ? JSON.parse(selectedInsDetail.item_details) 
                    : selectedInsDetail.item_details
                ).map(([eqId, detail]) => {
                  const eq = equipment.find(e => e.id === eqId) || { name: `未知設備 (ID: ${eqId})`, location: '未知位置', type: '' };
                  return (
                    <div key={eqId} className="flex justify-between items-start p-3 bg-white hover:bg-slate-50/30 transition gap-4">
                      <div>
                        <div className="font-bold text-xs text-slate-700">{eq.name}</div>
                        <div className="text-[10px] text-slate-400 font-medium mt-0.5">{eq.location}</div>
                        {detail.comment && (
                          <div className="text-xs text-amber-600 bg-amber-50 border border-amber-100 rounded px-2 py-0.5 mt-2 inline-block font-medium">
                            評語: {detail.comment}
                          </div>
                        )}
                      </div>
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold border flex-shrink-0 ${
                        detail.status === '正常' 
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                          : 'bg-red-50 text-red-700 border-red-200'
                      }`}>
                        {detail.status}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end">
              <button 
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold text-sm rounded-xl transition" 
                onClick={() => setSelectedInsDetail(null)}
              >
                關閉視窗
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
