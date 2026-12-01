import React, { useEffect, useState, useCallback } from 'react';
import {
  Power,
  Globe,
  Monitor,
  Laptop,
  Smartphone,
  Clock,
  ShieldAlert,
  Loader2,
  AlertTriangle
} from 'lucide-react';

/**
 * Props:
 * - session: object (optional) - session metadata { ipAddress, userAgent, fullUserAgent, os, device, loginAt, lastActivityAt }
 * - itemName: string (optional) - fallback label if session object is not provided
 * - title: string (optional) - modal title (default: "Terminate Session")
 * - description: string (optional) - custom cautionary message
 */
const TerminateSessionModal = ({
  isOpen,
  onClose,
  onConfirm,
  session = null,
  itemName = '',
  title = 'Terminate Session',
  description,
  isPending = false,
}) => {
  const [shouldRender, setShouldRender] = useState(isOpen);
  const [visible, setVisible] = useState(false);

 
  useEffect(() => {
    if (isOpen) {
      setShouldRender(true);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setVisible(true);
        });
      });
    } else {
      setVisible(false);
      const timer = setTimeout(() => {
        setShouldRender(false);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);


  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === 'Escape' && !isPending) {
        onClose();
      }
    },
    [onClose, isPending]
  );

  useEffect(() => {
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }
  }, [isOpen, handleKeyDown]);

  if (!shouldRender) return null;

  const hasSessionDetails =
    session &&
    (session.ipAddress || session.userAgent || session.os || session.device || session.loginAt);

  const displayName =
    itemName ||
    (session
      ? `${session.ipAddress || 'Session'} ${session.userAgent && session.userAgent !== '—' ? `(${session.userAgent})` : ''}`
      : 'this session');

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="terminate-session-title"
    >
      <div
        className={`fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity duration-300 ease-in-out ${
          visible ? 'opacity-100' : 'opacity-0'
        }`}
        onClick={() => !isPending && onClose()}
      />
      <div
        className={`relative bg-card text-card-foreground w-full max-w-md rounded-2xl border border-border shadow-2xl flex flex-col overflow-hidden transition-all duration-300 ease-out z-10 ${
          visible
            ? 'opacity-100 scale-100 translate-y-0'
            : 'opacity-0 scale-95 translate-y-3'
        }`}
      >
        <div className="flex items-center gap-3 px-5 py-4 border-b border-border/70 bg-muted/20">
          <div className="w-9 h-9 rounded-xl bg-red-500/10 text-red-600 dark:bg-red-500/20 dark:text-red-400 flex items-center justify-center shrink-0 ring-4 ring-red-500/5">
            <Power size={18} className="stroke-[2.5]" />
          </div>
          <div>
            <h3 id="terminate-session-title" className="text-base font-semibold text-foreground tracking-tight">
              {title}
            </h3>
            <p className="text-xs text-muted-foreground">
              Revoke access and log out this device
            </p>
          </div>
        </div>
        <div className="p-5 space-y-4">
          <p className="text-sm text-foreground/80 leading-relaxed">
            {description || (
              <>
                Are you sure you want to terminate{' '}
                <span className="font-semibold text-foreground">{displayName}</span>?
              </>
            )}
          </p>
          {hasSessionDetails && (
            <div className="rounded-xl border border-border bg-muted/30 p-3.5 space-y-2.5 text-xs">
              <div className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                Session Information
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-foreground/90">
                {session.ipAddress && session.ipAddress !== '—' && (
                  <div className="flex items-center gap-2">
                    <Globe size={14} className="text-muted-foreground shrink-0" />
                    <span className="font-mono text-[11px] truncate">
                      {session.ipAddress}
                    </span>
                  </div>
                )}

                {(session.os || session.device) && (
                  <div className="flex items-center gap-2">
                    <span className="truncate">
                      {[session.os, session.device]
                        .filter((v) => v && v !== '—')
                        .join(' • ') || 'Device'}
                    </span>
                  </div>
                )}

                {session.userAgent && session.userAgent !== '—' && (
                  <div className="flex items-center gap-2 col-span-1 sm:col-span-2">
                    <span className="w-3.5 h-3.5 rounded-full bg-primary/10 text-primary flex items-center justify-center text-[9px] font-bold shrink-0">
                      B
                    </span>
                    <span className="truncate" title={session.fullUserAgent || session.userAgent}>
                      {session.userAgent}
                    </span>
                  </div>
                )}

                {session.loginAt && session.loginAt !== '—' && (
                  <div className="flex items-center gap-2 col-span-1 sm:col-span-2">
                    <Clock size={14} className="text-muted-foreground shrink-0" />
                    <span className="text-muted-foreground text-[11px]">
                      Logged in:{' '}
                      <span className="text-foreground font-medium">{session.loginAt}</span>
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2.5 px-5 py-3.5 border-t border-border/70 bg-muted/10">
          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            className="px-4 py-2 border border-input rounded-lg text-foreground hover:bg-muted disabled:opacity-50 transition-colors font-medium text-xs cursor-pointer shadow-2xs"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={isPending}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg disabled:opacity-50 flex items-center gap-2 transition-all font-medium text-xs shadow-xs hover:shadow cursor-pointer active:scale-[0.98]"
          >
            {isPending ? (
              <>
                <Loader2 size={14} className="animate-spin" />
                <span>Terminating...</span>
              </>
            ) : (
              <>
                <Power size={14} className="stroke-[2.5]" />
                <span>Terminate Session</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default TerminateSessionModal;
