"use strict";
const STYLES = `
/* Fullzapp Widget Styles */
.fz-widget * { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }

/* Trigger Button */
.fz-trigger { display: flex; align-items: center; justify-content: center; padding: 6px 10px; background: #e5e7eb; border: none; border-radius: 6px; cursor: pointer; transition: background 0.15s; }
.fz-trigger:hover { background: #d1d5db; }
.fz-trigger img { height: 18px; }

/* Overlay */
.fz-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.1); backdrop-filter: blur(2px); z-index: 9998; opacity: 0; transition: opacity 0.15s; }
.fz-overlay.open { opacity: 1; }

/* Dialog */
.fz-dialog { position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%) scale(0.95); z-index: 9999; background: #fff; border: 1px solid rgba(139,92,246,0.2); border-radius: 12px; padding: 16px; width: 90%; max-width: 380px; box-shadow: 0 8px 32px rgba(0,0,0,0.12); opacity: 0; transition: all 0.15s; }
.fz-dialog.open { opacity: 1; transform: translate(-50%, -50%) scale(1); }

/* Close button */
.fz-close { position: absolute; top: 8px; right: 8px; background: none; border: none; cursor: pointer; color: #9ca3af; font-size: 18px; padding: 4px 8px; border-radius: 6px; transition: all 0.15s; }
.fz-close:hover { background: #f3f4f6; color: #374151; }

/* Title */
.fz-title { font-size: 14px; font-weight: 600; color: #6d28d9; margin-bottom: 12px; }

/* Cards */
.fz-card { display: flex; align-items: center; gap: 12px; padding: 14px; border: 1px solid rgba(139,92,246,0.2); border-radius: 10px; cursor: pointer; transition: all 0.15s; margin-bottom: 10px; background: #fff; }
.fz-card:hover { box-shadow: 0 4px 12px rgba(139,92,246,0.1); border-color: rgba(139,92,246,0.4); }
.fz-card:active { transform: scale(0.98); }
.fz-card-icon { width: 40px; height: 40px; display: flex; align-items: center; justify-content: center; border-radius: 50%; background: rgba(139,92,246,0.12); font-size: 18px; flex-shrink: 0; }
.fz-card-info h3 { font-size: 13px; font-weight: 600; color: #581c87; }
.fz-card-info p { font-size: 11px; color: #6b7280; margin-top: 2px; }

/* Back button */
.fz-back { background: none; border: none; cursor: pointer; color: #9ca3af; font-size: 12px; padding: 4px 0; transition: color 0.15s; }
.fz-back:hover { color: #374151; }

/* Language toggle */
.fz-lang-toggle { display: flex; border: 1px solid #d1d5db; background: #f1f5f9; border-radius: 8px; padding: 2px; gap: 2px; }
.fz-lang-btn { border: none; background: transparent; padding: 4px 10px; border-radius: 6px; cursor: pointer; font-size: 13px; transition: all 0.15s; }
.fz-lang-btn.active { background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
.fz-lang-btn:hover:not(.active) { background: rgba(0,0,0,0.04); }

/* Badge */
.fz-badge { display: inline-block; font-size: 11px; padding: 3px 10px; border-radius: 999px; border: 1px solid rgba(59,130,246,0.3); background: rgba(59,130,246,0.1); color: #1d4ed8; margin-bottom: 10px; }
.fz-badge.success { border-color: rgba(16,185,129,0.3); background: rgba(16,185,129,0.1); color: #047857; }
.fz-badge.error { border-color: rgba(239,68,68,0.3); background: rgba(239,68,68,0.1); color: #b91c1c; }

/* Description */
.fz-desc { font-size: 11px; color: #6b7280; margin-bottom: 8px; }

/* Scroll area */
.fz-scroll { max-height: 230px; overflow-y: auto; border: 1px solid rgba(139,92,246,0.2); border-radius: 8px; padding: 10px; }

/* Copy hint */
.fz-copy-hint { font-size: 9px; font-weight: 500; text-transform: uppercase; letter-spacing: 0.05em; color: #7c3aed; opacity: 0; transition: opacity 0.15s; }
.fz-card:hover .fz-copy-hint { opacity: 1; }

/* Header row */
.fz-header-row { display: flex; align-items: center; gap: 10px; margin-bottom: 8px; }

/* Audio */
.fz-audio-center { display: flex; flex-direction: column; align-items: center; gap: 16px; padding: 24px 0; }
.fz-mic-btn { width: 80px; height: 80px; border-radius: 50%; border: 2px solid rgba(139,92,246,0.3); background: rgba(139,92,246,0.12); display: flex; align-items: center; justify-content: center; cursor: pointer; font-size: 32px; transition: all 0.15s; }
.fz-mic-btn:hover { background: rgba(139,92,246,0.2); border-color: rgba(139,92,246,0.5); transform: scale(1.05); }
.fz-mic-btn:active { transform: scale(0.95); }
.fz-mic-hint { font-size: 13px; color: #6b7280; }

/* Recording state */
.fz-rec-btn { width: 80px; height: 80px; border-radius: 50%; border: 2px solid rgba(239,68,68,0.4); background: rgba(239,68,68,0.12); display: flex; align-items: center; justify-content: center; cursor: pointer; transition: all 0.15s; position: relative; }
.fz-rec-btn:hover { background: rgba(239,68,68,0.2); }
.fz-rec-btn:active { transform: scale(0.95); }
.fz-rec-stop { width: 28px; height: 28px; border-radius: 4px; background: #ef4444; }
.fz-rec-ping { position: absolute; inset: 0; border-radius: 50%; background: rgba(239,68,68,0.2); animation: fz-ping 1.5s cubic-bezier(0,0,0.2,1) infinite; }
@keyframes fz-ping { 0% { transform: scale(1); opacity: 1; } 75%,100% { transform: scale(1.4); opacity: 0; } }
.fz-rec-timer { font-size: 24px; font-family: monospace; font-weight: 600; color: #ef4444; }
.fz-rec-label { font-size: 12px; color: #f87171; display: flex; align-items: center; gap: 6px; }
.fz-rec-dot { width: 8px; height: 8px; border-radius: 50%; background: #ef4444; animation: fz-pulse 1s ease-in-out infinite; }
@keyframes fz-pulse { 0%,100% { opacity: 1; } 50% { opacity: 0.4; } }

/* Playback */
.fz-playback { border: 1px solid rgba(139,92,246,0.2); border-radius: 10px; padding: 14px; display: flex; align-items: center; gap: 14px; }
.fz-play-btn { width: 48px; height: 48px; border-radius: 50%; border: 1px solid rgba(139,92,246,0.3); background: rgba(139,92,246,0.12); display: flex; align-items: center; justify-content: center; cursor: pointer; flex-shrink: 0; font-size: 16px; color: #7c3aed; transition: all 0.15s; }
.fz-play-btn:hover { background: rgba(139,92,246,0.2); }
.fz-play-btn:active { transform: scale(0.95); }
.fz-progress-wrap { flex: 1; }
.fz-progress-bar { height: 6px; background: rgba(139,92,246,0.1); border-radius: 999px; overflow: hidden; }
.fz-progress-fill { height: 100%; background: #8b5cf6; border-radius: 999px; transition: width 0.3s; }
.fz-progress-times { display: flex; justify-content: space-between; margin-top: 4px; font-size: 11px; color: #6b7280; font-family: monospace; }

/* Action buttons */
.fz-actions { display: flex; gap: 10px; margin-top: 14px; }
.fz-btn { flex: 1; padding: 10px; border-radius: 8px; font-size: 13px; font-weight: 500; cursor: pointer; transition: all 0.15s; text-align: center; border: none; }
.fz-btn:active { transform: scale(0.98); }
.fz-btn-discard { background: #fff; border: 1px solid rgba(139,92,246,0.2); color: #6b7280; }
.fz-btn-discard:hover { background: #f9fafb; color: #374151; }
.fz-btn-send { background: #7c3aed; color: #fff; }
.fz-btn-send:hover { background: #6d28d9; }
`;
function injectStyles() {
    const style = document.createElement("style");
    style.textContent = STYLES;
    document.head.appendChild(style);
}
