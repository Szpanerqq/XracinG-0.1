export type RadioStationId =
  | 'all_musics'
  | 'los_santos'
  | 'horizon_rock'
  | 'phonk_rave'
  | 'polski_rap'
  | 'off';

export interface RadioTrack {
  id: string;
  title: string;
  artist: string;
  youtubeIds: string[];
  itunesQuery: string;
}

export interface RadioStation {
  id: Exclude<RadioStationId, 'off'>;
  name: string;
  shortName: string;
  genre: string;
  accentColor: string;
  tracks: RadioTrack[];
}

const GENRE_STATIONS: RadioStation[] = [
  {
    id: 'los_santos',
    name: 'Radio Los Santos',
    shortName: 'Los Santos FM',
    genre: 'West Coast · G-Funk · Rap',
    accentColor: '#f59e0b',
    tracks: [
      {
        id: 'welcome_los_santos',
        title: 'Welcome to Los Santos',
        artist: 'Oh No · GTA V',
        youtubeIds: ['KzKvPrIPVbE', 'Ibaze-ZF3Vk'],
        itunesQuery: 'Oh No Welcome to Los Santos',
      },
      {
        id: 'hood_gone_love_it',
        title: 'Hood Gone Love It',
        artist: 'Jay Rock ft. Kendrick Lamar',
        youtubeIds: ['_eXLCd40qSQ'],
        itunesQuery: 'Jay Rock Hood Gone Love It',
      },
      {
        id: 'california_love',
        title: 'California Love',
        artist: '2Pac ft. Dr. Dre',
        youtubeIds: ['RVuLwqdOPlo', 'J7_bMdYfSws'],
        itunesQuery: '2Pac California Love',
      },
      {
        id: 'ambitionz_az_a_ridah',
        title: 'Ambitionz Az a Ridah',
        artist: '2Pac',
        youtubeIds: ['77nB_9uIcN4'],
        itunesQuery: '2Pac Ambitionz Az a Ridah',
      },
      {
        id: 'still_dre',
        title: 'Still D.R.E.',
        artist: 'Dr. Dre ft. Snoop Dogg',
        youtubeIds: ['RfxixXmucnU', '_CL6n0FJZpk'],
        itunesQuery: 'Dr. Dre Still D.R.E.',
      },
      {
        id: 'nuthin_but_g_thang',
        title: 'Nuthin\' But a "G" Thang',
        artist: 'Dr. Dre ft. Snoop Dogg',
        youtubeIds: ['Ne_hVxwEGCg', '8GliyDgAGQI'],
        itunesQuery: 'Dr. Dre Nuthin But a G Thang',
      },
      {
        id: 'you_know_how_we_do_it',
        title: 'You Know How We Do It',
        artist: 'Ice Cube',
        youtubeIds: ['rzRqEWJYwX4'],
        itunesQuery: 'Ice Cube You Know How We Do It',
      },
      {
        id: 'no_more_questions',
        title: "No More ?'s",
        artist: 'Eazy-E',
        youtubeIds: ['S7y2ZfyRF_g', '93sJaP5lJjY'],
        itunesQuery: 'Eazy-E No More Questions',
      },
      {
        id: 'gangsta_gangsta',
        title: 'Gangsta Gangsta',
        artist: 'N.W.A',
        youtubeIds: ['aCAkHFavEdw', 'GUb2qo5XF3U'],
        itunesQuery: 'N.W.A Gangsta Gangsta',
      },
      {
        id: 'regulate',
        title: 'Regulate',
        artist: 'Warren G & Nate Dogg',
        youtubeIds: ['1plPyJdXKIY'],
        itunesQuery: 'Warren G Regulate',
      },
      {
        id: 'in_da_club',
        title: 'In Da Club',
        artist: '50 Cent',
        youtubeIds: ['QAZHSMvsUGo', '5qm8PH4xAss'],
        itunesQuery: '50 Cent In Da Club',
      },
    ],
  },
  {
    id: 'horizon_rock',
    name: 'Horizon Pulse & Rock',
    shortName: 'Horizon Rock FM',
    genre: 'Rock · Indie · Synth · Elektro',
    accentColor: '#e11d48',
    tracks: [
      {
        id: 'welcome_to_the_jungle',
        title: 'Welcome to the Jungle',
        artist: "Guns N' Roses",
        youtubeIds: ['CP3sn7T0rxY', 'o1tj2zJ2Wvg'],
        itunesQuery: "Guns N' Roses Welcome to the Jungle",
      },
      {
        id: 'west_end_girls',
        title: 'West End Girls',
        artist: 'Pet Shop Boys',
        youtubeIds: ['f_fcSzKVzxI', 'p3j2NYZ8FKs'],
        itunesQuery: 'Pet Shop Boys West End Girls',
      },
      {
        id: 'smashing_1979',
        title: '1979',
        artist: 'The Smashing Pumpkins',
        youtubeIds: ['L947FXoFdDE', 'A8Q8knzuEXA'],
        itunesQuery: 'Smashing Pumpkins 1979',
      },
      {
        id: 'no_one_knows',
        title: 'No One Knows',
        artist: 'Queens of the Stone Age',
        youtubeIds: ['s88r_q7oufE'],
        itunesQuery: 'Queens of the Stone Age No One Knows',
      },
      {
        id: 'club_foot',
        title: 'Club Foot',
        artist: 'Kasabian',
        youtubeIds: ['lk5iMgG-WJI'],
        itunesQuery: 'Kasabian Club Foot',
      },
      {
        id: 'harder_better_faster_stronger',
        title: 'Harder, Better, Faster, Stronger',
        artist: 'Daft Punk',
        youtubeIds: ['gAjR4_CbPpQ'],
        itunesQuery: 'Daft Punk Harder Better Faster Stronger',
      },
      {
        id: 'dzem_whisky',
        title: 'Whisky',
        artist: 'Dżem',
        youtubeIds: ['MOvTSE74-_Q', 'Qz4jpBh_UMs'],
        itunesQuery: 'Dzem Whisky',
      },
      {
        id: 'a_punk',
        title: 'A-Punk',
        artist: 'Vampire Weekend',
        youtubeIds: ['9a6pxhJNwhk', '_XC2mqcMMGQ'],
        itunesQuery: 'Vampire Weekend A-Punk',
      },
      {
        id: 'billie_jean',
        title: 'Billie Jean',
        artist: 'Michael Jackson',
        youtubeIds: ['QRidtXn0u7k', 'Zi_XLOBDo_Y'],
        itunesQuery: 'Michael Jackson Billie Jean',
      },
      {
        id: 'midnight_city',
        title: 'Midnight City',
        artist: 'M83',
        youtubeIds: ['1D2ItvuOlV4', 'dX3k_QDnzHE'],
        itunesQuery: 'M83 Midnight City',
      },
    ],
  },
  {
    id: 'phonk_rave',
    name: 'Bass Arena & Phonk',
    shortName: 'Phonk & Rave',
    genre: 'Drift Phonk · Funk · Euro-Klub',
    accentColor: '#c026d3',
    tracks: [
      {
        id: 'rave_dxrk',
        title: 'RAVE',
        artist: 'Dxrk ダーク',
        youtubeIds: ['PTZgxW_3LIQ', 'MSOicpJrkoU'],
        itunesQuery: 'Dxrk RAVE',
      },
      {
        id: 'ghost_phonk_me',
        title: 'GHOST!',
        artist: 'phonk.me',
        youtubeIds: ['bCQqPUuxyKY'],
        itunesQuery: 'phonk.me GHOST',
      },
      {
        id: 'automotivo_bibi_fogosa',
        title: 'AUTOMOTIVO BIBI FOGOSA',
        artist: 'Bibi Babydoll',
        youtubeIds: ['PgF29M69QXg'],
        itunesQuery: 'Bibi Babydoll Automotivo Bibi Fogosa',
      },
      {
        id: 'life_in_rio',
        title: 'LIFE IN RIO',
        artist: 'Slowboy',
        youtubeIds: ['lg7Qe6VoLFE', 'XJbCqHSObwA'],
        itunesQuery: 'Slowboy LIFE IN RIO',
      },
      {
        id: 'bialy_wegorz',
        title: 'Gdzie jest biały węgorz ?',
        artist: 'Cypis',
        youtubeIds: ['qrxv0JNVtgY', 'BKnupj4IuJw'],
        itunesQuery: 'Cypis Gdzie jest bialy wegorz',
      },
    ],
  },
  {
    id: 'polski_rap',
    name: 'Polski Rap & Ulica FM',
    shortName: 'Polski Rap FM',
    genre: 'Klasyk · Horrorcore · Trap',
    accentColor: '#38bdf8',
    tracks: [
      {
        id: 'peja_997',
        title: '997',
        artist: 'Peja · Slums Attack',
        youtubeIds: ['8LAnx4QQvoY', 'sPyJf5vsil8'],
        itunesQuery: 'Slums Attack 997',
      },
      {
        id: 'peja_stracony_dzien',
        title: 'Kolejny stracony dzień',
        artist: 'Peja · Slums Attack',
        youtubeIds: ['sbQK7tuQa1A', 'dycoSI-j-_k'],
        itunesQuery: 'Peja Kolejny stracony dzien',
      },
      {
        id: 'ostr_tabasko',
        title: 'Tabasko',
        artist: 'O.S.T.R.',
        youtubeIds: ['vVxJbrJLS8c', 'sY2hm-vrpBY'],
        itunesQuery: 'O.S.T.R. Tabasko',
      },
      {
        id: 'malik_jagodzianki',
        title: 'Jagodzianki',
        artist: 'Malik Montana',
        youtubeIds: ['JcV-q-Mv06U', 'n7M9XfJAVZ8'],
        itunesQuery: 'Malik Montana Jagodzianki',
      },
      {
        id: 'slon_love_forever',
        title: 'Love Forever',
        artist: 'Słoń',
        youtubeIds: ['2niV_7eEK40', 'R1m8NOVmalk'],
        itunesQuery: 'Slon WSRH',
      },
      {
        id: 'taco_nastepna_stacja',
        title: 'Następna stacja',
        artist: 'Taco Hemingway',
        youtubeIds: ['TZgBIbqtDnQ'],
        itunesQuery: 'Taco Hemingway',
      },
      {
        id: 'sentino_casablanca',
        title: 'Casablanca',
        artist: 'Sentino',
        youtubeIds: ['B0B_mQZfeiY'],
        itunesQuery: 'Sentino Casablanca',
      },
    ],
  },
];

