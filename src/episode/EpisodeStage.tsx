import React from 'react';
import { AmberDefs } from '../engine/light';
import { SubtitlePolicy } from '../engine/subtitles';
import {
  getRewindShotAt,
  getRewindSubtitleAt,
  renderRewindScene,
  REWIND_DEFAULT_SUBTITLE_POLICY,
} from './rewindEpisode';
import { renderShotPart1 } from './shotsPart1';
import { renderShotPart2 } from './shotsPart2';
import {
  DEFAULT_EPISODE_SUBTITLE_POLICY,
  getShotAt,
  getSubtitleAt,
} from './timelineData';
import { renderThreeYearsShotPart1 } from './threeYearsShotsPart1';
import { renderThreeYearsShotPart2 } from './threeYearsShotsPart2';
import {
  getThreeYearsShotAt,
  getThreeYearsSubtitleAt,
  THREE_YEARS_DEFAULT_SUBTITLE_POLICY,
} from './threeYearsTimelineData';
import { renderWwiShotPart1 } from './wwiShotsPart1';
import { renderWwiShotPart2 } from './wwiShotsPart2';
import {
  getWwiShotAt,
  getWwiSubtitleAt,
  WWI_DEFAULT_SUBTITLE_POLICY,
} from './wwiTimelineData';
import { renderXero12ShotPart1 } from './xero12ShotsPart1';
import { renderXero12ShotPart2 } from './xero12ShotsPart2';
import {
  getXero12ShotAt,
  getXero12SubtitleAt,
  XERO12_DEFAULT_SUBTITLE_POLICY,
} from './xero12TimelineData';

export type EpisodeId =
  | 'Xero12MinutesAR'
  | 'Xero12MinutesEN'
  | 'fourth-return'
  | 'wwi-homecoming'
  | 'three-years'
  | 'rewind';

export interface EpisodeStageProps {
  t: number;
  episodeId?: EpisodeId;
  showSubtitles?: boolean;
  subtitlePolicy?: SubtitlePolicy;
  wideScaleCheck?: boolean;
  className?: string;
}

/**
 * 1920x1080 Shared AmberFrame / Xero 2D SVG Animation Renderer.
 * Drives «Xero12MinutesAR», «Xero12MinutesEN», «صحيت… وأمي تقول إني ميت من ٣ سنين»,
 * «الحرب العالمية الأولى», «الرجعة الرابعة», and reference episode «Rewind» as a pure function of time `t`.
 */
export const EpisodeStage: React.FC<EpisodeStageProps> = ({
  t,
  episodeId = 'Xero12MinutesAR',
  showSubtitles = true,
  subtitlePolicy,
  wideScaleCheck = false,
  className = 'w-full h-full block',
}) => {
  const isRewind = episodeId === 'rewind';
  const isWwi = episodeId === 'wwi-homecoming';
  const isThreeYears = episodeId === 'three-years';
  const isXero12Ar = episodeId === 'Xero12MinutesAR';
  const isXero12En = episodeId === 'Xero12MinutesEN';
  const isEnglish = isRewind || isXero12En;

  const effectivePolicy =
    subtitlePolicy ??
    (isRewind
      ? REWIND_DEFAULT_SUBTITLE_POLICY
      : isWwi
        ? WWI_DEFAULT_SUBTITLE_POLICY
        : isThreeYears
          ? THREE_YEARS_DEFAULT_SUBTITLE_POLICY
          : isXero12Ar || isXero12En
            ? XERO12_DEFAULT_SUBTITLE_POLICY
            : DEFAULT_EPISODE_SUBTITLE_POLICY);

  const shot = isRewind
    ? getRewindShotAt(t)
    : isWwi
      ? getWwiShotAt(t)
      : isThreeYears
        ? getThreeYearsShotAt(t)
        : isXero12Ar
          ? getXero12ShotAt('ar', t)
          : isXero12En
            ? getXero12ShotAt('en', t)
            : getShotAt(t);
  const lt = Math.max(0, t - shot.start);
  const sub =
    showSubtitles && !(isThreeYears && t >= 356.4)
      ? isRewind
        ? getRewindSubtitleAt(t, effectivePolicy)
        : isWwi
          ? getWwiSubtitleAt(t, effectivePolicy)
          : isThreeYears
            ? getThreeYearsSubtitleAt(t, effectivePolicy)
            : isXero12Ar
              ? getXero12SubtitleAt('ar', t, effectivePolicy)
              : isXero12En
                ? getXero12SubtitleAt('en', t, effectivePolicy)
                : getSubtitleAt(t, effectivePolicy)
      : null;

  const scene = isRewind
    ? renderRewindScene(t)
    : isWwi
      ? renderWwiShotPart1(shot.id, t, lt) ?? renderWwiShotPart2(shot.id, t, lt)
      : isThreeYears
        ? renderThreeYearsShotPart1(shot.id, t, lt) ?? renderThreeYearsShotPart2(shot.id, t, lt)
        : isXero12Ar
          ? renderXero12ShotPart1('ar', shot.id, t, lt, { wideScaleCheck }) ??
            renderXero12ShotPart2('ar', shot.id, t, lt)
          : isXero12En
            ? renderXero12ShotPart1('en', shot.id, t, lt, { wideScaleCheck }) ??
              renderXero12ShotPart2('en', shot.id, t, lt)
            : renderShotPart1(shot.id, t, lt) ?? renderShotPart2(shot.id, t, lt);

  const epTitle = isRewind
    ? 'Rewind'
    : isWwi
      ? 'الحرب العالمية الأولى'
      : isThreeYears
        ? 'صحيت… وأمي تقول إني ميت من ٣ سنين'
        : isXero12Ar
          ? 'Xero12MinutesAR — تقدر تصمد ١٢ دقيقة؟'
          : isXero12En
            ? 'Xero12MinutesEN — Could You Survive 12 Minutes?'
            : 'الرجعة الرابعة';

  return (
    <div className="relative w-full aspect-video bg-[#08070D] overflow-hidden select-none">
      <svg
        viewBox="0 0 1920 1080"
        preserveAspectRatio="xMidYMid meet"
        className={className}
        aria-label={`${epTitle} — ${shot.id}: ${shot.title}`}
      >
        <AmberDefs />
        <rect x={0} y={0} width={1920} height={1080} fill="#0B0912" />
        {scene}
        {/* Subtle A6 Amber Noir vignette framing */}
        <rect x={0} y={0} width={1920} height={1080} fill="url(#afVig)" pointerEvents="none" />
      </svg>

      {/* Timed Subtitles in cinema safe zone (RTL for Arabic, LTR for English episodes) */}
      {sub ? (
        <div
          dir={isEnglish ? 'ltr' : 'rtl'}
          className="pointer-events-none absolute inset-x-0 bottom-[5.5%] flex justify-center px-6"
        >
          <div className="max-w-[82%] rounded-md bg-black/75 px-5 py-2 text-center shadow-lg backdrop-blur-[2px]">
            <p
              className={`${
                isEnglish ? '' : 'font-ar'
              } text-[clamp(0.85rem,1.65vw,1.35rem)] font-semibold leading-relaxed text-[#F7F1E6]`}
            >
              {sub.text}
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
};
