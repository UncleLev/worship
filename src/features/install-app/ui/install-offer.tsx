'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

import { shouldShowOffer } from '../lib/rules';
import {
  markAlreadyInstalled,
  promptInstall,
  recordRefusal,
  setLinkStepsOpen,
  useInstall,
} from '../model/use-install';
import {
  InstallPanel,
  InstallPanelActions,
  InstallPanelButton,
  InstallPanelText,
  InstallStatus,
  IosStepsText,
} from './install-panel';

// 'offer' is the question; 'steps' is the iPhone/iPad manual steps;
// 'thanks' is the line shown after "Не зараз"; 'closed' hides it for this page view.
type Phase = 'offer' | 'steps' | 'thanks' | 'closed';

const THANKS_MS = 5000;
const THANKS_TEXT = 'Встановити можна будь-коли зі списку пісень';

// The only place a bottom panel is rendered: the offer, its follow-ups, and the
// steps opened from the song list link.
export function InstallOffer() {
  const pathname = usePathname();
  const snap = useInstall();
  const [phase, setPhase] = useState<Phase>('offer');

  const eligible = shouldShowOffer({ ...snap, pathname, now: Date.now() });

  // Leaving the song list closes the steps the link opened.
  useEffect(() => setLinkStepsOpen(false), [pathname]);

  useEffect(() => {
    if (phase !== 'thanks') return;
    const timer = setTimeout(() => setPhase('closed'), THANKS_MS);
    return () => clearTimeout(timer);
  }, [phase]);

  const renderPanel = () => {
    // After "Не зараз" the offer is no longer eligible, but its line stays up
    // for a moment so the visitor sees it.
    const open = phase === 'thanks' || (phase !== 'closed' && eligible);
    // The link's steps replace the offer. Closing them is not a refusal (029).
    if (snap.linkStepsOpen) {
      return (
        <InstallPanel onClose={() => setLinkStepsOpen(false)}>
          <IosStepsText />
        </InstallPanel>
      );
    }
    if (!open) return null;

    if (phase === 'thanks') {
      return (
        <InstallPanel>
          <InstallPanelText>{THANKS_TEXT}</InstallPanelText>
        </InstallPanel>
      );
    }

    const isIos = snap.mode === 'ios';

    // Refusing from the offer or from the steps (CAT-INSTALL-016).
    const refuse = () => {
      recordRefusal();
      setPhase('thanks');
    };

    const install = async () => {
      if (isIos) {
        setPhase('steps');
        return;
      }
      const outcome = await promptInstall();
      if (!outcome) return;
      // Cancelled from the offer: one refusal, no message (CAT-INSTALL-014).
      if (outcome === 'dismissed') recordRefusal();
      setPhase('closed');
    };

    const markInstalled = () => {
      markAlreadyInstalled();
      setPhase('closed');
    };

    const installedButton = (
      <InstallPanelButton onClick={markInstalled}>
        Вже встановлено
      </InstallPanelButton>
    );

    if (phase === 'steps') {
      return (
        <InstallPanel>
          <IosStepsText />
          <InstallPanelActions>
            <InstallPanelButton onClick={refuse}>Не зараз</InstallPanelButton>
            {installedButton}
          </InstallPanelActions>
        </InstallPanel>
      );
    }

    return (
      <InstallPanel>
        <InstallPanelText>
          Встановіть пісенник, щоб не шукати посилання
        </InstallPanelText>
        <InstallPanelActions>
          <InstallPanelButton primary onClick={install}>
            Встановити
          </InstallPanelButton>
          <InstallPanelButton onClick={refuse}>Не зараз</InstallPanelButton>
          {isIos && installedButton}
        </InstallPanelActions>
      </InstallPanel>
    );
  };

  return (
    <>
      <InstallStatus>{phase === 'thanks' ? THANKS_TEXT : ''}</InstallStatus>
      {renderPanel()}
    </>
  );
}
