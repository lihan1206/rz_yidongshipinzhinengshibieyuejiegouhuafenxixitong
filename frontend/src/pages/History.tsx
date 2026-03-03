import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, Download, Trash2, FileText } from 'lucide-react';
import DeleteConfirmModal from '../components/DeleteConfirmModal';

const API_BASE = 'http://localhost:8207/api';

const History: React.FC = () => {
    const [records, setRecords] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [recordToDelete, setRecordToDelete] = useState<number | null>(null);

    const fetchRecords = async () => {
        try {
            setLoading(true);
            const res = await axios.get(`${API_BASE}/records/`, {
                params: { query: search || undefined }
            });
            setRecords(res.data);
        } catch (err) {
            console.error("Failed to fetch records", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRecords();
    }, [search]);

    const handleDelete = async () => {
        if (recordToDelete) {
            try {
                await axios.delete(`${API_BASE}/records/${recordToDelete}`);
                setIsDeleteModalOpen(false);
                fetchRecords();
            } catch (err) {
                console.error("Delete failed", err);
            }
        }
    };

    const handleExport = (id: number) => {
        window.open(`${API_BASE}/records/${id}/export`, '_blank');
    };

    return (
        <div className="space-y-6">
            <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                    type="text"
                    placeholder="搜索文件名或标签..."
                    className="w-full bg-white border border-slate-200 rounded-2xl py-3.5 pl-12 pr-4 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all shadow-sm outline-none"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            <div className="space-y-3">
                {loading ? (
                    Array(4).fill(0).map((_, i) => (
                        <div key={i} className="bg-white h-24 rounded-2xl animate-pulse border border-slate-100" />
                    ))
                ) : records.length > 0 ? (
                    records.map((record) => (
                        <div key={record.id} className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-all group relative overflow-hidden">
                            <div className="flex items-center space-x-4">
                                <div className="w-12 h-12 bg-primary-50 rounded-2xl flex items-center justify-center text-primary-600 group-hover:scale-110 transition-transform">
                                    <FileText size={20} />
                                </div>
                                <div className="flex-grow min-w-0">
                                    <h4 className="text-slate-900 font-bold truncate text-sm">{record.filename}</h4>
                                    <div className="flex items-center space-x-2 mt-1">
                                        <span className="text-[10px] text-slate-400 font-medium">{new Date(record.created_at).toLocaleDateString()}</span>
                                        <span className="text-[10px] text-slate-300">•</span>
                                        <span className="text-[10px] text-primary-500 font-bold uppercase">{record.results.length} 条结构化数据</span>
                                    </div>
                                </div>
                                <div className="flex space-x-1">
                                    <button
                                        onClick={() => handleExport(record.id)}
                                        className="p-2.5 text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-xl transition-all"
                                    >
                                        <Download size={18} />
                                    </button>
                                    <button
                                        onClick={() => {
                                            setRecordToDelete(record.id);
                                            setIsDeleteModalOpen(true);
                                        }}
                                        className="p-2.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            </div>

                            {/* Summary chips */}
                            <div className="flex flex-wrap gap-2 mt-4">
                                {record.results.slice(0, 3).map((res: any, idx: number) => (
                                    <span key={idx} className="px-2 py-0.5 bg-slate-50 text-slate-500 rounded-md text-[9px] border border-slate-100 font-medium">
                                        {res.label}
                                    </span>
                                ))}
                                {record.results.length > 3 && (
                                    <span className="text-[9px] text-slate-300 font-medium self-center">+{record.results.length - 3}</span>
                                )}
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="text-center py-20">
                        <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-200">
                            <Search size={32} />
                        </div>
                        <p className="text-slate-400 text-sm">未找到相关识别记录</p>
                    </div>
                )}
            </div>

            <DeleteConfirmModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={handleDelete}
                title="确认删除该记录？"
                message="删除后该视频及其关联的识别结果、结构化数据将永久从服务器移除，无法恢复。"
            />
        </div>
    );
};

export default History;
