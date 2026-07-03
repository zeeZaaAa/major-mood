import React, { useState } from 'react';

interface DateFilterModalProps {
    isOpen: boolean;
    onClose: () => void;
    onApply: (filters: { year: string; month: string; day: string }) => void;
    currentFilters: { year: string; month: string; day: string };
    onclear: () => void;
}

const DateFilterModal: React.FC<DateFilterModalProps> = ({
    isOpen,
    onClose,
    onApply,
    onclear,
    currentFilters,
}) => {
    const [year, setYear] = useState(currentFilters.year);
    const [month, setMonth] = useState(currentFilters.month);
    const [day, setDay] = useState(currentFilters.day);

    if (!isOpen) return null;

    const handleClear = () => {
        setYear('');
        setMonth('');
        setDay('');
        onclear();
    };

    const handleApply = () => {
        onApply({ year, month, day });
        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div 
                className="absolute inset-0 bg-gray-900/40 backdrop-blur-xs transition-opacity" 
                onClick={onClose}
            />

            <div className="relative w-full max-w-sm bg-white rounded-2xl shadow-xl border border-orange-100 p-6 z-10 animate-in fade-in zoom-in-95 duration-150">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider flex items-center gap-2">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4 text-orange-500">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
                        </svg>
                        Filter Timeline
                    </h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1 rounded-lg">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>

                <div className="space-y-4">
                    <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Year</label>
                        <select 
                            value={year}
                            onChange={(e) => {
                                setYear(e.target.value);
                                if (!e.target.value) { setMonth(''); setDay(''); }
                            }}
                            className="w-full text-sm font-medium border border-gray-200 rounded-xl px-3 py-2 bg-gray-50 focus:outline-none focus:border-orange-500 transition-colors"
                        >
                            <option value="">All Years</option>
                            <option value="2026">2026</option>
                            <option value="2025">2025</option>
                            <option value="2024">2024</option>
                        </select>
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Month</label>
                        <select 
                            value={month}
                            disabled={!year}
                            onChange={(e) => {
                                setMonth(e.target.value);
                                if (!e.target.value) setDay('');
                            }}
                            className="w-full text-sm font-medium border border-gray-200 rounded-xl px-3 py-2 bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:border-orange-500 transition-colors"
                        >
                            <option value="">All Months</option>
                            {Array.from({ length: 12 }, (_, i) => {
                                const mStr = String(i + 1).padStart(2, '0');
                                return <option key={mStr} value={mStr}>{new Date(2020, i).toLocaleString('default', { month: 'long' })}</option>;
                            })}
                        </select>
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Day</label>
                        <select 
                            value={day}
                            disabled={!month || !year}
                            onChange={(e) => setDay(e.target.value)}
                            className="w-full text-sm font-medium border border-gray-200 rounded-xl px-3 py-2 bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:border-orange-500 transition-colors"
                        >
                            <option value="">All Days</option>
                            {Array.from({ length: 31 }, (_, i) => {
                                const dStr = String(i + 1).padStart(2, '0');
                                return <option key={dStr} value={dStr}>{dStr}</option>;
                            })}
                        </select>
                    </div>
                </div>

                <div className="flex gap-2.5 mt-6 pt-4 border-t border-gray-100">
                    <button 
                        onClick={handleClear}
                        className="flex-1 px-4 py-2.5 text-xs font-semibold text-gray-500 bg-gray-50 hover:bg-gray-100 rounded-xl transition-colors"
                    >
                        Reset All
                    </button>
                    <button 
                        onClick={handleApply}
                        className="flex-1 px-4 py-2.5 text-xs font-semibold text-white bg-orange-500 hover:bg-orange-600 rounded-xl transition-colors shadow-sm"
                    >
                        Apply Filters
                    </button>
                </div>
            </div>
        </div>
    );
};

export default DateFilterModal;