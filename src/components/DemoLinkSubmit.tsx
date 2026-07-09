import React, { useState, useEffect } from 'react';
import { Video, CheckCircle, AlertCircle, Link, Save, HelpCircle, FileCheck } from 'lucide-react';
import { SavedDemoLink } from '../types';

interface DemoLinkSubmitProps {
  totalSoundsCount: number;
  hasVolumeSlider: boolean;
  hasStopAllButton: boolean;
}

export default function DemoLinkSubmit({
  totalSoundsCount,
  hasVolumeSlider,
  hasStopAllButton,
}: DemoLinkSubmitProps) {
  const [videoLink, setVideoLink] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [isSaved, setIsSaved] = useState<boolean>(false);

  // Load from localstorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('soundboard_demo_submission');
    if (saved) {
      try {
        const parsed: SavedDemoLink = JSON.parse(saved);
        setVideoLink(parsed.url);
        setNotes(parsed.notes);
        setIsSaved(true);
      } catch (e) {
        console.error('Failed to parse saved submission info', e);
      }
    }
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const payload: SavedDemoLink = { url: videoLink, notes };
    localStorage.setItem('soundboard_demo_submission', JSON.stringify(payload));
    setIsSaved(true);
    // Auto reset saved flash indicator after 3 seconds
    setTimeout(() => {
      setIsSaved(false);
    }, 3000);
  };

  const isLinkValid = videoLink.trim().length > 0 && (
    videoLink.startsWith('http://') || videoLink.startsWith('https://')
  );

  return (
    <div id="submission-helper-card" className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col gap-5">
      <div id="sub-header" className="flex items-center gap-2 border-b border-slate-800 pb-3">
        <FileCheck id="filecheck-icon" className="w-5 h-5 text-sky-400" />
        <h2 id="sub-title" className="font-black text-white uppercase tracking-tight text-lg">System Verification</h2>
      </div>

      {/* Dynamic Requirements Checklist */}
      <div id="requirements-checklist" className="flex flex-col gap-3 bg-slate-950 p-4 rounded-2xl border border-slate-800/60">
        <h3 id="req-title" className="text-[10px] font-black uppercase tracking-wider text-slate-500 mb-1">
          App Requirement Status
        </h3>

        {/* Req 1: 12 sounds */}
        <div id="req-item-sounds" className="flex items-center justify-between text-xs">
          <span id="req-lbl-sounds" className="text-slate-300 flex items-center gap-2">
            {totalSoundsCount >= 12 ? (
              <CheckCircle id="chk-sounds-ok" className="w-4 h-4 text-emerald-400 fill-emerald-950/20" />
            ) : (
              <AlertCircle id="chk-sounds-fail" className="w-4 h-4 text-amber-500" />
            )}
            Include at least 12 sounds
          </span>
          <span id="req-val-sounds" className="font-mono text-xs font-black text-slate-400">
            {totalSoundsCount} / 12 Sounds (OK)
          </span>
        </div>

        {/* Req 2: Volume slider */}
        <div id="req-item-volume" className="flex items-center justify-between text-xs">
          <span id="req-lbl-volume" className="text-slate-300 flex items-center gap-2">
            {hasVolumeSlider ? (
              <CheckCircle id="chk-volume-ok" className="w-4 h-4 text-emerald-400 fill-emerald-950/20" />
            ) : (
              <AlertCircle id="chk-volume-fail" className="w-4 h-4 text-amber-500" />
            )}
            Volume control slider connected
          </span>
          <span id="req-val-volume" className="font-mono text-xs font-black text-slate-400">
            {hasVolumeSlider ? 'Active' : 'Missing'}
          </span>
        </div>

        {/* Req 3: Stop All button */}
        <div id="req-item-stopall" className="flex items-center justify-between text-xs">
          <span id="req-lbl-stopall" className="text-slate-300 flex items-center gap-2">
            {hasStopAllButton ? (
              <CheckCircle id="chk-stopall-ok" className="w-4 h-4 text-emerald-400 fill-emerald-950/20" />
            ) : (
              <AlertCircle id="chk-stopall-fail" className="w-4 h-4 text-amber-500" />
            )}
            &apos;Stop All&apos; panic button ready
          </span>
          <span id="req-val-stopall" className="font-mono text-xs font-black text-slate-400">
            {hasStopAllButton ? 'Ready' : 'Missing'}
          </span>
        </div>

        {/* Req 4: Video Demo Link */}
        <div id="req-item-video" className="flex items-center justify-between text-xs">
          <span id="req-lbl-video" className="text-slate-300 flex items-center gap-2">
            {isLinkValid ? (
              <CheckCircle id="chk-video-ok" className="w-4 h-4 text-emerald-400 fill-emerald-950/20" />
            ) : (
              <AlertCircle id="chk-video-fail" className="w-4 h-4 text-amber-500" />
            )}
            Video demo link provided
          </span>
          <span id="req-val-video" className={`font-mono text-xs font-black ${isLinkValid ? 'text-emerald-400' : 'text-slate-500'}`}>
            {isLinkValid ? 'Provided' : 'Pending'}
          </span>
        </div>
      </div>

      {/* Submission Link Saver Form */}
      <form id="submission-form" onSubmit={handleSave} className="flex flex-col gap-3">
        <div id="video-link-input-group" className="flex flex-col gap-1">
          <label id="video-link-label" htmlFor="video-url" className="text-[10px] font-black uppercase tracking-wider text-slate-400 flex items-center gap-1">
            <Video id="video-label-icon" className="w-3.5 h-3.5 text-slate-500" />
            Your Video Demo URL
          </label>
          <div id="video-url-input-wrapper" className="relative flex items-center">
            <Link id="link-input-icon" className="w-4 h-4 text-slate-500 absolute left-3" />
            <input
              id="video-url"
              type="url"
              placeholder="https://www.youtube.com/watch?v=... or Loom URL"
              value={videoLink}
              onChange={(e) => {
                setVideoLink(e.target.value);
                setIsSaved(false);
              }}
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-850 bg-slate-950 text-slate-200 focus:outline-none focus:ring-1 focus:ring-sky-500"
            />
          </div>
        </div>

        <div id="submission-notes-group" className="flex flex-col gap-1">
          <label id="submission-notes-label" htmlFor="sub-notes" className="text-[10px] font-black uppercase tracking-wider text-slate-400">
            Submission Notes / Description (Optional)
          </label>
          <textarea
            id="sub-notes"
            rows={2}
            placeholder="Add any instructions, credits, or comments for the evaluation team..."
            value={notes}
            onChange={(e) => {
              setNotes(e.target.value);
              setIsSaved(false);
            }}
            className="w-full px-3 py-2 text-xs rounded-xl border border-slate-850 bg-slate-950 text-slate-200 focus:outline-none focus:ring-1 focus:ring-sky-500 resize-none"
          />
        </div>

        <button
          id="save-demo-link-btn"
          type="submit"
          disabled={videoLink.trim().length === 0}
          className="w-full mt-1 flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-600 disabled:bg-slate-950 disabled:border disabled:border-slate-800 disabled:text-slate-600 text-slate-950 text-xs font-black uppercase tracking-wider cursor-pointer disabled:cursor-not-allowed transition-all shadow-sm"
        >
          <Save id="save-btn-icon" className="w-4 h-4" />
          {isSaved ? 'Details Saved Locally!' : 'Save Submission Details'}
        </button>
      </form>

      <div id="submission-help-footer" className="text-[10px] text-slate-500 flex items-start gap-1.5 leading-relaxed bg-slate-950/40 p-2.5 rounded-lg border border-slate-850">
        <HelpCircle id="help-footer-icon" className="w-3.5 h-3.5 shrink-0 mt-0.5 text-slate-500" />
        <span>
          Save your link to persist it locally. It will keep you organized and let you easily copy it when you perform the final project upload.
        </span>
      </div>
    </div>
  );
}