const ALL_TRACKS: RadioTrack[] = GENRE_STATIONS.flatMap((st) => st.tracks);

export const RADIO_STATIONS: RadioStation[] = [
  {
    id: 'all_musics',
    name: 'ALL MUSICS · Wszystkie Hity',
    shortName: 'ALL MUSICS',
    genre: `Wszystkie stacje · ${ALL_TRACKS.length} utworów`,
    accentColor: '#22c55e',
    tracks: ALL_TRACKS,
  },
  ...GENRE_STATIONS,
];

export interface RadioSnapshot {
  stationId: RadioStationId;
  stationName: string;
  stationShortName: string;
  genre: string;
  accentColor: string;
  trackTitle: string;
  trackArtist: string;
  trackIndex: number;
  trackCount: number;
  muted: boolean;
  volume: number;
  unlocked: boolean;
  isPlaying: boolean;
  buffering: boolean;
}

interface YTPlayer {
  loadVideoById: (videoId: string) => void;
  playVideo: () => void;
  pauseVideo: () => void;
  stopVideo: () => void;
  mute: () => void;
  unMute: () => void;
  setVolume: (vol: number) => void;
  destroy: () => void;
}

interface YTGlobal {
  Player: new (
    elementId: string | HTMLElement,
    options: {
      width?: string | number;
      height?: string | number;
      videoId?: string;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: () => void;
        onStateChange?: (e: { data: number }) => void;
        onError?: (e: { data: number }) => void;
      };
    }
  ) => YTPlayer;
  PlayerState: {
    ENDED: number;
    PLAYING: number;
    PAUSED: number;
    BUFFERING: number;
    CUED: number;
  };
}

