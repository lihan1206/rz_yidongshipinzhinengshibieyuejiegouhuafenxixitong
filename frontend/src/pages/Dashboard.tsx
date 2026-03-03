import React, { useState, useEffect, useRef } from 'react';
import { Camera, RefreshCw, Play, Square, Activity, Target } from 'lucide-react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';

const API_BASE = 'http://localhost:8207/api';

const Dashboard: React.FC = () => {
    const [isRecording, setIsRecording] = useState(false);
    const [recognition, setRecognition] = useState<any>(null);
    const [stats, setStats] = useState({ people: 0, cars: 0, alerts: 0 });
    const intervalRef = useRef<any>(null);

    const toggleRecording = async () => {
        if (!isRecording) {
            try {
                await axios.post(`${API_BASE}/analysis/start-recording`);
                setIsRecording(true);
                startFakeRecognition();
            } catch (err) {
                console.error("Failed to start recording", err);
            }
        } else {
            setIsRecording(false);
            stopFakeRecognition();
        }
    };

    const startFakeRecognition = () => {
        intervalRef.current = setInterval(async () => {
            try {
                const res = await axios.get(`${API_BASE}/analysis/fake-recognition`);
                setRecognition(res.data);

                // Update stats
                if (res.data.label === '人') setStats(s => ({ ...s, people: s.people + 1 }));
                if (res.data.label === '汽车') setStats(s => ({ ...s, cars: s.cars + 1 }));
                if (res.data.type === 'behavior') setStats(s => ({ ...s, alerts: s.alerts + 1 }));
            } catch (err) {
                console.error("Recognition poll failed", err);
            }
        }, 1500);
    };

    const stopFakeRecognition = () => {
        if (intervalRef.current) clearInterval(intervalRef.current);
        setRecognition(null);
    };

    useEffect(() => {
        return () => stopFakeRecognition();
    }, []);

    return (
        <div className="space-y-6">
            {/* Stats row */}
            <div className="grid grid-cols-3 gap-3">
                {[
                    { label: '检测人数', val: stats.people, color: 'text-blue-600', bg: 'bg-blue-50', icon: Target },
                    { label: '识别车辆', val: stats.cars, color: 'text-emerald-600', bg: 'bg-emerald-50', icon: Activity },
                    { label: '预警事件', val: stats.alerts, color: 'text-orange-600', bg: 'bg-orange-50', icon: Activity },
                ].map((item, i) => (
                    <div key={i} className={`p-4 rounded-2xl ${item.bg} flex flex-col items-center justify-center border border-white`}>
                        <span className={`text-2xl font-bold ${item.color}`}>{item.val}</span>
                        <span className="text-[10px] text-slate-500 font-medium mt-1 uppercase tracking-wider">{item.label}</span>
                    </div>
                ))}
            </div>

            {/* Video section */}
            <div className="relative group">
                <div className="aspect-[4/3] bg-slate-900 rounded-[2.5rem] overflow-hidden shadow-2xl border-4 border-white relative">
                    {/* Placeholder for camera stream */}
                    <div className="absolute inset-0 flex items-center justify-center">
                        {!isRecording ? (
                            <div className="flex flex-col items-center text-slate-500">
                                <Camera size={48} strokeWidth={1.5} className="mb-4 opacity-20" />
                                <p className="text-sm font-medium opacity-50">点击下方按钮开始采集</p>
                            </div>
                        ) : (
                            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent flex items-end p-6">
                                <div className="flex items-center space-x-2">
                                    <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                                    <span className="text-white text-xs font-mono">REC 00:04:12</span>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* AI Recognition Overlay */}
                    <AnimatePresence>
                        {recognition && (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.8 }}
                                style={{
                                    left: `${recognition.box[0] % 70}%`,
                                    top: `${recognition.box[1] % 70}%`,
                                    width: `${recognition.box[2]}px`,
                                    height: `${recognition.box[3]}px`,
                                }}
                                className={`absolute border-2 ${recognition.type === 'behavior' ? 'border-red-500' : 'border-primary-400'} rounded-lg shadow-[0_0_15px_rgba(56,189,248,0.3)]`}
                            >
                                <div className={`absolute -top-6 left-0 px-2 py-0.5 ${recognition.type === 'behavior' ? 'bg-red-500' : 'bg-primary-500'} text-white text-[10px] font-bold rounded flex items-center space-x-1 whitespace-nowrap`}>
                                    <span>{recognition.label}</span>
                                    <span className="opacity-70">{(recognition.confidence * 100).toFixed(0)}%</span>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Controls overlay */}
                    <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center space-x-4">
                        <button
                            onClick={toggleRecording}
                            className={`w-16 h-16 rounded-full flex items-center justify-center transition-all ${isRecording ? 'bg-red-500 shadow-lg shadow-red-200 animate-pulse' : 'bg-white shadow-xl hover:scale-105'
                                }`}
                        >
                            {isRecording ? <Square fill="white" className="text-white" /> : <Play fill="currentColor" className="text-primary-600 ml-1" />}
                        </button>
                        <button className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white border border-white/30 hover:bg-white/30">
                            <RefreshCw size={20} />
                        </button>
                    </div>
                </div>
            </div>

            <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm">
                <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center">
                    <Activity size={20} className="mr-2 text-primary-500" />
                    实时识别日志
                </h3>
                <div className="space-y-3 h-32 overflow-y-auto pr-2 scrollbar-thin">
                    {isRecording ? (
                        <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100 animate-fadeIn">
                            <div className="flex items-center space-x-3">
                                <div className="w-2 h-2 bg-emerald-500 rounded-full" />
                                <span className="text-sm font-medium text-slate-700">正在实时分析摄像头数据流...</span>
                            </div>
                            <span className="text-[10px] font-mono text-slate-400">1.2ms latency</span>
                        </div>
                    ) : (
                        <div className="text-center py-6 text-slate-300 text-sm">暂无识别任务</div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
