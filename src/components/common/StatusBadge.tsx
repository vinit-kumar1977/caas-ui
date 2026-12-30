import React from 'react';

const StatusBadge = ({
    status,
    padding = 'px-2 py-0.5',
    fontSize = 'text-xs',
    className = ''
}) => {
    const statusStyles = {
        active: {
            main: 'bg-green-100 text-green-800 border-green-200',
            dot: 'bg-green-800'
        },
        complete: {
            main: 'bg-emerald-100 text-emerald-800 border-emerald-200',
            dot: 'bg-emerald-800'
        },
        completed: {
            main: 'bg-emerald-100 text-emerald-800 border-emerald-200',
            dot: 'bg-emerald-800'
        },
        resolved: {
            main: 'bg-teal-100 text-teal-800 border-teal-200',
            dot: 'bg-teal-800'
        },
        approved: {
            main: 'bg-green-100 text-green-700 border-green-200',
            dot: 'bg-green-700'
        },
        submitted: {
            main: 'bg-cyan-100 text-cyan-800 border-cyan-200',
            dot: 'bg-cyan-800'
        },
        in_progress: {
            main: 'bg-blue-100 text-blue-800 border-blue-200',
            dot: 'bg-blue-800'
        },
        open: {
            main: 'bg-sky-100 text-sky-800 border-sky-200',
            dot: 'bg-sky-800'
        },
        initiated: {
            main: 'bg-indigo-50 text-indigo-700 border-indigo-200 shadow-sm shadow-indigo-100/50',
            dot: 'bg-indigo-700'
        },
        forwarded: {
            main: 'bg-violet-100 text-violet-800 border-violet-200',
            dot: 'bg-violet-800'
        },
        pending: {
            main: 'bg-orange-100 text-orange-800 border-orange-200',
            dot: 'bg-orange-800'
        },
        on_hold: {
            main: 'bg-yellow-100 text-yellow-800 border-yellow-200',
            dot: 'bg-yellow-800'
        },
        draft: {
            main: 'bg-amber-100 text-amber-700 border-amber-200',
            dot: 'bg-amber-700'
        },
        suspended: {
            main: 'bg-purple-100 text-purple-800 border-purple-200',
            dot: 'bg-purple-800'
        },
        cancelled: {
            main: 'bg-red-100 text-red-800 border-red-200',
            dot: 'bg-red-800'
        },
        cancel: {
            main: 'bg-red-100 text-red-800 border-red-200',
            dot: 'bg-red-800'
        },
        rejected: {
            main: 'bg-rose-100 text-rose-700 border-rose-200',
            dot: 'bg-rose-700'
        },
        failed: {
            main: 'bg-rose-100 text-rose-800 border-rose-200',
            dot: 'bg-rose-800'
        },
        terminated: {
            main: 'bg-gray-800 text-white border-gray-900',
            dot: 'bg-white'
        },
        blocked: {
            main: 'bg-stone-200 text-stone-800 border-stone-300',
            dot: 'bg-stone-800'
        },
        inactive: {
            main: 'bg-gray-100 text-gray-600 border-gray-200',
            dot: 'bg-gray-600'
        },
        inactive: {
            main: 'bg-gray-100 text-gray-600 border-gray-200',
            dot: 'bg-gray-600'
        },
        not_started: {
            main: 'bg-slate-100 text-slate-700 border-slate-200',
            dot: 'bg-slate-700'
        },
        archived: {
            main: 'bg-zinc-100 text-zinc-600 border-zinc-300',
            dot: 'bg-zinc-600'
        },
        expired: {
            main: 'bg-orange-50 text-orange-600 border-orange-200 italic',
            dot: 'bg-orange-600'
        },
        default: {
            main: 'bg-gray-50 text-gray-800 border-gray-200',
            dot: 'bg-gray-800'
        },
        ts_approved: {
            main: 'bg-gray-50 text-gray-800 border-gray-200',
            dot: 'bg-gray-800'
        },
        credit: {
            main: 'bg-green-50 text-green-700 border-green-200',
            dot: 'bg-green-600'
        },
        debit: {
            main: 'bg-red-50 text-red-700 border-red-200',
            dot: 'bg-red-600'
        },
    };


    const normalizedStatus = status?.toLowerCase().trim().replace(/\s+/g, '_');

    const currentStyle = statusStyles[normalizedStatus] || statusStyles.default;

    const displayLabel = status
        ?.replace(/_/g, ' ')
        ?.replace(/\b\w/g, (char) => char.toUpperCase());

    return (
        <span
            className={`inline-flex inline items-center gap-1 justify-center border rounded-full font-medium ${padding} ${fontSize} ${currentStyle.main} ${className}`}
        >
            <span className={`w-1.5 h-1.5 rounded-full  ${currentStyle.dot}`}></span>
            {displayLabel || 'Unknown'}
        </span>
    );
};

export default StatusBadge;