let ytApiPromise: Promise<YTGlobal | null> | null = null;

function loadYouTubeIframeAPI(): Promise<YTGlobal | null> {
  if (typeof window === 'undefined') return Promise.resolve(null);
  const w = window as unknown as {
    YT?: YTGlobal;
    onYouTubeIframeAPIReady?: () => void;
  };
  if (w.YT && typeof w.YT.Player === 'function') {
    return Promise.resolve(w.YT);
  }
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise((resolve) => {
    let settled = false;
    const finish = (yt: YTGlobal | null) => {
      if (settled) return;
      settled = true;
      resolve(yt);
    };

    const prevReady = w.onYouTubeIframeAPIReady;
    w.onYouTubeIframeAPIReady = () => {
      prevReady?.();
      finish(w.YT ?? null);
    };

    if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.async = true;
      tag.onerror = () => finish(null);
      document.head.appendChild(tag);
    }

    window.setTimeout(() => {
      if (w.YT && typeof w.YT.Player === 'function') {
        finish(w.YT);
      } else {
        finish(null);
      }
    }, 6500);
  });

  return ytApiPromise;
}

export class RadioEngine {
  private stationId: RadioStationId;
  private trackIndex = 0;
  private candidateIndex = 0;
  private muted: boolean;
  private volume: number;
  private unlocked = false;
  private isPlaying = false;
  private buffering = false;
  private disposed = false;

