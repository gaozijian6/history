import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Player, PlayerRef} from '@remotion/player';
import {MapScene} from '../src/lib/MapScene';
import {SHOTS, Timings, resolve, listEvents, designValue, shotSeconds} from '../src/lib/resolve';
import {ALL_SPECS} from '../src/scenes/specs';
import {FPS, W, H} from '../src/lib/theme';

// 告诉地图数据加载器：现在在对时编辑器里，地图数据走 /geo/
(window as any).__SHENGJIE_EDITOR__ = true;

const r2 = (x: number) => Math.round(x * 100) / 100;
const fmt = (x: number | undefined) => (x === undefined ? '—' : x.toFixed(2));
const mmss = (x: number) => `${Math.floor(x / 60)}:${(x % 60).toFixed(1).padStart(4, '0')}`;

// 播放器里渲染的画面：跟 Remotion 渲染时一模一样
const Comp: React.FC<{id: string; timings: Timings; audioUrl: string | null}> = ({id, timings, audioUrl}) => {
  const r = resolve(id, timings);
  const audio = audioUrl && r.audioOffset !== undefined ? {src: audioUrl, offset: r.audioOffset} : null;
  return <MapScene spec={r.spec} k={r.k} audio={audio} still={r.shot.kind === 'still'} />;
};

const VIDEO_SHOTS = SHOTS; // 视频和图片都能在下拉菜单里切换

type Peaks = {rate: number; data: Float32Array; duration: number};

