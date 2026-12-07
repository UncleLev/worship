'use client';

import { shouldShowLink } from '../lib/rules';
import {
  promptInstall,
  setLinkStepsOpen,
  useInstall,
} from '../model/use-install';

import styles from './install-link.module.scss';

// Shown on the song list. Starting installation here never counts a refusal
// (CAT-INSTALL-028). The manual steps are rendered by InstallOffer.
export function InstallLink() {
  const { mode } = useInstall();

  if (!shouldShowLink(mode)) return null;

  const handleClick = () => {
    if (mode === 'prompt') promptInstall();
    if (mode === 'ios') setLinkStepsOpen(true);
  };

  return (
    <button type="button" className={styles.link} onClick={handleClick}>
      Встановити застосунок
    </button>
  );
}