  private hostEl: HTMLDivElement | null = null;
  private ytPlayer: YTPlayer | null = null;
  private ytReady = false;
  private ytUnavailable = false;
  private fallbackAudio: HTMLAudioElement | null = null;
  private sfxCtx: AudioContext | null = null;
  private itunesCache = new Map<string, string | null>();
  private loadSeq = 0;

  private listeners = new Set<(snap: RadioSnapshot) => void>();

  constructor(
    initialStation: RadioStationId = 'los_santos',
    initialVolume = 0.55,
    initialMuted = false
  ) {
    this.stationId = initialStation;
    this.volume = Math.max(0, Math.min(1, initialVolume));
    this.muted = initialMuted;
    this.initPlayer();
  }

  private getCurrentTrack(): RadioTrack | null {
    if (this.stationId === 'off') return null;
    const station =
      RADIO_STATIONS.find((s) => s.id === this.stationId) ?? RADIO_STATIONS[0];
    return station.tracks[this.trackIndex % station.tracks.length];
  }

  private initPlayer(): void {
    if (typeof document === 'undefined' || this.hostEl) return;

    const host = document.createElement('div');
    host.id = 'xracing-yt-radio-host';
    host.style.position = 'fixed';
    host.style.bottom = '0';
    host.style.left = '0';
    host.style.width = '220px';
    host.style.height = '124px';
    host.style.opacity = '0.001';
    host.style.pointerEvents = 'none';
    host.style.zIndex = '-10';
    document.body.appendChild(host);
    this.hostEl = host;

    const child = document.createElement('div');
    host.appendChild(child);

    void loadYouTubeIframeAPI().then((YT) => {
      if (this.disposed) return;
      if (!YT || !this.hostEl) {
        this.ytUnavailable = true;
        if (this.unlocked && this.stationId !== 'off') {
          this.playCurrentTrack();
        }
        return;
      }

      const initialTrack = this.getCurrentTrack();
      this.ytPlayer = new YT.Player(child, {
        width: 220,
        height: 124,
        videoId: initialTrack?.youtubeIds[0],
        playerVars: {
          autoplay: 0,
          controls: 0,
          disablekb: 1,
          fs: 0,
          iv_load_policy: 3,
          modestbranding: 1,
          playsinline: 1,
          rel: 0,
          origin: window.location.origin,
        },
        events: {
          onReady: () => {
            if (this.disposed) return;
            this.ytReady = true;
            this.syncAudioLevels();
            if (this.unlocked && this.stationId !== 'off') {
              this.playCurrentTrack();
            }
          },
          onStateChange: (e: { data: number }) => {
            if (this.disposed) return;
            const state = e.data;
            if (state === 1) {
              // PLAYING
              this.isPlaying = true;
              this.buffering = false;
              this.emit();
            } else if (state === 3) {
              // BUFFERING
              this.buffering = true;
              this.emit();
            } else if (state === 2) {
              // PAUSED
              this.isPlaying = false;
              this.buffering = false;
              this.emit();
            } else if (state === 5) {
              // CUED
              if (this.unlocked && !this.muted && this.stationId !== 'off') {
                this.ytPlayer?.playVideo();
              }
            } else if (state === 0) {
              // ENDED -> seamless continuous next track
              this.isPlaying = false;
              this.nextTrack();
            }
          },
          onError: () => {
            if (this.disposed || this.stationId === 'off') return;
            this.handleTrackError();
          },
        },
      });
    });
  }

  public subscribe(fn: (snap: RadioSnapshot) => void): () => void {
    this.listeners.add(fn);
    fn(this.getSnapshot());
    return () => {
      this.listeners.delete(fn);
    };
  }

  private emit(): void {
    const snap = this.getSnapshot();
    this.listeners.forEach((fn) => fn(snap));
  }

