import React from 'react';
import {Composition, Still, getInputProps, getRemotionEnvironment, staticFile} from 'remotion';
import {MapScene} from './lib/MapScene';
import {SHOTS, TIMINGS, resolve} from './lib/resolve';
import {W, H, FPS} from './lib/theme';

// 预览（./scripts/dev.sh ribuluo-maps）时自动带上配音，方便对口型；正常渲染不带配音。
// 想渲染出带配音的视频：node render-all.mjs --voice
const withVoice = () => getRemotionEnvironment().isStudio || Boolean((getInputProps() as any).withVoice);

export const RemotionRoot: React.FC = () => (
  <>
    {SHOTS.map((s) => {
      const r = resolve(s.id);
      if (s.kind === 'still') {
        return <Still key={s.id} id={s.id} component={() => <MapScene spec={r.spec} k={r.k} still />} width={W} height={H} />;
      }
      const audio =
        TIMINGS.audioFile && r.audioOffset !== undefined && withVoice() ? {src: staticFile(TIMINGS.audioFile), offset: r.audioOffset} : null;
      return (
        <Composition
          key={s.id}
          id={s.id}
          component={() => <MapScene spec={r.spec} k={r.k} audio={audio} />}
          durationInFrames={Math.max(1, Math.round(r.seconds * FPS))}
          fps={FPS}
          width={W}
          height={H}
        />
      );
    })}
  </>
);