const App: React.FC = () => {
  const [timings, setTimings] = useState<Timings | null>(null);
  const [id, setId] = useState(VIDEO_SHOTS[0].id);
  const [frame, setFrame] = useState(0);
  const [dirty, setDirty] = useState(false);
  const [msg, setMsg] = useState('');
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [peaks, setPeaks] = useState<Peaks | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const player = useRef<PlayerRef>(null);
  const fullAudio = useRef<HTMLAudioElement>(null);

  // 读取工程里保存的对时数据
  useEffect(() => {
    fetch('/api/timings')
      .then((r) => r.json())
      .then((t: Timings) => {
        setTimings(t);
        if (t.audioFile) loadAudio();
      });
  }, []);

  const loadAudio = useCallback(async () => {
    const url = `/voice?v=${Date.now()}`;
    setAudioUrl(url);
    setMsg('正在读取配音波形…');
    try {
      const buf = await (await fetch(url)).arrayBuffer();
      const ctx = new OfflineAudioContext(1, 8000, 8000); // 降到 8kHz 读波形，省内存
      const ab = await ctx.decodeAudioData(buf);
      const ch = ab.getChannelData(0);
      const rate = 100; // 每秒 100 个点
      const step = Math.floor(ab.sampleRate / rate);
      const data = new Float32Array(Math.ceil(ch.length / step));
      for (let i = 0; i < data.length; i++) {
        let m = 0;
        for (let j = i * step; j < Math.min(ch.length, (i + 1) * step); j++) m = Math.max(m, Math.abs(ch[j]));
        data[i] = m;
      }
      setPeaks({rate, data, duration: ab.duration});
      setMsg(`配音已载入，总长 ${mmss(ab.duration)}`);
    } catch (e) {
      setMsg('配音波形读取失败，但仍可播放：' + String(e));
    }
  }, []);

  // 播放器当前帧
  useEffect(() => {
    const p = player.current;
    if (!p) return;
    const f = (e: any) => setFrame(e.detail.frame);
    p.addEventListener('frameupdate', f);
    p.addEventListener('seeked', f);
    return () => {
      p.removeEventListener('frameupdate', f);
      p.removeEventListener('seeked', f);
    };
  });

  const shot = SHOTS.find((s) => s.id === id)!;
  const spec = ALL_SPECS[id];
  const tm = timings?.shots[id] ?? {};
  const seconds = shotSeconds(shot, tm);
  const scale = seconds / (shot.designSeconds ?? shot.seconds);
  const events = useMemo(() => listEvents(spec), [id]);
  const now = frame / FPS;
  const over = tm.t ?? {};

  const valueOf = (path: string): number | undefined => {
    if (path in over) {
      const v = over[path];
      return v === null ? undefined : (v as number);
    }
    const d = designValue(spec, path);
    return d === undefined ? undefined : d * scale;
  };

  const patchShot = (fn: (s: any) => void) => {
    setTimings((old) => {
      if (!old) return old;
      const next: Timings = JSON.parse(JSON.stringify(old));
      next.shots[id] = next.shots[id] ?? {};
      fn(next.shots[id]);
      return next;
    });
    setDirty(true);
  };
  const setVal = (path: string, v: number | null | 'reset') =>
    patchShot((s) => {
      s.t = s.t ?? {};
      if (v === 'reset') delete s.t[path];
      else s.t[path] = v === null ? null : r2(Math.max(0, Math.min(seconds, v)));
    });

  const seek = (sec: number) => {
    player.current?.seekTo(Math.max(0, Math.min(Math.round(sec * FPS), Math.round(seconds * FPS) - 1)));
    setFrame(Math.round(sec * FPS));
  };

  const save = async () => {
    const r = await fetch('/api/timings', {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify(timings, null, 1)});
    if (r.ok) {
      setDirty(false);
      setMsg('已保存到工程（src/timings.json），现在渲染就会按这个时间出片');
    } else setMsg('保存失败：' + (await r.text()));
  };

  const upload = async (file: File) => {
    setMsg('正在上传配音…');
    const r = await fetch('/api/audio', {method: 'POST', headers: {'x-filename': encodeURIComponent(file.name)}, body: file});
    if (!r.ok) return setMsg('上传失败：' + (await r.text()));
    const t = await (await fetch('/api/timings')).json();
    setTimings((old) => (old ? {...old, audioFile: t.audioFile} : t));
    loadAudio();
  };

  // 快捷键：空格播放/暂停，← → 每次 0.1 秒
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).tagName === 'INPUT') return;
      if (e.code === 'Space') {
        e.preventDefault();
        player.current?.toggle();
      } else if (e.code === 'ArrowLeft') seek(now - 0.1);
      else if (e.code === 'ArrowRight') seek(now + 0.1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!timings) return <div style={{padding: 40}}>正在读取工程…</div>;

  const inputProps = {id, timings, audioUrl};
  const offset = tm.audioOffset;

  return (
    <div className="wrap">
      <div className="bar">
        <b>对时编辑器</b>
        <label>
          画面
          <select
            value={id}
            onChange={(e) => {
              setId(e.target.value);
              setFrame(0);
              setSelected(null);
            }}
          >
            {VIDEO_SHOTS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.id} {s.kind === 'still' ? '［图片］' : '［视频］'} {s.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          本段时长
          <Num value={seconds} onChange={(v) => patchShot((s) => (s.seconds = r2(Math.max(1, v))))} step={0.1} />秒
        </label>
        <button className={dirty ? 'primary' : ''} onClick={save}>
          {dirty ? '保存到工程 *' : '已保存'}
        </button>
        <span className="msg">{msg}</span>
      </div>

      <div className="audio">
        <label className="file">
          {timings.audioFile ? '换一个配音 MP3' : '载入配音 MP3'}
          <input type="file" accept="audio/*" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
        </label>
        {audioUrl ? (
          <>
            <audio ref={fullAudio} src={audioUrl} controls preload="metadata" />
            <button onClick={() => fullAudio.current && patchShot((s) => (s.audioOffset = r2(fullAudio.current!.currentTime)))}>
              把上面播放到的位置设为本段开头
            </button>
            <label>
              本段在配音里的开头
              <Num value={offset ?? 0} onChange={(v) => patchShot((s) => (s.audioOffset = r2(Math.max(0, v))))} step={0.1} />秒
              {offset === undefined ? <em>（还没设）</em> : <em>（{mmss(offset)}）</em>}
            </label>
          </>
        ) : (
          <span className="hint">载入一整条配音即可，每段在里面从哪开始，下一步再定位。</span>
        )}
      </div>

      <div className="main">
        <div className="left">
          <Player
            key={id + seconds}
            ref={player}
            component={Comp as any}
            inputProps={inputProps}
            durationInFrames={Math.max(1, Math.round(seconds * FPS))}
            fps={FPS}
            compositionWidth={W}
            compositionHeight={H}
            style={{width: '100%'}}
            controls
            clickToPlay={false}
            acknowledgeRemotionLicense
          />
          <div className="now">
            当前 <b>{now.toFixed(2)}</b> 秒 / {seconds.toFixed(1)} 秒
            {offset !== undefined ? <span>　配音位置 {mmss(offset + now)}</span> : null}
            <span className="keys">空格 播放/暂停　← → 前后 0.1 秒</span>
          </div>
          <Wave
            peaks={peaks}
            offset={offset}
            seconds={seconds}
            now={now}
            onSeek={seek}
            marks={selected ? events.filter((e) => e.key === selected).flatMap((e) => [valueOf(e.start), e.end ? valueOf(e.end) : undefined]) : []}
          />
        </div>

        <div className="right">
          {shot.kind === 'still' ? (
            <div className="stillnote">
              <p>这是一张<b>图片</b>，没有动画，只需要在剪辑时放在配音的这几段里：</p>
              {((tm as any).ranges ?? []).map((r: [number, number], i: number) => (
                <p key={i}>
                  <button onClick={() => patchShot((x) => {x.audioOffset = r[0]; x.seconds = r2(r[1] - r[0]);})}>听这一段</button>
                  　{mmss(r[0])} – {mmss(r[1])}（{(r[1] - r[0]).toFixed(1)} 秒）
                </p>
              ))}
              <p className="hint">点左边播放器的播放键，图片会配着这一段配音放出来；导出时仍是一张 PNG。</p>
            </div>
          ) : (
          <table>
            <thead>
              <tr>
                <th>类型</th>
                <th>内容</th>
                <th>开始</th>
                <th>结束</th>
                <th style={{width: 220}}>时间条</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {events.map((e) => {
                const s0 = valueOf(e.start);
                const s1 = e.end ? valueOf(e.end) : undefined;
                const changed = e.start in over || (e.end !== undefined && e.end in over);
                return (
                  <tr key={e.key} className={(selected === e.key ? 'sel ' : '') + (changed ? 'chg' : '')} onClick={() => setSelected(e.key)}>
                    <td className="grp">{e.group}</td>
                    <td className="lbl" title={e.label}>
                      {e.label}
                    </td>
                    <td>
                      <TimeCell value={s0} now={now} onSet={(v) => setVal(e.start, v)} onJump={() => s0 !== undefined && seek(s0)} />
                    </td>
                    <td>
                      {e.end ? (
                        <TimeCell value={s1} now={now} onSet={(v) => setVal(e.end!, v)} onJump={() => s1 !== undefined && seek(s1)} clearable />
                      ) : (
                        <span className="na">—</span>
                      )}
                    </td>
                    <td>
                      <Track start={s0} end={s1} seconds={seconds} now={now} onSeek={seek} />
                    </td>
                    <td>
                      {changed ? (
                        <button
                          className="mini"
                          title="还原成默认时间"
                          onClick={(ev) => {
                            ev.stopPropagation();
                            setVal(e.start, 'reset');
                            if (e.end) setVal(e.end, 'reset');
                          }}
                        >
                          还原
                        </button>
                      ) : null}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          )}
          <div className="foot">
            <button
              onClick={() => {
                if (confirm('把这一段所有手动调过的时间都还原？')) patchShot((s) => (s.t = {}));
              }}
            >
              还原本段全部时间
            </button>
            <span className="hint">橙色行是手动调过的。结束时间留"—"表示一直显示到本段结束。</span>
          </div>
        </div>
      </div>
    </div>
  );
};

const Num: React.FC<{value: number; onChange: (v: number) => void; step?: number}> = ({value, onChange, step = 0.1}) => {
  const [txt, setTxt] = useState(value.toFixed(2));
  useEffect(() => setTxt(value.toFixed(2)), [value]);
  return (
    <span className="num">
      <button className="mini" onClick={() => onChange(value - step)}>
        −
      </button>
      <input
        value={txt}
        onChange={(e) => setTxt(e.target.value)}
        onBlur={() => !isNaN(parseFloat(txt)) && onChange(parseFloat(txt))}
        onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
      />
      <button className="mini" onClick={() => onChange(value + step)}>
        +
      </button>
    </span>
  );
};

const TimeCell: React.FC<{value: number | undefined; now: number; onSet: (v: number | null) => void; onJump: () => void; clearable?: boolean}> = ({
  value,
  now,
  onSet,
  onJump,
  clearable,
}) => (
  <div className="tc" onClick={(e) => e.stopPropagation()}>
    {value === undefined ? (
      <span className="na">—</span>
    ) : (
      <Num value={value} onChange={(v) => onSet(v)} />
    )}
    <button className="mini set" title="设为播放器当前时间" onClick={() => onSet(now)}>
      ⏱当前
    </button>
    {value !== undefined ? (
      <button className="mini" title="播放器跳到这里" onClick={onJump}>
        ▶
      </button>
    ) : null}
    {clearable && value !== undefined ? (
      <button className="mini" title="不消失，一直显示到本段结束" onClick={() => onSet(null)}>
        ✕
      </button>
    ) : null}
  </div>
);

const Track: React.FC<{start?: number; end?: number; seconds: number; now: number; onSeek: (s: number) => void}> = ({start, end, seconds, now, onSeek}) => {
  const a = ((start ?? 0) / seconds) * 100;
  const b = ((end ?? seconds) / seconds) * 100;
  return (
    <div
      className="track"
      onClick={(e) => {
        e.stopPropagation();
        const r = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
        onSeek(((e.clientX - r.left) / r.width) * seconds);
      }}
    >
      <div className="seg" style={{left: `${a}%`, width: `${Math.max(0.8, b - a)}%`}} />
      <div className="head" style={{left: `${(now / seconds) * 100}%`}} />
    </div>
  );
};

// 本段对应的那一截配音波形，点一下跳过去
const Wave: React.FC<{peaks: Peaks | null; offset?: number; seconds: number; now: number; onSeek: (s: number) => void; marks: (number | undefined)[]}> = ({
  peaks,
  offset,
  seconds,
  now,
  onSeek,
  marks,
}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const w = (c.width = c.clientWidth * 2);
    const h = (c.height = 160);
    const g = c.getContext('2d')!;
    g.fillStyle = '#10202e';
    g.fillRect(0, 0, w, h);
    // 每秒一格
    g.fillStyle = 'rgba(255,255,255,0.25)';
    g.font = '20px sans-serif';
    for (let s = 0; s <= seconds; s++) {
      const x = (s / seconds) * w;
      g.fillRect(x, 0, 1, s % 5 === 0 ? 24 : 10);
      if (s % 5 === 0) g.fillText(String(s), x + 4, 22);
    }
    if (peaks && offset !== undefined) {
      g.fillStyle = '#5ec8e6';
      for (let x = 0; x < w; x++) {
        const t0 = offset + (x / w) * seconds;
        const t1 = offset + ((x + 1) / w) * seconds;
        let m = 0;
        for (let i = Math.floor(t0 * peaks.rate); i <= Math.floor(t1 * peaks.rate); i++) m = Math.max(m, peaks.data[i] ?? 0);
        const bh = Math.min(1, m * 1.6) * (h - 40);
        g.fillRect(x, (h + 24) / 2 - bh / 2, 1, Math.max(1, bh));
      }
    } else {
      g.fillStyle = 'rgba(255,255,255,0.5)';
      g.fillText(peaks ? '先设定"本段在配音里的开头"，这里就会显示对应的波形' : '载入配音后，这里显示本段的波形', 20, 90);
    }
    g.fillStyle = '#ffb347';
    marks.forEach((m) => m !== undefined && g.fillRect((m / seconds) * w - 1, 24, 3, h - 24));
    g.fillStyle = '#ff4d4d';
    g.fillRect((now / seconds) * w - 1, 0, 3, h);
  });
  return (
    <canvas
      ref={ref}
      className="wave"
      onClick={(e) => {
        const r = (e.currentTarget as HTMLCanvasElement).getBoundingClientRect();
        onSeek(((e.clientX - r.left) / r.width) * seconds);
      }}
    />
  );
};

createRoot(document.getElementById('root')!).render(<App />);