  public getSnapshot(): RadioSnapshot {
    if (this.stationId === 'off') {
      return {
        stationId: 'off',
        stationName: 'Radio Wyłączone',
        stationShortName: 'Radio OFF',
        genre: 'Cisza / Tylko silnik',
        accentColor: '#64748b',
        trackTitle: 'Brak odtwarzania',
        trackArtist: 'Wybierz stację radiową',
        trackIndex: 0,
        trackCount: 0,
        muted: this.muted,
        volume: this.volume,
        unlocked: this.unlocked,
        isPlaying: false,
        buffering: false,
      };
    }
    const station =
      RADIO_STATIONS.find((s) => s.id === this.stationId) ?? RADIO_STATIONS[0];
    const safeIdx = this.trackIndex % station.tracks.length;
    const track = station.tracks[safeIdx];
    return {
      stationId: station.id,
      stationName: station.name,
      stationShortName: station.shortName,
      genre: station.genre,
      accentColor: station.accentColor,
      trackTitle: track.title,
      trackArtist: track.artist,
      trackIndex: safeIdx,
      trackCount: station.tracks.length,
      muted: this.muted,
      volume: this.volume,
      unlocked: this.unlocked,
      isPlaying: this.isPlaying,
      buffering: this.buffering,
    };
  }

  private syncAudioLevels(): void {
    if (this.ytReady && this.ytPlayer) {
      this.ytPlayer.setVolume(Math.round(this.volume * 100));
      if (this.muted || this.stationId === 'off') {
        this.ytPlayer.mute();
      } else {
        this.ytPlayer.unMute();
      }
    }
    if (this.fallbackAudio) {
      this.fallbackAudio.volume = this.volume;
      this.fallbackAudio.muted = this.muted || this.stationId === 'off';
    }
  }

  private stopFallbackAudio(): void {
    if (this.fallbackAudio) {
      this.fallbackAudio.pause();
      this.fallbackAudio.onended = null;
      this.fallbackAudio.onerror = null;
      this.fallbackAudio = null;
    }
  }

  private playCurrentTrack(): void {
    const track = this.getCurrentTrack();
    if (!track || this.stationId === 'off') return;

    const seq = ++this.loadSeq;
    this.stopFallbackAudio();
    this.buffering = true;
    this.emit();

    if (!this.ytUnavailable && this.ytReady && this.ytPlayer) {
      const videoId = track.youtubeIds[this.candidateIndex];
      if (videoId) {
        this.syncAudioLevels();
        this.ytPlayer.loadVideoById(videoId);
        this.ytPlayer.playVideo();
        return;
      }
    }

    // Fallback to official Apple iTunes studio audio if YouTube embed unavailable
    if (this.ytUnavailable || this.candidateIndex >= track.youtubeIds.length) {
      void this.playItunesFallback(track, seq);
    }
  }

  private handleTrackError(): void {
    const track = this.getCurrentTrack();
    if (!track) return;
    this.candidateIndex++;
    if (this.candidateIndex < track.youtubeIds.length && this.ytReady && this.ytPlayer) {
      this.playCurrentTrack();
    } else {
      const seq = ++this.loadSeq;
      void this.playItunesFallback(track, seq);
    }
  }

  private async playItunesFallback(track: RadioTrack, seq: number): Promise<void> {
    try {
      let url = this.itunesCache.get(track.id);
      if (url === undefined) {
        const resp = await fetch(
          `https://itunes.apple.com/search?term=${encodeURIComponent(track.itunesQuery)}&country=PL&entity=song&limit=1`
        );
        const json = (await resp.json()) as {
          results?: { previewUrl?: string }[];
        };
        url = json.results?.[0]?.previewUrl ?? null;
        if (!url) {
          const respUs = await fetch(
            `https://itunes.apple.com/search?term=${encodeURIComponent(track.itunesQuery)}&country=US&entity=song&limit=1`
          );
          const jsonUs = (await respUs.json()) as {
            results?: { previewUrl?: string }[];
          };
          url = jsonUs.results?.[0]?.previewUrl ?? null;
        }
        this.itunesCache.set(track.id, url);
      }

      if (this.disposed || seq !== this.loadSeq || this.stationId === 'off') return;
      if (!url) {
        this.buffering = false;
        this.isPlaying = false;
        this.nextTrack();
        return;
      }

      this.stopFallbackAudio();
      const audio = new Audio(url);
      audio.volume = this.volume;
      audio.muted = this.muted;
      audio.onplaying = () => {
        if (seq !== this.loadSeq) return;
        this.isPlaying = true;
        this.buffering = false;
        this.emit();
      };
      audio.onended = () => {
        if (seq !== this.loadSeq) return;
        this.nextTrack();
      };
      audio.onerror = () => {
        if (seq !== this.loadSeq) return;
        this.isPlaying = false;
        this.buffering = false;
        this.nextTrack();
      };
      this.fallbackAudio = audio;
      void audio.play().catch(() => {
        this.buffering = false;
        this.emit();
      });
    } catch {
      if (seq === this.loadSeq) {
        this.buffering = false;
        this.isPlaying = false;
        this.emit();
      }
    }
  }

