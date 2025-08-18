/**
 * Anti-spam utilities for forms throughout the application
 */
import { useState } from 'react';

export interface SpamCheckConfig {
  minSubmissionInterval?: number; // milliseconds between submissions
  honeypotField?: string; // name of honeypot field
  maxFormFillTime?: number; // maximum time to fill form (too fast = bot)
  minFormFillTime?: number; // minimum time to fill form (too fast = bot)
}

export interface SpamCheckState {
  honeypot: string;
  submitTime: number | null;
  formStartTime: number;
}

export const DEFAULT_SPAM_CONFIG: Required<SpamCheckConfig> = {
  minSubmissionInterval: 3000, // 3 seconds
  honeypotField: 'website',
  maxFormFillTime: 300000, // 5 minutes
  minFormFillTime: 2000 // 2 seconds
};

/**
 * Initialize spam check state for a form
 */
export function initSpamCheck(): SpamCheckState {
  return {
    honeypot: '',
    submitTime: null,
    formStartTime: Date.now()
  };
}

/**
 * Check if a form submission should be blocked for spam
 */
export function checkSpam(
  state: SpamCheckState,
  config: SpamCheckConfig = {}
): { isSpam: boolean; reason?: string } {
  const finalConfig = { ...DEFAULT_SPAM_CONFIG, ...config };
  const currentTime = Date.now();
  const fillTime = currentTime - state.formStartTime;

  // Honeypot check - silent fail
  if (state.honeypot) {
    return { isSpam: true, reason: 'honeypot' };
  }

  // Rate limiting check
  if (state.submitTime && currentTime - state.submitTime < finalConfig.minSubmissionInterval) {
    return { isSpam: true, reason: 'rate_limit' };
  }

  // Form filled too quickly (likely bot)
  if (fillTime < finalConfig.minFormFillTime) {
    return { isSpam: true, reason: 'too_fast' };
  }

  // Form took too long (unlikely but could indicate automated behavior)
  if (fillTime > finalConfig.maxFormFillTime) {
    return { isSpam: true, reason: 'too_slow' };
  }

  return { isSpam: false };
}

/**
 * Generate honeypot field props
 */
export function getHoneypotProps(state: SpamCheckState, setter: (value: string) => void) {
  return {
    type: 'text' as const,
    name: DEFAULT_SPAM_CONFIG.honeypotField,
    value: state.honeypot,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setter(e.target.value),
    style: { 
      position: 'absolute' as const, 
      left: '-9999px', 
      width: '1px', 
      height: '1px',
      opacity: 0,
      pointerEvents: 'none' as const
    },
    tabIndex: -1,
    autoComplete: 'off' as const,
    'aria-hidden': true
  };
}

/**
 * React hook for spam protection
 */
export function useSpamProtection(config: SpamCheckConfig = {}) {
  const [spamState, setSpamState] = useState<SpamCheckState>(initSpamCheck);

  const updateHoneypot = (value: string) => {
    setSpamState(prev => ({ ...prev, honeypot: value }));
  };

  const updateSubmitTime = () => {
    setSpamState(prev => ({ ...prev, submitTime: Date.now() }));
  };

  const checkForSpam = () => {
    return checkSpam(spamState, config);
  };

  const honeypotProps = getHoneypotProps(spamState, updateHoneypot);

  return {
    spamState,
    updateHoneypot,
    updateSubmitTime,
    checkForSpam,
    honeypotProps
  };
}