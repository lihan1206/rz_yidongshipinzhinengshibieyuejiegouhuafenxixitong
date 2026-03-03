import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ShieldCheck, DownloadCloud, RotateCcw, Check, Zap, Info } from 'lucide-react';
import { motion } from 'framer-motion';

const API_BASE = 'http://localhost:8207/api';

const Settings: React.FC = () => {
    const [models, setModels] = useState<any[]>([]);
    const [isUpdating, setIsUpdating] = useState(false);

    const fetchModels = async () => {
        try {
            const res = await axios.get(`${API_BASE}/analysis/models`);
            setModels(res.data);
        } catch (err) {
            console.error("Failed to fetch models", err);
        }
    };

    useEffect(() => {
        fetchModels();
    }, []);

    const handleUpdate = async () => {
        setIsUpdating(true);
        try {
            const newVersion = `v1.3.${Math.floor(Math.random() * 10)}`;
            await axios.post(`${API_BASE}/analysis/update-model`, {
                version: newVersion,
                download_url: 'http://fake-cdn.com/models/mobile.tflite'
            });
            await fetchModels();
        } catch (err) {
            console.error("Update failed", err);
        } finally {
            setTimeout(() => setIsUpdating(false), 2000); // Simulate download delay
        }
    };

    return (
        <div className="space-y-6">
            {/* Model Section */}
            <section className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm relative overflow-hidden">
                <div className="absolute top-0 right-0 p-8 opacity-[0.03]">
                    <Zap size={120} />
                </div>

                <div className="flex items-center space-x-3 mb-6">
                    <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600">
                        <RotateCcw size={20} />
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-slate-900">核心识别模型</h3>
                        <p className="text-xs text-slate-400">管理边缘计算推理模型版本</p>
                    </div>
                </div>

                <div className="space-y-3 mb-8">
                    {models.map((model) => (
                        <div key={model.id} className={`p-4 rounded-2xl border transition-all flex items-center justify-between ${model.active ? 'border-primary-200 bg-primary-50/30' : 'border-slate-50 bg-slate-50/50'
                            }`}>
                            <div className="flex items-center space-x-3">
                                <div className={`w-2 h-2 rounded-full ${model.active ? 'bg-primary-500 animate-pulse' : 'bg-slate-300'}`} />
                                <div>
                                    <span className="text-sm font-bold text-slate-800">{model.version}</span>
                                    <p className="text-[10px] text-slate-400 font-mono">{model.filename}</p>
                                </div>
                            </div>
                            {model.active && (
                                <div className="bg-primary-100 text-primary-600 px-2 py-1 rounded-md text-[10px] font-bold flex items-center">
                                    <Check size={12} className="mr-1" /> 当前运行中
                                </div>
                            )}
                        </div>
                    ))}
                </div>

                <button
                    onClick={handleUpdate}
                    disabled={isUpdating}
                    className={`w-full py-4 rounded-2xl flex items-center justify-center space-x-2 font-bold transition-all relative overflow-hidden ${isUpdating
                        ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        : 'bg-primary-600 text-white shadow-lg shadow-primary-200 hover:bg-primary-700 active:scale-95'
                        }`}
                >
                    {isUpdating ? (
                        <>
                            <motion.div
                                animate={{ rotate: 360 }}
                                transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                            >
                                <DownloadCloud size={20} />
                            </motion.div>
                            <span>正在校验并同步模型增量...</span>
                        </>
                    ) : (
                        <>
                            <DownloadCloud size={20} />
                            <span>检查模型远程热更新</span>
                        </>
                    )}
                </button>
            </section>

            {/* System info */}
            <div className="grid grid-cols-1 gap-4">
                {[
                    { label: '系统版本', val: 'Enterprise v2.4.0', icon: Info },
                    { label: '存储占用', val: '124.5 GB / 512 GB', icon: ShieldCheck },
                ].map((item, i) => (
                    <div key={i} className="bg-white p-5 rounded-3xl border border-slate-100 flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                            <div className="text-slate-400">
                                <item.icon size={18} />
                            </div>
                            <span className="text-sm text-slate-500 font-medium">{item.label}</span>
                        </div>
                        <span className="text-sm font-bold text-slate-800">{item.val}</span>
                    </div>
                ))}
            </div>

            <div className="text-center pt-4">
                <p className="text-[10px] text-slate-300 uppercase tracking-widest font-bold">Powered by Advanced AI Intelligence</p>
            </div>
        </div>
    );
};

export default Settings;