  private playTuningStatic(): void {
    if (typeof window === 'undefined' || this.muted) return;
    try {
      if (!this.sfxCtx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        if (!AudioCtx) return;
        this.sfxCtx = new AudioCtx();
      }
      if (this.sfxCtx.state === 'suspended') {
        void this.sfxCtx.resume();
      }
      const ctx = this.sfxCtx;
      const len = Math.floor(ctx.sampleRate * 0.14);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1750;
      bp.Q.value = 1.1;
      const gain = ctx.createGain();
      gain.gain.value = Math.max(0.03, this.volume * 0.14);
      src.connect(bp);
      bp.connect(gain);
      gain.connect(ctx.destination);
      src.start();
    } catch {
      // Ignore Web Audio static error
    }
  }

  public unlockAndStart(): void {
    if (!this.unlocked) {
      this.unlocked = true;
      this.syncAudioLevels();
      if (this.stationId !== 'off') {
        this.playCurrentTrack();
      }
      this.emit();
      return;
    }
    if (this.stationId !== 'off' && !this.muted && !this.isPlaying) {
      this.syncAudioLevels();
      if (this.ytReady && this.ytPlayer) {
        this.ytPlayer.playVideo();
      } else if (this.fallbackAudio) {
        void this.fallbackAudio.play().catch(() => {});
      }
    }
  }

  public setStation(id: RadioStationId, playStatic = true): void {
    const wasUnlocked = this.unlocked;
    this.unlocked = true;
    this.stationId = id;
    this.trackIndex = 0;
    this.candidateIndex = 0;

    if (id === 'off') {
      this.isPlaying = false;
      this.buffering = false;
      this.stopFallbackAudio();
      if (this.ytReady && this.ytPlayer) {
        this.ytPlayer.pauseVideo();
      }
      this.syncAudioLevels();
      this.emit();
      return;
    }

    if (playStatic && (wasUnlocked || !this.muted)) {
      this.playTuningStatic();
    }
    this.playCurrentTrack();
  }

  public nextStation(includeOff = false): void {
    const order: RadioStationId[] = includeOff
      ? ['all_musics', 'los_santos', 'horizon_rock', 'phonk_rave', 'polski_rap', 'off']
      : ['all_musics', 'los_santos', 'horizon_rock', 'phonk_rave', 'polski_rap'];
    const curIdx = order.indexOf(this.stationId);
    const nextId = order[(curIdx + 1) % order.length];
    this.setStation(nextId, true);
  }

  public nextTrack(): void {
    this.unlocked = true;
    if (this.stationId === 'off') {
      this.setStation('all_musics', true);
      return;
    }
    const station =
      RADIO_STATIONS.find((s) => s.id === this.stationId) ?? RADIO_STATIONS[0];
    this.trackIndex = (this.trackIndex + 1) % station.tracks.length;
    this.candidateIndex = 0;
    this.playCurrentTrack();
  }

  public setMuted(muted: boolean): void {
    this.unlocked = true;
    this.muted = muted;
    this.syncAudioLevels();
    if (!muted && this.stationId !== 'off' && !this.isPlaying) {
      this.playCurrentTrack();
    }
    this.emit();
  }

  public toggleMute(): void {
    this.setMuted(!this.muted);
  }

  public setVolume(vol: number): void {
    this.unlocked = true;
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.volume > 0.01 && this.muted) {
      this.muted = false;
    }
    this.syncAudioLevels();
    if (!this.muted && this.stationId !== 'off' && !this.isPlaying) {
      this.playCurrentTrack();
    }
    this.emit();
  }

  public dispose(): void {
    this.disposed = true;
    this.stopFallbackAudio();
    if (this.ytPlayer) {
      try {
        this.ytPlayer.destroy();
      } catch {
        // Ignore cleanup error
      }
      this.ytPlayer = null;
    }
    if (this.hostEl && this.hostEl.parentNode) {
      this.hostEl.parentNode.removeChild(this.hostEl);
    }
    this.hostEl = null;
    if (this.sfxCtx) {
      void this.sfxCtx.close();
      this.sfxCtx = null;
    }
    this.listeners.clear();
  }
}
