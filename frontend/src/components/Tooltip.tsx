'use client';

import { useState, useRef, useLayoutEffect, useEffect, useId, useCallback } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { HelpCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

type TooltipPosition = 'top' | 'bottom' | 'left' | 'right';

const TRANSFORMS: Record<TooltipPosition, string> = {
  top: 'translateX(-50%) translateY(-100%)',
  bottom: 'translateX(-50%)',
  left: 'translateX(-100%) translateY(-50%)',
  right: 'translateY(-50%)',
};

interface TooltipProps {
  content: React.ReactNode;
  children?: React.ReactNode;
  showIcon?: boolean;
  position?: TooltipPosition;
  className?: string;
  maxWidth?: number;
  linkHref?: string;
  linkLabel?: string;
  ariaLabel?: string;
}

export function Tooltip({
  content,
  children,
  showIcon = false,
  position = 'top',
  className,
  maxWidth = 280,
  linkHref,
  linkLabel = 'Learn more',
  ariaLabel,
}: TooltipProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [isClickOpen, setIsClickOpen] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0 });
  const [isMounted, setIsMounted] = useState(false);
  const tooltipId = useId();
  const triggerRef = useRef<HTMLSpanElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const close = useCallback(() => {
    setIsVisible(false);
    setIsClickOpen(false);
  }, []);

  // Set while refocusing the trigger after Escape so that focus does not
  // reopen the tooltip the Escape handler just closed.
  const refocusSuppress = useRef(false);
  const refocusSuppressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clearRefocusSuppress = useCallback(() => {
    if (refocusSuppressTimer.current !== null) {
      clearTimeout(refocusSuppressTimer.current);
      refocusSuppressTimer.current = null;
    }
    refocusSuppress.current = false;
  }, []);

  useEffect(() => clearRefocusSuppress, [clearRefocusSuppress]);

  // Track mount state for SSR
  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (!isVisible) return;

    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node;
      if (
        triggerRef.current &&
        !triggerRef.current.contains(target) &&
        tooltipRef.current &&
        !tooltipRef.current.contains(target)
      ) {
        close();
      }
    };

    // Small delay to prevent immediate close
    const timeoutId = setTimeout(() => {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('touchstart', handleClickOutside);
    }, 50);

    return () => {
      clearTimeout(timeoutId);
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [isVisible, close]);

  // Close tooltip on viewport shifts to avoid stale positioning.
  useEffect(() => {
    if (!isVisible) return;

    window.addEventListener('resize', close);
    window.addEventListener('scroll', close, true);
    return () => {
      window.removeEventListener('resize', close);
      window.removeEventListener('scroll', close, true);
    };
  }, [isVisible, close]);

  useLayoutEffect(() => {
    if (!isVisible || !triggerRef.current) return;

    const trigger = triggerRef.current;
    const rect = trigger.getBoundingClientRect();
    const gap = 8;

    let top = 0;
    let left = 0;

    switch (position) {
      case 'top':
        top = rect.top - gap;
        left = rect.left + rect.width / 2;
        break;
      case 'bottom':
        top = rect.bottom + gap;
        left = rect.left + rect.width / 2;
        break;
      case 'left':
        top = rect.top + rect.height / 2;
        left = rect.left - gap;
        break;
      case 'right':
        top = rect.top + rect.height / 2;
        left = rect.right + gap;
        break;
    }

    // Keep tooltip within viewport
    const viewportWidth = window.innerWidth;
    if (position === 'top' || position === 'bottom') {
      const halfWidth = maxWidth / 2;
      left = Math.max(halfWidth + 8, Math.min(left, viewportWidth - halfWidth - 8));
    }

    setCoords({ top, left });
  }, [isVisible, position, maxWidth]);

  const handleClick = (e: React.MouseEvent | React.TouchEvent) => {
    e.stopPropagation();
    if (isClickOpen) {
      close();
      return;
    }
    setIsVisible(true);
    setIsClickOpen(true);
  };

  const handleMouseEnter = () => {
    if (!isClickOpen) setIsVisible(true);
  };

  const handleMouseLeave = (event: React.MouseEvent<HTMLSpanElement>) => {
    if (isClickOpen) return;

    const nextTarget = event.relatedTarget as Node | null;
    if (nextTarget && tooltipRef.current?.contains(nextTarget)) return;

    setIsVisible(false);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLSpanElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      const next = !isVisible;
      setIsVisible(next);
      setIsClickOpen(next);
      return;
    }

    if (event.key === 'Escape') {
      event.preventDefault();
      close();
    }
  };

  return (
    <>
      <span
        ref={triggerRef}
        className={cn('inline-flex items-center justify-center cursor-pointer min-w-6 min-h-6 max-lg:min-w-11 max-lg:min-h-11 max-lg:-my-1.5', className)}
        onClick={handleClick}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onFocus={() => {
          if (refocusSuppress.current) {
            clearRefocusSuppress();
            return;
          }
          setIsVisible(true);
        }}
        onBlur={(event) => {
          clearRefocusSuppress();
          if (isClickOpen) return;
          const nextTarget = event.relatedTarget as Node | null;
          if (nextTarget && tooltipRef.current?.contains(nextTarget)) return;
          setIsVisible(false);
        }}
        onKeyDown={handleKeyDown}
        tabIndex={0}
        role="button"
        aria-expanded={isVisible}
        aria-describedby={isVisible ? tooltipId : undefined}
        aria-label={ariaLabel ?? (showIcon ? 'Show more information' : undefined)}
      >
        {children}
        {showIcon && (
          <HelpCircle
            className="h-4 w-4 ml-1.5 text-blue-500 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 transition-colors flex-shrink-0"
            aria-hidden="true"
          />
        )}
      </span>

      {isMounted && isVisible && content &&
        createPortal(
          <div
            id={tooltipId}
            ref={tooltipRef}
            role="tooltip"
            style={{
              position: 'fixed',
              top: coords.top,
              left: coords.left,
              transform: TRANSFORMS[position],
              maxWidth,
              zIndex: 99999,
            }}
            onMouseEnter={() => setIsVisible(true)}
            onKeyDown={(event) => {
              if (event.key !== 'Escape') return;
              event.preventDefault();
              close();
              if (document.activeElement !== triggerRef.current) {
                clearRefocusSuppress();
                refocusSuppress.current = true;
                triggerRef.current?.focus();
                refocusSuppressTimer.current = setTimeout(clearRefocusSuppress, 0);
              }
            }}
            onMouseLeave={(event) => {
              if (isClickOpen) return;

              const nextTarget = event.relatedTarget as Node | null;
              if (nextTarget && triggerRef.current?.contains(nextTarget)) return;

              setIsVisible(false);
            }}
            className={cn(
              'px-3 py-2 text-xs font-normal leading-relaxed whitespace-pre-line',
              'bg-gray-900 text-white dark:bg-gray-100 dark:text-gray-900',
              'rounded-md shadow-xl border border-gray-700 dark:border-gray-300'
            )}
          >
            {content}
            {linkHref && (
              <div className="mt-2 pt-2 border-t border-white/15 dark:border-gray-700">
                <Link
                  href={linkHref}
                  className="text-[11px] font-semibold text-blue-300 hover:text-blue-200 dark:text-blue-700 dark:hover:text-blue-900 underline underline-offset-2"
                  onClick={close}
                >
                  {linkLabel}
                </Link>
              </div>
            )}
          </div>,
          document.body
        )}
    </>
  );
}

/**
 * HeaderTooltip - A table header with an integrated tooltip icon
 */
interface HeaderTooltipProps {
  label: string;
  tooltip: React.ReactNode;
  className?: string;
  linkHref?: string;
  linkLabel?: string;
}

export function HeaderTooltip({ label, tooltip, className, linkHref, linkLabel }: HeaderTooltipProps) {
  return (
    <Tooltip content={tooltip} showIcon position="bottom" className={className} linkHref={linkHref} linkLabel={linkLabel}>
      <span>{label}</span>
    </Tooltip>
  );
}
