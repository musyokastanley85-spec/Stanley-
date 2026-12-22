import { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import type { FocusState } from '../types';

interface FocusTimerProps {
  focus: FocusState;
  onUpdateLabel: (label: string) => void;
  onCompleteSession: () => void;
}

const PRESETS = [
  { id: '15', label: '15m', seconds: 15 * 60 },
  { id: '25', label: '25m', seconds: 25 * 60 },
  { id: '45', label: '45m', seconds: 45 * 60 },
  { id: 'break', label: '5m break', seconds: 5 * 60 },
];

export function FocusTimer({ focus, onUpdateLabel, onCompleteSession }: FocusTimerProps) {
  const [presetId, setPresetId] = useState('25');
  const [durationSeconds, setDurationSeconds] = useState(25 * 60);
  const [remainingSeconds, setRemainingSeconds] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [completedBanner, setCompletedBanner] = useState(false);

  useEffect(() => {
    if (!isRunning) return;
    const timer = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          setCompletedBanner(true);
          onCompleteSession();
          return durationSeconds;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isRunning, durationSeconds, onCompleteSession]);

  const handleSelectPreset = (id: string, seconds: number) => {
    setPresetId(id);
    setDurationSeconds(seconds);
    setRemainingSeconds(seconds);
    setIsRunning(false);
    setCompletedBanner(false);
  };

  const handleReset = () => {
    setIsRunning(false);
    setRemainingSeconds(durationSeconds);
    setCompletedBanner(false);
  };

  const handleToggle = () => {
    setCompletedBanner(false);
    setIsRunning((prev) => !prev);
  };

  const minutes = String(Math.floor(remainingSeconds / 60)).padStart(2, '0');
  const seconds = String(remainingSeconds % 60).padStart(2, '0');
  const progress = durationSeconds > 0 ? (durationSeconds - remainingSeconds) / durationSeconds : 0;
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);

  return (
    <section
      aria-label="Focus timer"
      className="bg-white dark:bg-[#141922] border border-slate-200 dark:border-slate-800 rounded-xl p-6"
    >
      <div className="flex items-center justify-between gap-4 mb-5">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">Focus Timer</h2>
        <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
          {focus.completedSessions} completed today
        </span>
      </div>

      {/* Interactive preset selector */}
      <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-[#0D1015] rounded-lg mb-6">
        {PRESETS.map((preset) => {
          const active = presetId === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => handleSelectPreset(preset.id, preset.seconds)}
              className={`flex-1 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${
                active
                  ? 'bg-white dark:bg-[#1E2532] text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      {/* Ring countdown */}
      <div className="flex flex-col items-center py-2">
        <div className="relative w-36 h-36 flex items-center justify-center">
          <svg className="w-36 h-36 -rotate-90" viewBox="0 0 128 128" aria-hidden="true">
            <circle
              cx="64"
              cy="64"
              r={radius}
              fill="none"
              strokeWidth="4"
              className="stroke-slate-100 dark:stroke-slate-800"
            />
            <circle
              cx="64"
              cy="64"
              r={radius}
              fill="none"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              className="stroke-blue-700 dark:stroke-blue-500 transition-[stroke-dashoffset] duration-300 ease-out"
            />
          </svg>
          <span
            className="absolute text-3xl font-mono font-medium tracking-tight text-slate-900 dark:text-slate-100 tabular-nums"
            aria-live="polite"
          >
            {minutes}:{seconds}
          </span>
        </div>

        <input
          type="text"
          value={focus.sessionLabel}
          onChange={(e) => onUpdateLabel(e.target.value)}
          aria-label="Session focus label"
          placeholder="What are you working on?"
          className="mt-4 w-full max-w-[260px] text-center text-sm text-slate-700 dark:text-slate-300 bg-transparent border-b border-transparent hover:border-slate-200 dark:hover:border-slate-700 focus:border-blue-700 dark:focus:border-blue-500 focus:outline-none py-1 transition-colors"
        />

        {completedBanner && (
          <p className="mt-2 text-xs text-emerald-700 dark:text-emerald-400">
            Session complete. Take a short breather.
          </p>
        )}

        <div className="flex items-center gap-2.5 mt-5">
          <button
            type="button"
            onClick={handleToggle}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-800 hover:bg-blue-900 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-700"
          >
            {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{isRunning ? 'Pause' : 'Start'}</span>
          </button>
          <button
            type="button"
            onClick={handleReset}
            aria-label="Reset timer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset</span>
          </button>
        </div>
      </div>
    </section>
  );
}
