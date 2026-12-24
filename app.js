/* ============================================================================
 * Sahabat Belajar — Aplikasi Belajar Anak (Preschool - SD)
 * Zero-dependency PWA implementing Phases 1-6 from the blueprint:
 * - 4 Pillars: Mengaji Iqro, Membaca (ID), Berhitung, Bahasa Inggris (EN)
 * - 4 Friendly Mascots: Kiki (Kancil), Riri (Rusa), Bobo (Beruang), Ollie (Burung Hantu)
 * - 6 Reusable Engines: TapListen, AudioQuiz, TracingCanvas, DragDrop, ReadAlong, MemoryMatch
 * - Multi-profile local storage, Screen Time Guard, Wind-Down, Sleep Screen, Quiet Hours & Reminders
 * - Voice-Over profile "Lembut & Ramah" (0.9x) + iqroLockNaturalSpeed
 * ============================================================================ */

(function () {
  'use strict';

  const STORAGE_KEY = 'sahabat_belajar_state_v1';

  const TIERS = [
    { id: 'preschool', label: 'Preschool', age: '3–4 thn', emoji: '🧸' },
    { id: 'tk', label: 'TK', age: '5–6 thn', emoji: '🌼' },
    { id: 'sd_bawah', label: 'SD Bawah', age: 'Kelas 1–3', emoji: '🚀' },
    { id: 'sd_atas', label: 'SD Atas', age: 'Kelas 4–6', emoji: '🏆' }
  ];

  const SUBJECTS = {
    iqro: {
      id: 'iqro',
      name: 'Mengaji Iqro',
      short: 'Iqro',
      mascot: 'kiki',
      mascotName: 'Kiki si Kancil',
      color: '#10B981',
      dark: '#059669',
      bg: '#ECFDF5',
      desc: 'Huruf hijaiyah, harakat & bacaan lembut',
      greeting: 'Assalamu’alaikum! Yuk mengaji Iqro pelan-pelan bersama Kiki.'
    },
    membaca: {
      id: 'membaca',
      name: 'Membaca',
      short: 'Membaca',
      mascot: 'riri',
      mascotName: 'Riri si Rusa',
      color: '#3B82F6',
      dark: '#2563EB',
      bg: '#EFF6FF',
      desc: 'Vokal, suku kata, kata & cerita seru',
      greeting: 'Halo teman! Riri punya cerita dan kata-kata baru untuk dibaca.'
    },
    berhitung: {
      id: 'berhitung',
      name: 'Berhitung',
      short: 'Berhitung',
      mascot: 'bobo',
      mascotName: 'Bobo si Beruang',
      color: '#F59E0B',
      dark: '#D97706',
      bg: '#FFFBEB',
      desc: 'Angka, hitung buah, tambah & perkalian',
      greeting: 'Waktunya mengumpulkan madu dan buah sambil berhitung bareng Bobo!'
    },
    inggris: {
      id: 'inggris',
      name: 'Bahasa Inggris',
      short: 'English',
      mascot: 'ollie',
      mascotName: 'Ollie si Burung Hantu',
      color: '#8B5CF6',
      dark: '#7C3AED',
      bg: '#F5F3FF',
      desc: 'Warna, hewan, kosakata & spelling',
      greeting: 'Hello friend! Let’s learn fun English words with Ollie.'
    }
  };

  const VOICE_PRESETS = [
    { id: 'pelan', label: 'Pelan (0.75×)', rate: 0.75, pitch: 1.0, hint: 'Cocok untuk Preschool 3–4 thn' },
    { id: 'lembut-ramah', label: 'Lembut & Ramah (0.9×)', rate: 0.9, pitch: 1.0, hint: 'Default, tenang & natural' },
    { id: 'normal', label: 'Normal (1.0×)', rate: 1.0, pitch: 1.0, hint: 'Cocok untuk anak SD' },
    { id: 'agak-cepat', label: 'Agak Cepat (1.1×)', rate: 1.1, pitch: 1.0, hint: 'Opsional ulang latihan SD atas' }
  ];

  const STICKERS = [
    { id: 'star-gold', name: 'Bintang Emas', emoji: '⭐', kind: 'sticker' },
    { id: 'crescent', name: 'Bulan Sabit', emoji: '🌙', kind: 'sticker' },
    { id: 'flower', name: 'Bunga Ceria', emoji: '🌻', kind: 'sticker' },
    { id: 'strawberry', name: 'Stroberi Manis', emoji: '🍓', kind: 'sticker' },
    { id: 'rocket', name: 'Roket Mini', emoji: '🚀', kind: 'sticker' },
    { id: 'trophy', name: 'Piala Hebat', emoji: '🏆', kind: 'sticker' },
    { id: 'flower', name: 'Bunga Taman', emoji: '🌻', kind: 'sticker' },
    { id: 'honey', name: 'Madu Bobo', emoji: '🍯', kind: 'sticker' },
    { id: 'book', name: 'Buku Ajaib', emoji: '📚', kind: 'sticker' },
    { id: 'butterfly', name: 'Kupu-Kupu', emoji: '🦋', kind: 'sticker' },
    { id: 'acc-crown', name: 'Mahkota Kecil', emoji: '👑', kind: 'accessory' },
    { id: 'acc-hat', name: 'Topi Pesta', emoji: '🎩', kind: 'accessory' },
    { id: 'acc-glasses', name: 'Kacamata Keren', emoji: '🕶️', kind: 'accessory' },
    { id: 'acc-bow', name: 'Pita Manis', emoji: '🎀', kind: 'accessory' }
  ];

  const ENGINE_LABELS = {
    'tap-listen': 'Ketuk & Dengar',
    'audio-quiz': 'Dengar & Pilih',
    'tracing': 'Menulis di Layar',
    'drag-drop': 'Rangkai Kata/Angka',
    'read-along': 'Cerita Bersama',
    'memory-match': 'Cocokkan Kartu'
  };

  /* ======================== MASCOT SVG ILLUSTRATIONS ======================== */
  let mascotUidCounter = 0;

  function renderAccessorySVG(accessoryId) {
    if (!accessoryId) return '';
    if (accessoryId === 'acc-crown') {
      return '<g transform="translate(50 6)"><path d="M12 24 L17 7 L29 17 L40 3 L51 17 L63 7 L68 24 Z" fill="#FACC15" stroke="#B45309" stroke-width="3" stroke-linejoin="round"/><path d="M16 20 L64 20" stroke="#FEF08A" stroke-width="2.5" stroke-linecap="round"/><circle cx="40" cy="17" r="3.4" fill="#EF4444"/><circle cx="24" cy="19" r="2.2" fill="#38BDF8"/><circle cx="56" cy="19" r="2.2" fill="#10B981"/></g>';
    }
    if (accessoryId === 'acc-hat') {
      return '<g transform="translate(52 -1)"><rect x="12" y="19" width="52" height="9" rx="4.5" fill="#1E293B"/><rect x="22" y="1" width="32" height="22" rx="7" fill="#334155"/><rect x="26" y="4" width="6" height="12" rx="3" fill="#475569" opacity="0.7"/><rect x="22" y="14" width="32" height="5" fill="#F59E0B"/><circle cx="38" cy="16.5" r="2.2" fill="#FEF08A"/></g>';
    }
    if (accessoryId === 'acc-glasses') {
      return '<g transform="translate(46 73)"><rect x="3" y="2" width="34" height="21" rx="9" fill="#0F172A" opacity="0.9"/><rect x="51" y="2" width="34" height="21" rx="9" fill="#0F172A" opacity="0.9"/><line x1="37" y1="11" x2="51" y2="11" stroke="#0F172A" stroke-width="4.5"/><path d="M9 8 L17 15" stroke="#BAE6FD" stroke-width="2.6" stroke-linecap="round"/><path d="M17 6 L21 10" stroke="#E0F2FE" stroke-width="2" stroke-linecap="round"/><path d="M57 8 L65 15" stroke="#BAE6FD" stroke-width="2.6" stroke-linecap="round"/><path d="M65 6 L69 10" stroke="#E0F2FE" stroke-width="2" stroke-linecap="round"/></g>';
    }
    if (accessoryId === 'acc-bow') {
      return '<g transform="translate(56 18)"><path d="M28 15 C14 1 2 6 5 18 C8 29 20 26 28 17 Z" fill="#EC4899" stroke="#BE185D" stroke-width="2"/><path d="M28 15 C42 1 54 6 51 18 C48 29 36 26 28 17 Z" fill="#F472B6" stroke="#BE185D" stroke-width="2"/><circle cx="28" cy="16" r="5.5" fill="#FDE047" stroke="#D97706" stroke-width="2"/></g>';
    }
    return '';
  }

  function mascotSVG(id, opts = {}) {
    const sleepy = Boolean(opts.sleepy);
    const acc = opts.accessory || '';
    const uid = `m${++mascotUidCounter}`;
    const eyes = sleepy
      ? '<path d="M62 88 Q72 96 82 88" fill="none" stroke="#1E293B" stroke-width="4.5" stroke-linecap="round"/><path d="M98 88 Q108 96 118 88" fill="none" stroke="#1E293B" stroke-width="4.5" stroke-linecap="round"/>'
      : '<circle cx="72" cy="86" r="8.2" fill="#1E293B"/><circle cx="108" cy="86" r="8.2" fill="#1E293B"/><circle cx="75" cy="82.8" r="3" fill="#FFFFFF"/><circle cx="111" cy="82.8" r="3" fill="#FFFFFF"/><circle cx="69.5" cy="89" r="1.4" fill="#FFFFFF" opacity="0.85"/><circle cx="105.5" cy="89" r="1.4" fill="#FFFFFF" opacity="0.85"/>';
    const smile = sleepy
      ? '<ellipse cx="90" cy="117" rx="6" ry="4.5" fill="#2D3748" opacity="0.6"/>'
      : '<path d="M79 112 Q90 123 101 112" fill="none" stroke="#2D3748" stroke-width="4" stroke-linecap="round"/>';
    const sparkles = sleepy
      ? '<g class="mascot-zzz"><text x="128" y="38" font-family="Fredoka,sans-serif" font-size="22" font-weight="700" fill="#93C5FD">Zzz</text></g>'
      : '<path d="M26 42l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#FACC15" opacity="0.85"/><circle cx="152" cy="48" r="4" fill="#FFFFFF" opacity="0.9"/><circle cx="34" cy="138" r="3.5" fill="#FFFFFF" opacity="0.85"/><path d="M150 130l1.6 4.4 4.4 1.6-4.4 1.6-1.6 4.4-1.6-4.4-4.4-1.6 4.4-1.6z" fill="#FDE047" opacity="0.8"/>';
    const groundShadow = '<ellipse cx="90" cy="156" rx="44" ry="8" fill="#0F172A" opacity="0.09"/>';

    let defs = '';
    let body = '';
    if (id === 'kiki') {
      defs = `<defs>
        <radialGradient id="${uid}-bg" cx="50%" cy="35%" r="65%"><stop offset="0%" stop-color="#ECFDF5"/><stop offset="100%" stop-color="#A7F3D0"/></radialGradient>
        <linearGradient id="${uid}-fur" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FBBF24"/><stop offset="100%" stop-color="#EA580C"/></linearGradient>
      </defs>`;
      body = `
        <circle cx="90" cy="94" r="76" fill="url(#${uid}-bg)" stroke="#FFFFFF" stroke-width="4"/>
        ${groundShadow}
        <ellipse cx="56" cy="46" rx="13.5" ry="27" transform="rotate(-18 56 46)" fill="#EA580C"/>
        <ellipse cx="124" cy="46" rx="13.5" ry="27" transform="rotate(18 124 46)" fill="#EA580C"/>
        <ellipse cx="57" cy="48" rx="6.8" ry="16" transform="rotate(-18 57 48)" fill="#FEF08A"/>
        <ellipse cx="123" cy="48" rx="6.8" ry="16" transform="rotate(18 123 48)" fill="#FEF08A"/>
        <circle cx="90" cy="96" r="47" fill="url(#${uid}-fur)"/>
        <ellipse cx="90" cy="64" rx="22" ry="9" fill="#FEF3C7" opacity="0.28"/>
        <ellipse cx="90" cy="111" rx="29" ry="22" fill="#FEF3C7"/>
        ${eyes}
        <ellipse cx="56" cy="102" rx="8.5" ry="5.5" fill="#FB923C" opacity="0.65"/>
        <ellipse cx="124" cy="102" rx="8.5" ry="5.5" fill="#FB923C" opacity="0.65"/>
        <ellipse cx="90" cy="101" rx="7.5" ry="5.2" fill="#1E293B"/>
        <circle cx="88" cy="99.5" r="1.6" fill="#FFFFFF" opacity="0.7"/>
        ${smile}`;
    } else if (id === 'riri') {
      defs = `<defs>
        <radialGradient id="${uid}-bg" cx="50%" cy="35%" r="65%"><stop offset="0%" stop-color="#EFF6FF"/><stop offset="100%" stop-color="#BFDBFE"/></radialGradient>
        <linearGradient id="${uid}-fur" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#F6AD55"/><stop offset="100%" stop-color="#C05621"/></linearGradient>
      </defs>`;
      body = `
        <circle cx="90" cy="94" r="76" fill="url(#${uid}-bg)" stroke="#FFFFFF" stroke-width="4"/>
        ${groundShadow}
        <path d="M62 56 L50 26 M50 38 L39 32 M50 38 L59 30" stroke="#7C2D12" stroke-width="6.5" stroke-linecap="round"/>
        <path d="M118 56 L130 26 M130 38 L141 32 M130 38 L121 30" stroke="#7C2D12" stroke-width="6.5" stroke-linecap="round"/>
        <ellipse cx="47" cy="70" rx="17" ry="10.5" transform="rotate(-24 47 70)" fill="#C2410C"/>
        <ellipse cx="133" cy="70" rx="17" ry="10.5" transform="rotate(24 133 70)" fill="#C2410C"/>
        <ellipse cx="48" cy="70" rx="9" ry="5" transform="rotate(-24 48 70)" fill="#FDE68A" opacity="0.75"/>
        <ellipse cx="132" cy="70" rx="9" ry="5" transform="rotate(24 132 70)" fill="#FDE68A" opacity="0.75"/>
        <circle cx="90" cy="96" r="47" fill="url(#${uid}-fur)"/>
        <ellipse cx="90" cy="111" rx="28" ry="22" fill="#FFF7ED"/>
        <circle cx="72" cy="67" r="4.5" fill="#FFF7ED" opacity="0.9"/>
        <circle cx="108" cy="67" r="4.5" fill="#FFF7ED" opacity="0.9"/>
        <circle cx="90" cy="61" r="3" fill="#FFF7ED" opacity="0.75"/>
        ${eyes}
        <ellipse cx="56" cy="103" rx="8.5" ry="5.5" fill="#FB7185" opacity="0.52"/>
        <ellipse cx="124" cy="103" rx="8.5" ry="5.5" fill="#FB7185" opacity="0.52"/>
        <ellipse cx="90" cy="101" rx="8.2" ry="5.5" fill="#7C2D12"/>
        <circle cx="88" cy="99.5" r="1.6" fill="#FFFFFF" opacity="0.7"/>
        ${smile}`;
    } else if (id === 'bobo') {
      defs = `<defs>
        <radialGradient id="${uid}-bg" cx="50%" cy="35%" r="65%"><stop offset="0%" stop-color="#FFFBEB"/><stop offset="100%" stop-color="#FDE68A"/></radialGradient>
        <linearGradient id="${uid}-fur" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#8D6E63"/><stop offset="100%" stop-color="#4E342E"/></linearGradient>
      </defs>`;
      body = `
        <circle cx="90" cy="94" r="76" fill="url(#${uid}-bg)" stroke="#FFFFFF" stroke-width="4"/>
        ${groundShadow}
        <circle cx="55" cy="54" r="19" fill="#4E342E"/>
        <circle cx="125" cy="54" r="19" fill="#4E342E"/>
        <circle cx="55" cy="54" r="9.5" fill="#FDE68A"/>
        <circle cx="125" cy="54" r="9.5" fill="#FDE68A"/>
        <circle cx="90" cy="98" r="49" fill="url(#${uid}-fur)"/>
        <path d="M68 140 Q90 156 112 140" fill="none" stroke="#FBBF24" stroke-width="10" stroke-linecap="round"/>
        <ellipse cx="90" cy="111" rx="29" ry="22" fill="#FEF3C7"/>
        ${eyes}
        <ellipse cx="55" cy="103" rx="8.5" ry="5.5" fill="#FDBA74" opacity="0.62"/>
        <ellipse cx="125" cy="103" rx="8.5" ry="5.5" fill="#FDBA74" opacity="0.62"/>
        <ellipse cx="90" cy="101" rx="8.8" ry="6" fill="#1E293B"/>
        <circle cx="87.5" cy="99" r="1.8" fill="#FFFFFF" opacity="0.72"/>
        ${smile}`;
    } else {
      defs = `<defs>
        <radialGradient id="${uid}-bg" cx="50%" cy="35%" r="65%"><stop offset="0%" stop-color="#F5F3FF"/><stop offset="100%" stop-color="#DDD6FE"/></radialGradient>
        <linearGradient id="${uid}-fur" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#A78BFA"/><stop offset="100%" stop-color="#6D28D9"/></linearGradient>
      </defs>`;
      body = `
        <circle cx="90" cy="94" r="76" fill="url(#${uid}-bg)" stroke="#FFFFFF" stroke-width="4"/>
        ${groundShadow}
        <path d="M52 62 L62 32 L78 55 Z" fill="#5B21B6"/>
        <path d="M128 62 L118 32 L102 55 Z" fill="#5B21B6"/>
        <ellipse cx="90" cy="100" rx="47" ry="49" fill="url(#${uid}-fur)"/>
        <ellipse cx="90" cy="120" rx="31" ry="26" fill="#F5F3FF"/>
        <path d="M78 128 q4 4 8 0 m8 0 q4 4 8 0" fill="none" stroke="#C4B5FD" stroke-width="3" stroke-linecap="round"/>
        <circle cx="72" cy="86" r="19" fill="#FFFFFF" stroke="#EDE9FE" stroke-width="2"/>
        <circle cx="108" cy="86" r="19" fill="#FFFFFF" stroke="#EDE9FE" stroke-width="2"/>
        ${eyes}
        <ellipse cx="52" cy="106" rx="7" ry="4.5" fill="#F472B6" opacity="0.5"/>
        <ellipse cx="128" cy="106" rx="7" ry="4.5" fill="#F472B6" opacity="0.5"/>
        <path d="M81 99 L99 99 L90 113 Z" fill="#FBBF24" stroke="#D97706" stroke-width="2.2" stroke-linejoin="round"/>
        ${sleepy ? '<path d="M82 119 Q90 125 98 119" fill="none" stroke="#6D28D9" stroke-width="3" stroke-linecap="round"/>' : ''}`;
    }

    return `<svg viewBox="0 0 180 180" role="img" aria-label="${id}">${defs}${body}${renderAccessorySVG(acc)}${sparkles}</svg>`;
  }

  /* ======================== CURRICULUM DATASET ======================== */
  const LESSONS = (window.SAHABAT_CURRICULUM && window.SAHABAT_CURRICULUM.LESSONS) || [];


  /* ======================== DEFAULT STATE & STORAGE ======================== */
  function todayStr() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function defaultProfile(id, name, avatar, tier) {
    return {
      id,
      name,
      avatar,
      tier,
      starsByLesson: {},
      starsToday: 0,
      lastStarDate: todayStr(),
      unlockedStickers: ['star-gold', 'flower'],
      pinnedStickers: ['star-gold', 'flower'],
      equippedAccessory: '',
      streakDays: 1,
      dailyHistory: {
        [todayStr()]: { seconds: 0, sessions: 0, stars: 0 }
      },
      voiceOver: {
        enabled: true,
        voiceProfileName: 'Lembut & Ramah',
        speedPreset: 'lembut-ramah',
        rate: 0.9,
        pitch: 1.0,
        volume: 0.9,
        iqroLockNaturalSpeed: true,
        useLocalIqroAudio: false
      },
      musicEnabled: true,
      musicVolume: 0.25,
      sfxEnabled: true,
      screenTime: {
        dailyLimitMinutes: tier === 'preschool' || tier === 'tk' ? 30 : 45,
        eyeBreakIntervalMinutes: 15,
        usedSecondsToday: 0,
        lastResetDate: todayStr(),
        bonusMinutesToday: 0,
        lastEyeBreakSecond: 0
      },
      quietHours: { enabled: true, start: '20:30', end: '06:30' },
      reminders: [
        { id: 'rem-iqro', enabled: true, time: '16:00', days: [1, 2, 3, 4, 5, 6, 7], subject: 'iqro', message: 'Halo! Kiki sudah siap mengaji Iqro bareng kamu!' },
        { id: 'rem-umum', enabled: true, time: '19:00', days: [1, 2, 3, 4, 5], subject: 'berhitung', message: 'Waktunya main sambil berhitung bareng Bobo, yuk!' }
      ]
    };
  }

  function ensureProfileExtras(profile) {
    if (!profile) return;
    if (!profile.dailyHistory || typeof profile.dailyHistory !== 'object') {
      profile.dailyHistory = {};
    }
    const today = todayStr();
    if (!profile.dailyHistory[today]) {
      profile.dailyHistory[today] = {
        seconds: (profile.screenTime && profile.screenTime.usedSecondsToday) || 0,
        sessions: 0,
        stars: profile.starsToday || 0
      };
    }
    if (Array.isArray(profile.unlockedStickers)) {
      profile.unlockedStickers = Array.from(new Set(profile.unlockedStickers.map((id) => (id === 'rainbow' ? 'flower' : id))));
    }
    if (!Array.isArray(profile.pinnedStickers)) {
      profile.pinnedStickers = (profile.unlockedStickers || []).slice(0, 4);
    } else {
      profile.pinnedStickers = Array.from(new Set(profile.pinnedStickers.map((id) => (id === 'rainbow' ? 'flower' : id))));
    }
    if (typeof profile.musicVolume !== 'number') {
      profile.musicVolume = 0.25;
    }
    if (!Array.isArray(profile.reminders)) {
      profile.reminders = [];
    }
  }

  function getLast7DaysHistory(profile) {
    ensureProfileExtras(profile);
    const dayNames = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
    const result = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      const key = `${y}-${m}-${day}`;
      const entry = profile.dailyHistory[key] || { seconds: 0, sessions: 0, stars: 0 };
      result.push({
        key,
        label: i === 0 ? 'Hari' : dayNames[d.getDay()],
        minutes: Math.round((entry.seconds || 0) / 60),
        sessions: entry.sessions || 0,
        stars: entry.stars || 0,
        isToday: i === 0
      });
    }
    return result;
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.profiles) && parsed.profiles.length > 0) {
          parsed.profiles.forEach(ensureProfileExtras);
          return parsed;
        }
      }
    } catch (e) { /* ignore storage errors */ }
    return {
      profiles: [
        defaultProfile('child-1', 'Aisyah', 'kiki', 'tk'),
        defaultProfile('child-2', 'Rafi', 'bobo', 'preschool')
      ],
      activeProfileId: null
    };
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
    } catch (e) { /* ignore quota errors */ }
  }

  const appState = loadState();
  let ui = {
    screen: 'profile-select', // profile-select | home | path | player | playroom | sleep | parent
    selectedSubject: null,
    selectedTier: null,
    activeLesson: null,
    itemIndex: 0,
    mistakes: 0,
    sessionCompleted: false,
    lastRewardSticker: null,
    lastEarnedStars: 3,
    forceSleepReason: false,
    showEyeBreakBanner: false,
    activeReminderBanner: null,
    dismissedWindDown: false,
    parentUnlocked: false,
    lastReminderMinute: '',
    // Engine transient state
    quizLocked: false,
    quizWrongIds: [],
    quizShowHint: false,
    quizCorrectId: null,
    dragPlaced: [],
    memoryCards: [],
    memoryFlipped: [],
    memoryMatched: [],
    memoryLocked: false,
    storyWordIdx: -1,
    traceColor: '#10B981',
    traceHasInk: false,
    traceDistance: 0,
    tracePraised: false,
    lastActivityAt: Date.now(),
    idleWarned: false
  };

  function getActiveProfile() {
    return appState.profiles.find((p) => p.id === appState.activeProfileId) || null;
  }

  function ensureDailyReset(profile) {
    if (!profile) return;
    const today = todayStr();
    if (profile.screenTime.lastResetDate !== today) {
      profile.screenTime.usedSecondsToday = 0;
      profile.screenTime.bonusMinutesToday = 0;
      profile.screenTime.lastEyeBreakSecond = 0;
      profile.screenTime.lastResetDate = today;
      ui.dismissedWindDown = false;
      ui.forceSleepReason = false;
      saveState();
    }
    if (profile.lastStarDate !== today) {
      profile.starsToday = 0;
      profile.lastStarDate = today;
      saveState();
    }
  }

  function totalStarsFor(profile, subjectId = null) {
    let sum = 0;
    for (const [lessonId, stars] of Object.entries(profile.starsByLesson || {})) {
      if (subjectId) {
        const l = LESSONS.find((x) => x.id === lessonId);
        if (!l || l.subject !== subjectId) continue;
      }
      sum += stars;
    }
    return sum;
  }

  function remainingSeconds(profile) {
    const limitSec = (profile.screenTime.dailyLimitMinutes + profile.screenTime.bonusMinutesToday) * 60;
    return Math.max(0, limitSec - profile.screenTime.usedSecondsToday);
  }

  function formatMMSS(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}:${String(r).padStart(2, '0')}`;
  }

  /* ======================== AUDIO, TTS & CONFETTI ======================== */
  let audioCtx = null;
  function getAudioCtx() {
    if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    return audioCtx;
  }

  function playTone(freq, duration = 0.14, type = 'sine', vol = 0.12, delay = 0) {
    const p = getActiveProfile();
    if (p && !p.sfxEnabled) return;
    const ctx = getAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(vol, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  const SFX = {
    tap: () => playTone(520, 0.08, 'triangle', 0.08),
    correct: () => {
      playTone(523.25, 0.12, 'sine', 0.14, 0);
      playTone(659.25, 0.12, 'sine', 0.14, 0.09);
      playTone(783.99, 0.22, 'sine', 0.16, 0.18);
    },
    retry: () => {
      // Gentle warm wooden boop (no harsh buzzer!)
      playTone(300, 0.14, 'triangle', 0.1, 0);
      playTone(260, 0.16, 'triangle', 0.09, 0.1);
    },
    celebrate: () => {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => playTone(f, 0.22, 'sine', 0.14, i * 0.1));
    },
    sleep: () => {
      playTone(392, 0.45, 'sine', 0.08, 0);
      playTone(329.63, 0.55, 'sine', 0.07, 0.35);
    }
  };

  /* Gentle zero-dependency Music Box / Kalimba BGM (C major pentatonic) */
  const BGM = {
    timer: null,
    step: 0,
    ducked: false,
    masterGain: null,
    // Soft cheerful lullaby-style notes (Hz); 0 = rest
    melody: [
      523.25, 0, 659.25, 0, 783.99, 0, 659.25, 0,
      587.33, 0, 659.25, 523.25, 440.00, 0, 0, 0,
      392.00, 0, 440.00, 0, 523.25, 0, 659.25, 0,
      783.99, 0, 659.25, 0, 587.33, 0, 0, 0,
      523.25, 0, 587.33, 659.25, 783.99, 0, 880.00, 0,
      783.99, 0, 659.25, 0, 523.25, 0, 0, 0,
      440.00, 0, 523.25, 0, 659.25, 587.33, 523.25, 0,
      392.00, 0, 0, 0, 523.25, 0, 0, 0
    ],
    bass: [
      261.63, 0, 0, 0, 0, 0, 0, 0,
      293.66, 0, 0, 0, 220.00, 0, 0, 0,
      196.00, 0, 0, 0, 261.63, 0, 0, 0,
      196.00, 0, 0, 0, 293.66, 0, 0, 0
    ],
    targetGain() {
      const p = getActiveProfile();
      const base = (p && typeof p.musicVolume === 'number') ? p.musicVolume : 0.25;
      const vol = Math.max(0.02, Math.min(0.6, base)) * 0.22;
      return this.ducked ? vol * 0.22 : vol;
    },
    ensureGain(ctx) {
      if (!this.masterGain) {
        this.masterGain = ctx.createGain();
        this.masterGain.gain.setValueAtTime(this.targetGain(), ctx.currentTime);
        this.masterGain.connect(ctx.destination);
      }
      return this.masterGain;
    },
    syncVolume() {
      if (!audioCtx || !this.masterGain) return;
      try {
        this.masterGain.gain.setTargetAtTime(this.targetGain(), audioCtx.currentTime, 0.12);
      } catch (e) { /* ignore */ }
    },
    setDucked(isDucked) {
      this.ducked = Boolean(isDucked);
      this.syncVolume();
    },
    playNote(ctx, freq, dur, wave, amp) {
      if (!freq) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(amp, now + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(g);
      g.connect(this.ensureGain(ctx));
      osc.start(now);
      osc.stop(now + dur + 0.04);
    },
    shouldPlay() {
      const p = getActiveProfile();
      if (!p || !p.musicEnabled) return false;
      if (document.hidden) return false;
      if (ui.screen === 'sleep') return false;
      return true;
    },
    sync() {
      if (this.shouldPlay()) {
        this.start();
      } else {
        this.stop();
      }
    },
    start() {
      if (this.timer) {
        this.syncVolume();
        return;
      }
      const ctx = getAudioCtx();
      if (!ctx || ctx.state === 'suspended') return;
      this.syncVolume();
      this.timer = setInterval(() => {
        if (!this.shouldPlay()) {
          this.stop();
          return;
        }
        const mFreq = this.melody[this.step % this.melody.length];
        const bFreq = this.bass[this.step % this.bass.length];
        if (mFreq) this.playNote(ctx, mFreq, 0.52, 'sine', 0.55);
        if (bFreq) this.playNote(ctx, bFreq, 1.15, 'triangle', 0.28);
        this.step = (this.step + 1) % this.melody.length;
      }, 310);
    },
    stop() {
      if (this.timer) {
        clearInterval(this.timer);
        this.timer = null;
      }
    }
  };
  // Unlock Web Audio BGM automatically on first user gesture
  ['pointerdown', 'keydown'].forEach((ev) => {
    document.addEventListener(ev, () => {
      if (BGM.shouldPlay()) {
        getAudioCtx();
        BGM.start();
      }
    }, { passive: true });
  });
  document.addEventListener('visibilitychange', () => { BGM.sync(); });

  let cachedVoices = [];
  function refreshVoices() {
    if (!('speechSynthesis' in window)) return [];
    cachedVoices = window.speechSynthesis.getVoices() || [];
    return cachedVoices;
  }
  if ('speechSynthesis' in window) {
    refreshVoices();
    if (typeof window.speechSynthesis.addEventListener === 'function') {
      window.speechSynthesis.addEventListener('voiceschanged', refreshVoices);
    } else {
      window.speechSynthesis.onvoiceschanged = refreshVoices;
    }
  }

  function isIndonesianVoice(v) {
    const vl = (v.lang || '').toLowerCase().replace('_', '-');
    const vn = (v.name || '').toLowerCase();
    return vl === 'id-id' || vl === 'in-id' || vl.startsWith('id-') || vl.startsWith('in-') || vl === 'id' || vn.includes('indonesia');
  }

  function getVoicesForLang(lang = 'id-ID') {
    const voices = refreshVoices();
    const isId = (lang || '').toLowerCase().startsWith('id') || (lang || '').toLowerCase().startsWith('in');
    if (isId) return voices.filter(isIndonesianVoice);
    const prefix = (lang || 'en').toLowerCase().slice(0, 2);
    return voices.filter((v) => (v.lang || '').toLowerCase().replace('_', '-').startsWith(prefix));
  }

  function scoreVoice(v, isId) {
    const name = (v.name || '').toLowerCase();
    const lang = (v.lang || '').toLowerCase().replace('_', '-');
    let score = 0;
    if (isId && (lang === 'id-id' || lang === 'in-id')) score += 20;
    if (name.includes('natural') || name.includes('neural') || name.includes('enhanced') || name.includes('premium')) score += 40;
    if (name.includes('google bahasa indonesia')) score += 35;
    if (name.includes('gadis')) score += 34; // Microsoft Gadis (friendly female ID)
    if (name.includes('damayanti')) score += 30; // Apple iOS/macOS ID
    if (name.includes('ardi')) score += 22;
    if (name.includes('google')) score += 15;
    if (name.includes('female') || name.includes('perempuan')) score += 8;
    if (!v.localService) score += 5; // cloud neural voices tend to sound smoother
    return score;
  }

  function pickVoice(lang, preferredURI = '') {
    if (!('speechSynthesis' in window)) return null;
    const isId = (lang || '').toLowerCase().startsWith('id') || (lang || '').toLowerCase().startsWith('in');
    const matches = getVoicesForLang(lang);
    if (preferredURI) {
      const chosen = matches.find((v) => v.voiceURI === preferredURI);
      if (chosen) return chosen;
    }
    if (matches.length === 0) {
      // Do NOT force voices[0] (often an English voice reading Indonesian awkwardly)
      return null;
    }
    return matches.slice().sort((a, b) => scoreVoice(b, isId) - scoreVoice(a, isId))[0];
  }

  let activeAudioEl = null;
  function stopAllAudio() {
    if (activeAudioEl) {
      try { activeAudioEl.pause(); activeAudioEl.currentTime = 0; } catch (e) { /* ignore */ }
      activeAudioEl = null;
    }
    if ('speechSynthesis' in window) {
      try { window.speechSynthesis.cancel(); } catch (e) { /* ignore */ }
    }
    BGM.setDucked(false);
  }

  function playLocalMp3(src, rate, volume, onEnd, onFail) {
    stopAllAudio();
    const a = new Audio(src);
    a.playbackRate = rate;
    a.volume = volume;
    activeAudioEl = a;
    BGM.setDucked(true);
    a.addEventListener('ended', () => {
      if (activeAudioEl === a) activeAudioEl = null;
      BGM.setDucked(false);
      if (onEnd) onEnd();
    }, { once: true });
    a.play().catch(() => {
      activeAudioEl = null;
      BGM.setDucked(false);
      if (onFail) onFail();
    });
  }

  function speakText(text, lang = 'id-ID', opts = {}) {
    const p = getActiveProfile();
    const vo = p ? p.voiceOver : { enabled: true, rate: 0.9, pitch: 1.0, volume: 0.9, iqroLockNaturalSpeed: true };
    if (!vo.enabled && !opts.force) return;

    // 1) Optional local human-recorded Iqro mp3 locked at 1.0x natural speed
    if (opts.audioFile && vo.useLocalIqroAudio) {
      playLocalMp3(
        opts.audioFile,
        vo.iqroLockNaturalSpeed ? 1.0 : (vo.rate ?? 0.9),
        vo.volume ?? 0.9,
        opts.onEnd,
        () => runTTS(text, lang, vo, opts.onBoundary, opts.onEnd)
      );
      return;
    }

    // 2) Pre-generated Neural TTS MP3 (id-ID-GadisNeural / en-US-AnaNeural) if available
    const voMap = window.SAHABAT_VO_MANIFEST || {};
    const mappedSrc = voMap[`${lang}|${text}`] || voMap[text];
    if (mappedSrc) {
      playLocalMp3(
        mappedSrc,
        vo.rate ?? 0.9,
        vo.volume ?? 0.9,
        opts.onEnd,
        () => runTTS(text, lang, vo, opts.onBoundary, opts.onEnd)
      );
      return;
    }

    // 3) Browser Web Speech API fallback (neutral pitch 1.0 for more natural tone)
    runTTS(text, lang, vo, opts.onBoundary, opts.onEnd);
  }

  function runTTS(text, lang, vo, onBoundary, onEnd) {
    if (!('speechSynthesis' in window) || !text) {
      if (onEnd) onEnd();
      return;
    }
    try {
      stopAllAudio();
      const utter = new SpeechSynthesisUtterance(text);
      const isId = (lang || '').toLowerCase().startsWith('id') || (lang || '').toLowerCase().startsWith('in');
      utter.lang = isId ? 'id-ID' : lang;
      utter.rate = vo.rate ?? 0.9;
      utter.pitch = 1.0; // Neutral pitch prevents robotic/chipmunk tone across OS TTS engines
      utter.volume = vo.volume ?? 0.9;
      const v = pickVoice(lang, isId ? (vo.preferredVoiceURI || '') : '');
      if (v) {
        utter.voice = v;
        utter.lang = v.lang || utter.lang;
      }
      if (onBoundary) utter.onboundary = onBoundary;
      BGM.setDucked(true);
      utter.onend = () => { BGM.setDucked(false); if (onEnd) onEnd(); };
      utter.onerror = () => { BGM.setDucked(false); };
      window.speechSynthesis.speak(utter);
    } catch (e) {
      BGM.setDucked(false);
      if (onEnd) onEnd();
    }
  }

  function launchConfetti() {
    const canvas = document.getElementById('confetti-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const colors = ['#10B981', '#3B82F6', '#F59E0B', '#8B5CF6', '#FACC15', '#FB7185'];
    const particles = Array.from({ length: 90 }, () => ({
      x: canvas.width / 2 + (Math.random() - 0.5) * 200,
      y: canvas.height * 0.4,
      vx: (Math.random() - 0.5) * 14,
      vy: Math.random() * -12 - 4,
      size: 6 + Math.random() * 8,
      color: colors[Math.floor(Math.random() * colors.length)],
      rot: Math.random() * 360,
      vr: (Math.random() - 0.5) * 12
    }));
    let frame = 0;
    function tick() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((pt) => {
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.vy += 0.35;
        pt.rot += pt.vr;
        ctx.save();
        ctx.translate(pt.x, pt.y);
        ctx.rotate((pt.rot * Math.PI) / 180);
        ctx.fillStyle = pt.color;
        ctx.fillRect(-pt.size / 2, -pt.size / 2, pt.size, pt.size * 0.65);
        ctx.restore();
      });
      frame++;
      if (frame < 110) requestAnimationFrame(tick);
      else ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    tick();
  }

  function showToast(msg) {
    const root = document.getElementById('toast-root');
    if (!root) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    root.innerHTML = '';
    root.appendChild(el);
    setTimeout(() => { if (el.parentNode) el.remove(); }, 2800);
  }

  /* ======================== SCREEN TIME & REMINDERS ======================== */
  function isInQuietHours(profile) {
    if (!profile.quietHours?.enabled) return false;
    const now = new Date();
    const cur = now.getHours() * 60 + now.getMinutes();
    const [sh, sm] = profile.quietHours.start.split(':').map(Number);
    const [eh, em] = profile.quietHours.end.split(':').map(Number);
    const start = sh * 60 + sm;
    const end = eh * 60 + em;
    if (start > end) return cur >= start || cur < end;
    return cur >= start && cur < end;
  }

  function checkReminders(profile) {
    if (!profile || isInQuietHours(profile)) return;
    const now = new Date();
    const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const minuteKey = `${todayStr()}-${hhmm}`;
    if (ui.lastReminderMinute === minuteKey) return;
    const day = now.getDay() === 0 ? 7 : now.getDay();
    const hit = (profile.reminders || []).find((r) => r.enabled && r.time === hhmm && (r.days || []).includes(day));
    if (hit) {
      ui.lastReminderMinute = minuteKey;
      triggerNotification('Sahabat Belajar 🌟', hit.message, hit.subject);
    }
  }

  function triggerNotification(title, body, subjectId) {
    if ('Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification(title, { body, icon: './icon.svg' });
      } catch (e) { /* fallback below */ }
    }
    ui.activeReminderBanner = { title, body, subjectId };
    render();
  }

  const markActive = () => {
    ui.lastActivityAt = Date.now();
    ui.idleWarned = false;
  };
  ['pointerdown', 'keydown', 'touchstart'].forEach((ev) => {
    document.addEventListener(ev, markActive, { passive: true });
  });

  setInterval(() => {
    const p = getActiveProfile();
    if (!p) return;
    ensureDailyReset(p);
    ensureProfileExtras(p);
    checkReminders(p);

    if (document.hidden) return;
    if (ui.screen === 'sleep' || ui.screen === 'parent' || ui.screen === 'profile-select') return;

    // Gentle idle detection: pause screen time counting after 3 minutes of inactivity
    const idleMs = Date.now() - ui.lastActivityAt;
    if (idleMs > 180000) {
      if (!ui.idleWarned && ui.screen === 'player') {
        ui.idleWarned = true;
        showToast('😴 Aplikasi dijeda sebentar karena tidak ada sentuhan.');
        speakText('Ayo kita lanjut bermain dan belajar lagi ya!');
      }
      return;
    }

    p.screenTime.usedSecondsToday += 1;
    const today = todayStr();
    p.dailyHistory[today].seconds = Math.max(p.dailyHistory[today].seconds || 0, p.screenTime.usedSecondsToday);
    if (p.screenTime.usedSecondsToday % 5 === 0) saveState();

    // Eye break check (20-20-20)
    const intervalSec = (p.screenTime.eyeBreakIntervalMinutes || 0) * 60;
    if (intervalSec > 0 && p.screenTime.usedSecondsToday - (p.screenTime.lastEyeBreakSecond || 0) >= intervalSec) {
      p.screenTime.lastEyeBreakSecond = p.screenTime.usedSecondsToday;
      ui.showEyeBreakBanner = true;
      speakText('Yuk istirahatkan mata sebentar! Lihat ke jauh selama 20 detik ya.');
      render();
    }

    const rem = remainingSeconds(p);
    // Update visible time pill without full rerender flicker
    const pill = document.getElementById('time-remaining-pill');
    if (pill) {
      pill.textContent = `⏳ ${formatMMSS(rem)}`;
      pill.classList.toggle('warning', rem <= 300);
    }

    // Wind-down warning at 5 minutes left
    if (rem === 300 && !ui.dismissedWindDown) {
      speakText('Lima menit lagi waktu belajar selesai ya. Tetap semangat!');
      render();
    }

    // Do NOT interrupt an active quiz/activity mid-question; transition on home/path or after session completes
    if (rem <= 0 && ui.screen !== 'player') {
      ui.screen = 'sleep';
      SFX.sleep();
      speakText('Wah, hebat sekali hari ini! Kiki mau tidur dulu ya, kita main lagi besok!');
      saveState();
      render();
    }
  }, 1000);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) saveState();
  });

  /* ======================== PARENTAL GATE MODAL ======================== */
  function openParentalGate(onSuccess) {
    const a = 4 + Math.floor(Math.random() * 8);
    const b = 3 + Math.floor(Math.random() * 7);
    const ans = a + b;
    const root = document.getElementById('modal-root');
    root.innerHTML = `
      <div class="modal-backdrop" id="pg-backdrop">
        <div class="modal-box" role="dialog" aria-modal="true" aria-labelledby="pg-title">
          <h2 id="pg-title" class="section-heading">🔒 Gerbang Orang Tua</h2>
          <p style="margin:0 0 12px;color:var(--text-muted);font-weight:700;">Untuk memastikan keamanan anak, jawab pertanyaan berikut:</p>
          <div style="font-family:var(--font-display);font-size:2rem;font-weight:700;text-align:center;background:var(--bg-main);padding:14px;border-radius:20px;border:2px solid var(--border-soft);margin-bottom:14px;">
            ${a} + ${b} = ?
          </div>
          <div class="form-row">
            <input id="pg-input" type="number" class="input" placeholder="Masukkan jawaban..." autofocus style="text-align:center;font-size:1.3rem;" />
            <div id="pg-err" style="color:#C2410C;font-size:0.88rem;font-weight:800;min-height:20px;"></div>
          </div>
          <div style="display:flex;gap:10px;justify-content:flex-end;">
            <button class="big-btn soft" id="pg-cancel" type="button">Batal</button>
            <button class="big-btn" id="pg-ok" type="button">Masuk</button>
          </div>
        </div>
      </div>`;
    const close = () => { root.innerHTML = ''; };
    document.getElementById('pg-cancel').onclick = close;
    document.getElementById('pg-backdrop').onclick = (e) => { if (e.target.id === 'pg-backdrop') close(); };
    const submit = () => {
      const val = Number(document.getElementById('pg-input').value);
      if (val === ans) {
        close();
        onSuccess();
      } else {
        document.getElementById('pg-err').textContent = 'Jawaban belum tepat, coba hitung lagi ya.';
      }
    };
    document.getElementById('pg-ok').onclick = submit;
    document.getElementById('pg-input').onkeydown = (e) => { if (e.key === 'Enter') submit(); };
  }

  function openAddProfileModal() {
    const root = document.getElementById('modal-root');
    let chosenAvatar = 'kiki';
    root.innerHTML = `
      <div class="modal-backdrop" id="ap-backdrop">
        <div class="modal-box">
          <h2 class="section-heading">➕ Tambah Profil Anak</h2>
          <div class="form-row">
            <label for="ap-name">Nama Panggilan</label>
            <input id="ap-name" class="input" placeholder="Contoh: Naya" maxlength="20" />
          </div>
          <div class="form-row">
            <label for="ap-tier">Jenjang Usia</label>
            <select id="ap-tier" class="select">
              ${TIERS.map((t) => `<option value="${t.id}">${t.emoji} ${t.label} (${t.age})</option>`).join('')}
            </select>
          </div>
          <div class="form-row">
            <label>Pilih Maskot Favorit</label>
            <div class="pill-group" id="ap-avatars">
              ${['kiki', 'riri', 'bobo', 'ollie'].map((m) => `<button type="button" class="choice-pill ${m === chosenAvatar ? 'active' : ''}" data-m="${m}">${m.toUpperCase()}</button>`).join('')}
            </div>
          </div>
          <div style="display:flex;gap:10px;justify-content:flex-end;margin-top:16px;">
            <button class="big-btn soft" id="ap-cancel" type="button">Batal</button>
            <button class="big-btn" id="ap-save" type="button">Simpan</button>
          </div>
        </div>
      </div>`;
    const close = () => { root.innerHTML = ''; };
    document.getElementById('ap-cancel').onclick = close;
    document.querySelectorAll('#ap-avatars button').forEach((btn) => {
      btn.onclick = () => {
        chosenAvatar = btn.dataset.m;
        document.querySelectorAll('#ap-avatars button').forEach((b) => b.classList.toggle('active', b === btn));
      };
    });
    document.getElementById('ap-save').onclick = () => {
      const name = document.getElementById('ap-name').value.trim();
      if (!name) return showToast('Isi nama panggilan anak dulu ya.');
      const tier = document.getElementById('ap-tier').value;
      const np = defaultProfile(`child-${Date.now()}`, name, chosenAvatar, tier);
      appState.profiles.push(np);
      saveState();
      close();
      showToast(`Profil ${name} siap belajar!`);
      render();
    };
  }

  /* ======================== NAVIGATION HELPERS ======================== */
  function startLesson(lesson) {
    SFX.tap();
    const active = lesson.dynamic && window.SAHABAT_CURRICULUM?.generateDynamicItems
      ? Object.assign({}, lesson, { items: window.SAHABAT_CURRICULUM.generateDynamicItems(lesson) })
      : lesson;
    ui.activeLesson = active;
    ui.itemIndex = 0;
    ui.mistakes = 0;
    ui.sessionCompleted = false;
    ui.screen = 'player';
    resetEngineTransient(active.items[0], active.engine);
    render();
    autoSpeakCurrent();
  }

  function resetEngineTransient(item, engine) {
    ui.quizLocked = false;
    ui.quizWrongIds = [];
    ui.quizShowHint = false;
    ui.quizCorrectId = null;
    ui.dragPlaced = [];
    ui.storyWordIdx = -1;
    ui.traceHasInk = false;
    ui.traceDistance = 0;
    ui.tracePraised = false;
    if (engine === 'memory-match' && item?.pairs) {
      const deck = [];
      item.pairs.forEach((pair, idx) => {
        deck.push({ uid: `${idx}-a`, pairId: idx, text: pair.a, isRtl: Boolean(pair.isRtl) });
        deck.push({ uid: `${idx}-b`, pairId: idx, text: pair.b, isRtl: false });
      });
      // shuffle
      for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
      }
      ui.memoryCards = deck;
      ui.memoryFlipped = [];
      ui.memoryMatched = [];
      ui.memoryLocked = false;
    }
  }

  function autoSpeakCurrent() {
    const lesson = ui.activeLesson;
    if (!lesson || ui.sessionCompleted) return;
    const item = lesson.items[ui.itemIndex];
    if (!item) return;
    const lang = item.lang || (lesson.subject === 'inggris' ? 'en-US' : 'id-ID');
    if (lesson.engine === 'read-along') return; // user taps Play or auto on click
    if (item.speakText || item.prompt) {
      speakText(item.speakText || item.prompt, lang, { audioFile: item.audioFile });
    }
  }

  function advanceItem() {
    const lesson = ui.activeLesson;
    if (!lesson) return;
    if (ui.itemIndex + 1 < lesson.items.length) {
      ui.itemIndex += 1;
      resetEngineTransient(lesson.items[ui.itemIndex], lesson.engine);
      render();
      autoSpeakCurrent();
    } else {
      completeSession();
    }
  }

  function completeSession() {
    const p = getActiveProfile();
    const lesson = ui.activeLesson;
    const stars = ui.mistakes === 0 ? 3 : ui.mistakes <= 2 ? 2 : 1;
    ui.lastEarnedStars = stars;
    ui.sessionCompleted = true;

    if (p && lesson) {
      const prev = p.starsByLesson[lesson.id] || 0;
      if (stars > prev) p.starsByLesson[lesson.id] = stars;
      p.starsToday = (p.starsToday || 0) + stars;
      ensureProfileExtras(p);
      const today = todayStr();
      p.dailyHistory[today].sessions = (p.dailyHistory[today].sessions || 0) + 1;
      p.dailyHistory[today].stars = (p.dailyHistory[today].stars || 0) + stars;
      // unlock random sticker if any left
      const locked = STICKERS.filter((s) => !p.unlockedStickers.includes(s.id));
      if (locked.length > 0) {
        const picked = locked[Math.floor(Math.random() * locked.length)];
        p.unlockedStickers.push(picked.id);
        ui.lastRewardSticker = picked;
      } else {
        ui.lastRewardSticker = STICKERS[Math.floor(Math.random() * STICKERS.length)];
      }
      saveState();
    }
    SFX.celebrate();
    launchConfetti();
    speakText(`Yeay! Hebat sekali! Kamu mendapat ${stars} bintang!`);
    render();
  }

  function renderBanners(p) {
    if (!p) return '';
    let html = '';
    const rem = remainingSeconds(p);
    if (rem <= 300 && rem > 0 && !ui.dismissedWindDown) {
      html += `
        <div class="banner wind-down">
          <span>🌙 Sisa waktu belajar tinggal <strong>${formatMMSS(rem)}</strong>. Selesaikan aktivitas terakhir ya!</span>
          <button class="icon-btn small" id="dismiss-winddown" type="button">Mengerti</button>
        </div>`;
    }
    if (ui.showEyeBreakBanner) {
      html += `
        <div class="banner eye-break">
          <span>👀 <strong>Istirahat Mata:</strong> Ayo lihat benda jauh & berkedip pelan bareng maskot!</span>
          <button class="icon-btn small" id="dismiss-eyebreak" type="button">Sudah!</button>
        </div>`;
    }
    if (ui.activeReminderBanner) {
      html += `
        <div class="banner reminder">
          <span>🔔 ${ui.activeReminderBanner.body}</span>
          <div style="display:flex;gap:8px;">
            <button class="icon-btn small" id="reminder-go" type="button">Ayo Main!</button>
            <button class="icon-btn small" id="reminder-close" type="button">Nanti</button>
          </div>
        </div>`;
    }
    return html;
  }

  /* ======================== SUBJECT DECORATION SVGS ======================== */
  function subjectDecoSVG(subjectId) {
    if (subjectId === 'iqro') {
      return `<svg class="subject-deco" viewBox="0 0 110 110" aria-hidden="true" fill="none">
        <path d="M64 16a34 34 0 1 0 28 52A28 28 0 1 1 64 16z" fill="#10B981" opacity="0.22"/>
        <path d="M76 26l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" fill="#F59E0B" opacity="0.5"/>
        <circle cx="34" cy="24" r="5" fill="#34D399" opacity="0.35"/>
      </svg>`;
    }
    if (subjectId === 'membaca') {
      return `<svg class="subject-deco" viewBox="0 0 110 110" aria-hidden="true" fill="none">
        <path d="M18 32c16-6 30-2 37 6v48c-8-7-21-11-37-6V32z" fill="#3B82F6" opacity="0.2"/>
        <path d="M92 32c-16-6-30-2-37 6v48c8-7 21-11 37-6V32z" fill="#60A5FA" opacity="0.26"/>
        <text x="64" y="26" font-family="Fredoka,sans-serif" font-size="18" font-weight="700" fill="#2563EB" opacity="0.3">ABC</text>
      </svg>`;
    }
    if (subjectId === 'berhitung') {
      return `<svg class="subject-deco" viewBox="0 0 110 110" aria-hidden="true" fill="none">
        <circle cx="32" cy="70" r="18" fill="#FBBF24" opacity="0.28"/>
        <circle cx="76" cy="56" r="24" fill="#F59E0B" opacity="0.2"/>
        <text x="20" y="38" font-family="Fredoka,sans-serif" font-size="22" font-weight="700" fill="#EA580C" opacity="0.32">123</text>
        <text x="68" y="88" font-family="Fredoka,sans-serif" font-size="26" font-weight="700" fill="#D97706" opacity="0.34">+</text>
      </svg>`;
    }
    return `<svg class="subject-deco" viewBox="0 0 110 110" aria-hidden="true" fill="none">
      <rect x="20" y="26" width="66" height="44" rx="18" fill="#8B5CF6" opacity="0.18"/>
      <path d="M40 68l-8 14 20-12" fill="#8B5CF6" opacity="0.18"/>
      <text x="34" y="55" font-family="Fredoka,sans-serif" font-size="18" font-weight="700" fill="#7C3AED" opacity="0.35">Hi!</text>
      <circle cx="88" cy="24" r="7" fill="#F472B6" opacity="0.35"/>
    </svg>`;
  }

  /* ======================== SCREENS ======================== */
  function renderProfileSelect() {
    return `
      <main class="profile-screen">
        <div class="welcome-arch">
          <svg class="welcome-rainbow" viewBox="0 0 360 175" aria-hidden="true" fill="none">
            <!-- Warm golden sun glow behind mascot -->
            <circle cx="180" cy="118" r="88" fill="#FEF08A" opacity="0.55"/>
            <circle cx="180" cy="118" r="64" fill="#FDE047" opacity="0.5"/>
            <!-- Soft green hills & sky rays -->
            <path d="M180 18v18M120 34l9 15M240 34l-9 15M72 72l15 9M288 72l-15 9" stroke="#FBBF24" stroke-width="6" stroke-linecap="round" opacity="0.7"/>
            <path d="M22 162 Q105 112 180 132 Q255 112 338 162 Z" fill="#A7F3D0" opacity="0.65"/>
            <g transform="translate(8 118)"><ellipse cx="38" cy="28" rx="34" ry="18" fill="#FFFFFF"/><circle cx="26" cy="18" r="16" fill="#FFFFFF"/><circle cx="48" cy="15" r="18" fill="#FFFFFF"/></g>
            <g transform="translate(268 118)"><ellipse cx="38" cy="28" rx="34" ry="18" fill="#FFFFFF"/><circle cx="28" cy="16" r="17" fill="#FFFFFF"/><circle cx="50" cy="18" r="15" fill="#FFFFFF"/></g>
            <path d="M46 52l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" fill="#FACC15"/>
            <path d="M312 46l2.5 7 7 2.5-7 2.5-2.5 7-2.5-7-7-2.5 7-2.5z" fill="#34D399"/>
            <path d="M98 62l2 5.5 5.5 2-5.5 2-2 5.5-2-5.5-5.5-2 5.5-2z" fill="#60A5FA"/>
            <path d="M262 66l2 5.5 5.5 2-5.5 2-2 5.5-2-5.5-5.5-2 5.5-2z" fill="#F59E0B"/>
          </svg>
          <div class="mascot-stage large welcome-mascot">${mascotSVG('kiki')}</div>
        </div>
        <h1 class="brand-title">Sahabat Belajar</h1>
        <p class="brand-sub"><span class="brand-pill">✨ Pilih profil belajarmu hari ini! Bebas iklan & aman untuk anak.</span></p>
        <div class="profile-grid">
          ${appState.profiles.map((p) => `
            <button class="profile-card" data-pick-profile="${p.id}" data-avatar="${p.avatar}" type="button">
              <div class="profile-avatar-ring">
                <div class="mascot-stage">${mascotSVG(p.avatar, { accessory: p.equippedAccessory })}</div>
              </div>
              <h2 class="profile-name">${escapeHtml(p.name)}</h2>
              <span class="tier-badge">${TIERS.find((t) => t.id === p.tier)?.emoji || '🌟'} ${TIERS.find((t) => t.id === p.tier)?.label || p.tier}</span>
              <span class="profile-star-pill">⭐ ${totalStarsFor(p)} bintang</span>
            </button>
          `).join('')}
          <button class="profile-card add-card" id="btn-add-profile" type="button">
            <div class="add-plus-circle">➕</div>
            <span class="add-card-label">Tambah Anak</span>
            <span class="add-card-sub">Buat profil baru</span>
          </button>
        </div>
      </main>`;
  }

  function renderHomeHub(p) {
    const rem = remainingSeconds(p);
    const tierInfo = TIERS.find((t) => t.id === p.tier);
    const recommendedLesson =
      LESSONS.find((l) => l.tier === p.tier && !p.starsByLesson[l.id]) ||
      LESSONS.find((l) => l.tier === p.tier) ||
      LESSONS[0];

    return `
      <header class="topbar">
        <div class="topbar-left">
          <button class="icon-btn accent-yellow" id="btn-playroom" type="button" title="Rumah Karakter">🏠 Stiker</button>
          <button class="icon-btn" id="btn-switch-profile" type="button" title="Ganti Profil">👧 ${escapeHtml(p.name)}</button>
        </div>
        <div class="topbar-right">
          <span id="time-remaining-pill" class="time-pill ${rem <= 300 ? 'warning' : ''}">⏳ ${formatMMSS(rem)}</span>
          <span class="time-pill star-pill">⭐ ${totalStarsFor(p)}</span>
          <button class="icon-btn" id="btn-quick-bgm" type="button" title="${p.musicEnabled ? 'Matikan Musik Latar' : 'Nyalakan Musik Latar'}">${p.musicEnabled ? '🎵' : '🔇'}</button>
          <button class="icon-btn" id="btn-parent" type="button" title="Menu Orang Tua">🔒 Orang Tua</button>
        </div>
      </header>
      ${renderBanners(p)}
      <section class="hero-greeting">
        <svg class="hero-deco" viewBox="0 0 220 120" aria-hidden="true" fill="none">
          <circle cx="182" cy="24" r="34" fill="#FDE047" opacity="0.28"/>
          <path d="M110 88h82c10 0 18-7 18-16s-7-15-16-16c-3-7-10-12-19-12-10 0-18 6-22 14-3-2-7-3-11-3-8 0-15 5-17 12-7 1-13 7-13 14 0 4 1 7-2 7z" fill="#FFFFFF" opacity="0.72"/>
          <path d="M150 20l2.4 7 7 2.4-7 2.4-2.4 7-2.4-7-7-2.4 7-2.4z" fill="#F59E0B" opacity="0.6"/>
          <path d="M204 54l1.6 4.8 4.8 1.6-4.8 1.6-1.6 4.8-1.6-4.8-4.8-1.6 4.8-1.6z" fill="#EC4899" opacity="0.5"/>
        </svg>
        <div class="hero-mascot-pedestal">
          <div class="mascot-stage" id="hero-mascot">${mascotSVG(p.avatar, { accessory: p.equippedAccessory })}</div>
        </div>
        <div class="bubble-content">
          <div class="bubble-tag">${tierInfo?.emoji || '🌟'} ${tierInfo?.label || ''} (${tierInfo?.age || ''})</div>
          <h1 class="hero-title">Halo, ${escapeHtml(p.name)}! Mau main apa hari ini?</h1>
          <p class="hero-subtitle">Rekomendasi seru: <strong>${recommendedLesson.title}</strong> (${SUBJECTS[recommendedLesson.subject].short})</p>
          <div class="hero-actions">
            <button class="big-btn yellow cta-pulse" id="btn-start-recommended" type="button">▶️ Mulai Belajar</button>
          </div>
        </div>
      </section>
      <section class="subjects-grid" aria-label="4 Mata Pelajaran">
        ${Object.values(SUBJECTS).map((s) => {
          const subjectLessons = LESSONS.filter((l) => l.subject === s.id);
          const done = subjectLessons.filter((l) => (p.starsByLesson[l.id] || 0) > 0).length;
          const pct = subjectLessons.length ? Math.round((done / subjectLessons.length) * 100) : 0;
          return `
            <button class="subject-card" data-subject="${s.id}" type="button">
              ${subjectDecoSVG(s.id)}
              <div class="mascot-stage small">${mascotSVG(s.mascot, { accessory: p.avatar === s.mascot ? p.equippedAccessory : '' })}</div>
              <div class="subject-card-body">
                <div class="subject-title-row">
                  <h2 class="subject-title" style="color:${s.dark}">${s.name}</h2>
                  <span class="subject-pct-pill">${pct}%</span>
                </div>
                <p class="subject-desc">${s.desc}</p>
                <div class="subject-meta">
                  <div class="progress-track"><div class="progress-fill" style="width:${pct}%;background:${s.color}"></div></div>
                  <span class="subject-star-pill">⭐ ${totalStarsFor(p, s.id)}</span>
                </div>
              </div>
            </button>`;
        }).join('')}
      </section>`;
  }

  function renderLearningPath(p) {
    const subj = SUBJECTS[ui.selectedSubject || 'iqro'];
    const tier = ui.selectedTier || p.tier;
    const list = LESSONS.filter((l) => l.subject === subj.id && l.tier === tier);
    const fallbackList = list.length > 0 ? list : LESSONS.filter((l) => l.subject === subj.id);
    const firstIncompleteIdx = fallbackList.findIndex((l) => (p.starsByLesson[l.id] || 0) === 0);
    const offsets = ['offset-left', 'offset-center', 'offset-right', 'offset-center'];

    return `
      <header class="topbar">
        <div class="topbar-left">
          <button class="icon-btn" id="btn-go-home" type="button">⬅️ Beranda</button>
        </div>
        <div class="topbar-right">
          <span id="time-remaining-pill" class="time-pill">⏳ ${formatMMSS(remainingSeconds(p))}</span>
          <span class="time-pill star-pill">⭐ ${totalStarsFor(p, subj.id)}</span>
        </div>
      </header>
      ${renderBanners(p)}
      <section class="path-header" data-subject="${subj.id}">
        ${subjectDecoSVG(subj.id)}
        <div class="mascot-stage small">${mascotSVG(subj.mascot)}</div>
        <div class="path-header-bubble">
          <h1 class="hero-title" style="color:${subj.dark};margin-bottom:2px;">${subj.name}</h1>
          <p class="hero-subtitle" style="margin:0;">${subj.greeting}</p>
        </div>
      </section>
      <div class="tier-tabs" data-subject="${subj.id}" role="tablist">
        ${TIERS.map((t) => `
          <button class="tier-tab ${tier === t.id ? 'active' : ''}" data-tier-tab="${t.id}" type="button">
            ${t.emoji} ${t.label}
          </button>`).join('')}
      </div>
      ${list.length === 0 ? `<p class="path-fallback-note">Menampilkan semua aktivitas ${subj.name} yang tersedia untuk jenjang ini:</p>` : ''}
      <section class="path-list" data-subject="${subj.id}">
        ${fallbackList.map((l, idx) => {
          const stars = p.starsByLesson[l.id] || 0;
          const isDone = stars > 0;
          const isNext = idx === firstIncompleteIdx;
          const stateClass = isDone ? 'is-done' : (isNext ? 'is-next' : 'is-upcoming');
          const offsetClass = offsets[idx % offsets.length];
          const hasNext = idx < fallbackList.length - 1;
          return `
            <div class="path-step ${offsetClass}">
              ${hasNext ? `<svg class="path-connector" viewBox="0 0 80 48" aria-hidden="true" fill="none"><path d="M40 0 C40 24, ${idx % 2 === 0 ? '62' : '18'} 24, ${idx % 2 === 0 ? '62' : '18'} 48" stroke="${subj.color}" stroke-width="5" stroke-dasharray="8 8" stroke-linecap="round" opacity="0.45"/></svg>` : ''}
              <button class="lesson-stone ${stateClass}" data-start-lesson="${l.id}" type="button">
                ${isDone ? '<span class="stone-ribbon done">✓</span>' : (isNext ? '<span class="stone-ribbon next">Yuk Mulai!</span>' : '')}
                <div class="lesson-stone-top">
                  <span class="lesson-num" style="background:${isDone ? 'linear-gradient(180deg, #34D399, #059669)' : subj.color}">${idx + 1}</span>
                  <span class="engine-chip">${ENGINE_LABELS[l.engine] || l.engine}</span>
                </div>
                <h2 class="lesson-title">${l.title}</h2>
                <p class="lesson-desc">${l.desc}</p>
                <div class="stars-row" aria-label="${stars} dari 3 bintang">
                  ${[1, 2, 3].map((n) => `<span class="stone-star ${n <= stars ? 'lit' : 'dim'}">⭐</span>`).join('')}
                </div>
              </button>
            </div>`;
        }).join('')}
      </section>`;
  }

  function renderActivityPlayer(p) {
    const lesson = ui.activeLesson;
    const subj = SUBJECTS[lesson.subject];

    if (ui.sessionCompleted) {
      return `
        <header class="topbar">
          <button class="icon-btn" id="btn-back-path" type="button">⬅️ Peta Level</button>
          <span class="time-pill star-pill">⭐ ${totalStarsFor(p)}</span>
        </header>
        <section class="player-card celebration-view" data-subject="${lesson.subject}">
          <div class="celebration-ribbon">🎊 LEVEL SELESAI! 🎊</div>
          <div class="celebration-stage">
            <div class="sunburst-rays" aria-hidden="true"></div>
            <div class="mascot-stage large">${mascotSVG(subj.mascot, { accessory: p.equippedAccessory })}</div>
          </div>
          <h1 class="hero-title celebration-title">Yeay, Kamu Hebat! 🎉</h1>
          <div class="big-stars">
            ${[1, 2, 3].map((n, i) => `<span style="animation-delay:${i * 0.14}s;opacity:${n <= ui.lastEarnedStars ? 1 : 0.25};">⭐</span>`).join('')}
          </div>
          ${ui.lastRewardSticker ? `
            <div class="reward-sticker-box">
              <span class="reward-emoji">${ui.lastRewardSticker.emoji}</span>
              <strong>Hadiah: ${ui.lastRewardSticker.name}</strong>
            </div>` : ''}
          <div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:center;margin-top:8px;">
            <button class="big-btn soft" id="btn-replay-lesson" type="button">🔄 Main Lagi</button>
            <button class="big-btn" id="btn-finish-to-path" type="button">Lanjut Peta Level ➡️</button>
          </div>
        </section>`;
    }

    const item = lesson.items[ui.itemIndex];
    const pct = Math.round(((ui.itemIndex) / lesson.items.length) * 100);
    let bodyHTML = '';

    if (lesson.engine === 'tap-listen') {
      bodyHTML = `
        <p class="prompt-text">Ketuk kartu besar untuk mendengar suara!</p>
        <button class="flashcard-big" id="engine-flashcard" type="button" style="border-color:${subj.color};">
          <span class="flashcard-main ${item.isRtl ? 'arabic' : ''}" ${item.isRtl ? 'dir="rtl"' : ''}>${item.display}</span>
          <span class="flashcard-sub">${item.sub}</span>
        </button>
        <button class="big-btn" id="engine-next" type="button" style="background:${subj.color};">Lanjut ➡️</button>`;
    } else if (lesson.engine === 'audio-quiz') {
      bodyHTML = `
        <div class="prompt-box">
          <p class="prompt-text">${item.prompt}</p>
        </div>
        ${item.visual ? `<div class="quiz-visual">${item.visual}</div>` : ''}
        <div class="options-grid">
          ${item.options.map((opt, i) => {
            const isWrong = ui.quizWrongIds.includes(i);
            const isRight = ui.quizCorrectId === i;
            const isHint = ui.quizShowHint && opt.ok && !ui.quizLocked;
            return `
              <button class="option-card ${isWrong ? 'gentle-wrong' : ''} ${isRight ? 'correct' : ''} ${isHint ? 'hint-glow' : ''}" data-quiz-opt="${i}" type="button">
                <span class="${item.isRtl ? 'arabic' : ''}" ${item.isRtl ? 'dir="rtl"' : ''}>${opt.display}</span>
                ${opt.sub ? `<span class="option-sub">${opt.sub}</span>` : ''}
              </button>`;
          }).join('')}
        </div>
        <div id="quiz-feedback" class="feedback-bubble"></div>`;
    } else if (lesson.engine === 'tracing') {
      bodyHTML = `
        <p class="prompt-text">Tulis: ${item.label}</p>
        <div class="tracing-meta">
          <span class="tracing-hint-pill">${item.isRtl ? '← Mulai dari kanan' : 'Mulai dari kiri →'}</span>
          <span class="tracing-status-pill ${ui.tracePraised ? 'done' : ''}" id="tracing-status-pill">${ui.tracePraised ? '⭐ Sudah rapi!' : 'Yuk tebalkan huruf'}</span>
        </div>
        <div class="tracing-wrap">
          <div class="tracing-guide ${item.isRtl ? 'arabic' : ''}" ${item.isRtl ? 'dir="rtl"' : ''}>${item.char}</div>
          <canvas id="tracing-canvas" class="tracing-canvas"></canvas>
        </div>
        <div class="tracing-tools">
          ${['#10B981', '#3B82F6', '#F59E0B', '#8B5CF6', '#EC4899'].map((c) => `
            <button type="button" class="color-dot ${ui.traceColor === c ? 'active' : ''}" data-trace-color="${c}" style="background:${c}" aria-label="Warna ${c}"></button>
          `).join('')}
          <button class="big-btn soft" id="trace-clear" type="button">🧽 Hapus</button>
          <button class="big-btn" id="engine-next" type="button" style="background:${subj.color};">Selesai ➡️</button>
        </div>`;
    } else if (lesson.engine === 'drag-drop') {
      const pool = [...item.pieces, ...item.distractors];
      // Deterministic gentle order per itemIndex
      const sortedPool = pool.map((txt, idx) => ({ txt, idx, key: ((idx * 7 + ui.itemIndex * 3) % 13) })).sort((a, b) => a.key - b.key);
      bodyHTML = `
        <p class="prompt-text">${item.prompt}</p>
        <div class="drop-zone" id="dd-zone">
          ${ui.dragPlaced.length === 0 ? '<span style="color:var(--text-muted);font-weight:700;">Seret atau ketuk potongan ke sini</span>' : ui.dragPlaced.map((pl, pos) => `<button class="drag-chip placed" data-dd-remove="${pos}" type="button">${pl.txt}</button>`).join('')}
        </div>
        <div class="chip-pool">
          ${sortedPool.map((c) => {
            const used = ui.dragPlaced.some((pl) => pl.idx === c.idx);
            if (used) return '';
            return `<button class="drag-chip" draggable="true" data-dd-idx="${c.idx}" data-dd-txt="${c.txt}" type="button">${c.txt}</button>`;
          }).join('')}
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <button class="big-btn soft" id="dd-reset" type="button">🔄 Ulang</button>
          <button class="big-btn" id="dd-check" type="button" style="background:${subj.color};">✅ Cek Jawaban</button>
        </div>
        <div id="dd-feedback" class="feedback-bubble"></div>`;
    } else if (lesson.engine === 'read-along') {
      const words = item.text.split(' ');
      bodyHTML = `
        <div class="story-box">
          <div class="story-art">${item.art}</div>
          <div class="story-words">
            ${words.map((w, wi) => `<span class="story-word ${ui.storyWordIdx === wi ? 'active' : ''}">${w}</span>`).join('')}
          </div>
        </div>
        <div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:center;">
          <button class="big-btn blue" id="story-read" type="button">🔊 Bacakan Cerita</button>
          <button class="big-btn" id="engine-next" type="button" style="background:${subj.color};">Halaman Berikut ➡️</button>
        </div>`;
    } else if (lesson.engine === 'memory-match') {
      bodyHTML = `
        <p class="prompt-text">Cocokkan semua pasangan kartu!</p>
        <div class="memory-grid">
          ${ui.memoryCards.map((card, ci) => {
            const flipped = ui.memoryFlipped.includes(ci) || ui.memoryMatched.includes(card.pairId);
            const matched = ui.memoryMatched.includes(card.pairId);
            return `
              <button class="memory-card ${flipped ? 'flipped' : ''} ${matched ? 'matched' : ''}" data-mem-idx="${ci}" type="button">
                ${flipped ? `<span class="${card.isRtl ? 'arabic' : ''}" ${card.isRtl ? 'dir="rtl"' : ''} style="font-size:${card.isRtl ? '2.8rem' : '1.5rem'};">${card.text}</span>` : '<span class="memory-back-star">✨</span>'}
              </button>`;
          }).join('')}
        </div>`;
    }

    return `
      <header class="topbar">
        <div class="topbar-left">
          <button class="icon-btn" id="btn-back-path" type="button">🏠</button>
          <button class="icon-btn accent-yellow" id="btn-repeat-audio" type="button">🔊 Ulangi Audio</button>
        </div>
        <div class="topbar-right player-progress-wrap">
          <div class="progress-track"><div class="progress-fill" style="width:${pct}%;background:${subj.color}"></div></div>
          <span class="time-pill step-pill">${ui.itemIndex + 1}/${lesson.items.length}</span>
        </div>
      </header>
      <section class="player-card" data-subject="${lesson.subject}">
        ${bodyHTML}
      </section>`;
  }

  function renderPlayroom(p) {
    ensureProfileExtras(p);
    const pinnedObjs = (p.pinnedStickers || []).map((id) => STICKERS.find((s) => s.id === id)).filter(Boolean);
    return `
      <header class="topbar">
        <button class="icon-btn" id="btn-go-home" type="button">⬅️ Beranda</button>
        <span class="time-pill star-pill">🎁 ${p.unlockedStickers.length}/${STICKERS.length} Koleksi</span>
      </header>
      <section class="playroom-grid">
        <div class="panel-card playroom-house">
          <div class="playroom-wall">
            <h1 class="section-heading" style="justify-content:center;position:relative;z-index:2;">🏡 Rumah Karakter</h1>
            <svg class="playroom-window" viewBox="0 0 120 110" aria-hidden="true" fill="none">
              <path d="M12 100 V54 A48 48 0 0 1 108 54 V100 Z" fill="#BAE6FD" stroke="#F59E0B" stroke-width="6"/>
              <circle cx="78" cy="40" r="14" fill="#FDE047"/>
              <ellipse cx="42" cy="64" rx="22" ry="11" fill="#FFFFFF" opacity="0.92"/>
              <circle cx="34" cy="56" r="9" fill="#FFFFFF" opacity="0.92"/>
              <line x1="60" y1="6" x2="60" y2="100" stroke="#F59E0B" stroke-width="4"/>
              <line x1="12" y1="62" x2="108" y2="62" stroke="#F59E0B" stroke-width="4"/>
            </svg>
            <div class="playroom-floor-stage">
              <div class="playroom-rug" aria-hidden="true"></div>
              <div class="mascot-stage large playroom-mascot">${mascotSVG(p.avatar, { accessory: p.equippedAccessory })}</div>
            </div>
          </div>
          <div class="playroom-controls">
            <p style="font-weight:700;color:var(--text-muted);margin:0 0 10px;">Pilih teman pemandu favoritmu:</p>
            <div class="pill-group" style="justify-content:center;">
              ${['kiki', 'riri', 'bobo', 'ollie'].map((m) => `
                <button class="choice-pill ${p.avatar === m ? 'active' : ''}" data-pick-avatar="${m}" type="button">${SUBJECTS[Object.keys(SUBJECTS).find((k) => SUBJECTS[k].mascot === m)].mascotName.split(' ')[0]}</button>
              `).join('')}
            </div>
            ${p.equippedAccessory ? `<button class="big-btn soft" id="btn-remove-acc" style="margin-top:12px;" type="button">Lepas Aksesori</button>` : ''}
            <div style="margin-top:16px;">
              <div class="corkboard-label">📌 Papan Stiker Favorit (${pinnedObjs.length}/6)</div>
              <div class="sticker-showcase">
                ${pinnedObjs.length === 0
                  ? `<span style="font-size:0.86rem;font-weight:700;color:#78350F;">Ketuk stiker di kanan untuk menempelkannya di sini!</span>`
                  : pinnedObjs.map((st) => `<button class="showcase-badge" data-unpin-sticker="${st.id}" type="button" title="Ketuk untuk melepas ${escapeHtml(st.name)}">${st.emoji}</button>`).join('')}
              </div>
            </div>
          </div>
        </div>
        <div class="panel-card sticker-book-panel">
          <h2 class="section-heading">⭐ Koleksi Stiker & Aksesori</h2>
          <p style="margin:0;color:var(--text-muted);font-weight:600;font-size:0.92rem;">Selesaikan aktivitas belajar untuk membuka semua stiker! Ketuk aksesori (👑 🎩 🕶️ 🎀) untuk memakainya, atau ketuk stiker lain untuk menempelkannya di papan favorit.</p>
          <div class="sticker-board">
            ${STICKERS.map((s) => {
              const unlocked = p.unlockedStickers.includes(s.id);
              const equipped = p.equippedAccessory === s.id;
              const pinned = (p.pinnedStickers || []).includes(s.id);
              return `
                <button class="sticker-tile ${unlocked ? 'unlocked' : 'locked'} ${equipped || pinned ? 'equipped' : ''}" data-sticker-id="${s.id}" ${unlocked ? '' : 'disabled'} type="button">
                  <span class="sticker-emoji">${s.emoji}</span>
                  <span>${s.name}</span>
                </button>`;
            }).join('')}
          </div>
        </div>
      </section>`;
  }

  function renderSleepScreen(p) {
    return `
      <main class="sleep-screen">
        <div class="sleep-stars-bg" aria-hidden="true">
          <svg viewBox="0 0 260 60" width="220" height="52" fill="none">
            <path d="M34 18l2.5 7 7 2.5-7 2.5-2.5 7-2.5-7-7-2.5 7-2.5z" fill="#FEF08A"/>
            <circle cx="80" cy="36" r="4" fill="#93C5FD"/>
            <path d="M134 10a20 20 0 1 0 14 34A16 16 0 1 1 134 10z" fill="#FDE047"/>
            <circle cx="182" cy="24" r="3.5" fill="#E0F2FE"/>
            <path d="M224 22l2.2 6.2 6.2 2.2-6.2 2.2-2.2 6.2-2.2-6.2-6.2-2.2 6.2-2.2z" fill="#FDE047"/>
          </svg>
        </div>
        <div class="mascot-stage large">${mascotSVG(p.avatar, { sleepy: true, accessory: p.equippedAccessory })}</div>
        <h1 class="brand-title sleep-title">Waktunya Istirahat!</h1>
        <p style="font-size:1.15rem;max-width:460px;color:#CBD5E1;font-weight:600;margin:0;position:relative;z-index:2;">
          Wah, hebat sekali hari ini, ${escapeHtml(p.name)}! ${SUBJECTS[Object.keys(SUBJECTS).find((k) => SUBJECTS[k].mascot === p.avatar)].mascotName} mau tidur dulu ya. Kita main lagi besok!
        </p>
        <div class="sleep-card">
          <div style="font-size:2.4rem;margin-bottom:6px;">⭐ ${p.starsToday || 0} Bintang Hari Ini</div>
          <div style="color:#CBD5E1;font-weight:700;">Total waktu belajar: ${Math.floor(p.screenTime.usedSecondsToday / 60)} menit</div>
        </div>
        <div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:center;position:relative;z-index:2;">
          <button class="big-btn soft" id="btn-sleep-parent-gate" type="button">🔒 Tambah Waktu (Orang Tua)</button>
        </div>
      </main>`;
  }

  function renderParentDashboard(p) {
    ensureProfileExtras(p);
    const usedMin = Math.floor(p.screenTime.usedSecondsToday / 60);
    const totalLimit = p.screenTime.dailyLimitMinutes + p.screenTime.bonusMinutesToday;
    const week = getLast7DaysHistory(p);
    const maxMin = Math.max(15, ...week.map((d) => d.minutes));
    const weekSessions = week.reduce((acc, d) => acc + d.sessions, 0);
    const weekMinutes = week.reduce((acc, d) => acc + d.minutes, 0);
    return `
      <header class="topbar">
        <button class="icon-btn" id="btn-go-home" type="button">⬅️ Kembali ke Area Anak</button>
        <button class="icon-btn soft" id="btn-test-sleep" type="button">🌙 Pratinjau Sleep Screen</button>
      </header>
      <h1 class="hero-title" style="margin-bottom:14px;">👪 Dashboard Orang Tua — ${escapeHtml(p.name)}</h1>
      <section class="parent-grid">
        <!-- Ringkasan Progres & Laporan Mingguan -->
        <div class="panel-card parent-card">
          <h2 class="section-heading">📊 Ringkasan & Laporan Mingguan</h2>
          <div class="stat-grid">
            ${Object.values(SUBJECTS).map((s) => `
              <div class="stat-box" data-subject="${s.id}">
                <div style="font-size:0.85rem;font-weight:800;color:${s.dark}">${s.short}</div>
                <div class="stat-val">⭐ ${totalStarsFor(p, s.id)}</div>
              </div>`).join('')}
          </div>
          <div style="margin-top:12px;font-weight:700;font-size:0.9rem;color:var(--text-muted);">
            Hari ini: <strong>${usedMin}/${totalLimit} mnt</strong> • 7 hari: <strong>${weekMinutes} mnt</strong> (${weekSessions} sesi)
          </div>
          <div class="weekly-chart" aria-label="Grafik menit belajar 7 hari terakhir">
            ${week.map((d) => {
              const pct = Math.max(d.minutes > 0 ? 10 : 4, Math.round((d.minutes / maxMin) * 100));
              return `
                <div class="weekly-bar-col" title="${d.key}: ${d.minutes} menit, ${d.sessions} sesi">
                  <span class="weekly-bar-val">${d.minutes}m</span>
                  <div class="weekly-bar-track">
                    <div class="weekly-bar-fill ${d.isToday ? 'today' : ''}" style="height:${pct}%;"></div>
                  </div>
                  <span class="weekly-bar-label">${d.label}</span>
                </div>`;
            }).join('')}
          </div>
        </div>

        <!-- Kelola Profil & Backup -->
        <div class="panel-card">
          <h2 class="section-heading">🧒 Kelola Profil & Backup</h2>
          <div class="form-row">
            <label for="pd-profile-name">Nama Anak</label>
            <div style="display:flex;gap:8px;">
              <input id="pd-profile-name" type="text" class="input" maxlength="24" value="${escapeHtml(p.name)}" style="flex:1;" />
              <button class="big-btn" id="btn-save-profile-name" type="button" style="min-height:44px;padding:0 16px;font-size:0.92rem;">Simpan</button>
            </div>
          </div>
          <div class="form-row">
            <label for="pd-tier">Jenjang Usia Anak</label>
            <select id="pd-tier" class="select">
              ${TIERS.map((t) => `<option value="${t.id}" ${p.tier === t.id ? 'selected' : ''}>${t.emoji} ${t.label} (${t.age})</option>`).join('')}
            </select>
          </div>
          <div class="form-row">
            <label>Maskot Pendamping</label>
            <div class="pill-group">
              ${['kiki', 'riri', 'bobo', 'ollie'].map((m) => `
                <button class="choice-pill ${p.avatar === m ? 'active' : ''}" data-pd-avatar="${m}" type="button">${SUBJECTS[Object.keys(SUBJECTS).find((k) => SUBJECTS[k].mascot === m)].mascotName.split(' ')[0]}</button>
              `).join('')}
            </div>
          </div>
          <div class="backup-row">
            <button class="big-btn soft" id="btn-export-backup" type="button" style="flex:1;min-height:44px;font-size:0.9rem;">⬇️ Ekspor Backup</button>
            <button class="big-btn soft" id="btn-import-backup" type="button" style="flex:1;min-height:44px;font-size:0.9rem;">⬆️ Impor Backup</button>
            <input type="file" id="input-import-backup" accept="application/json,.json" style="display:none;" />
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:12px;gap:8px;flex-wrap:wrap;">
            <span style="font-size:0.82rem;color:var(--text-muted);font-weight:700;">Total profil: ${appState.profiles.length}</span>
            <button class="btn-tiny-danger" id="btn-delete-profile" type="button" ${appState.profiles.length <= 1 ? 'disabled title="Minimal harus ada 1 profil"' : ''}>🗑️ Hapus Profil Ini</button>
          </div>
        </div>

        <!-- Batas Waktu Layar -->
        <div class="panel-card">
          <h2 class="section-heading">⏳ Batas Waktu Layar (Screen Time)</h2>
          <div class="form-row">
            <label>Batas Harian per Profil</label>
            <div class="pill-group">
              ${[15, 20, 30, 45, 60].map((m) => `
                <button class="choice-pill ${p.screenTime.dailyLimitMinutes === m ? 'active' : ''}" data-limit-min="${m}" type="button">${m} mnt</button>
              `).join('')}
            </div>
          </div>
          <div class="form-row">
            <label>Tambah Waktu Hari Ini (Override)</label>
            <div class="pill-group">
              <button class="choice-pill" data-bonus-min="5" type="button">+5 Menit</button>
              <button class="choice-pill" data-bonus-min="10" type="button">+10 Menit</button>
              <button class="choice-pill" id="btn-reset-timer" type="button">🔄 Reset 0 Menit</button>
            </div>
          </div>
          <div class="form-row">
            <label for="pd-eyebreak">Pengingat Istirahat Mata (20-20-20)</label>
            <select id="pd-eyebreak" class="select">
              <option value="0" ${p.screenTime.eyeBreakIntervalMinutes === 0 ? 'selected' : ''}>Nonaktif</option>
              <option value="15" ${p.screenTime.eyeBreakIntervalMinutes === 15 ? 'selected' : ''}>Setiap 15 Menit</option>
              <option value="20" ${p.screenTime.eyeBreakIntervalMinutes === 20 ? 'selected' : ''}>Setiap 20 Menit</option>
            </select>
          </div>
        </div>

        <!-- Pengaturan Suara & VO -->
        <div class="panel-card">
          <h2 class="section-heading">🔊 Suara & Voice-Over</h2>
          <div class="toggle-row">
            <span>Voice-Over (Narasi Otomatis)</span>
            <button class="switch ${p.voiceOver.enabled ? 'on' : ''}" id="toggle-vo" type="button" aria-label="Toggle VO"></button>
          </div>
          <div class="toggle-row">
            <span>Efek Suara Lembut (SFX)</span>
            <button class="switch ${p.sfxEnabled ? 'on' : ''}" id="toggle-sfx" type="button" aria-label="Toggle SFX"></button>
          </div>
          <div class="toggle-row">
            <span>Musik Latar Lembut (BGM)</span>
            <button class="switch ${p.musicEnabled ? 'on' : ''}" id="toggle-bgm" type="button" aria-label="Toggle BGM"></button>
          </div>
          <div class="form-row" style="margin-top:6px;">
            <label for="pd-bgm-vol">Volume Musik Latar (${Math.round(((p.musicVolume ?? 0.25) / 0.6) * 100)}%)</label>
            <input type="range" id="pd-bgm-vol" min="0.05" max="0.6" step="0.05" value="${p.musicVolume ?? 0.25}" style="width:100%;" />
          </div>
          <div class="toggle-row">
            <span>Kunci Kecepatan Alami Iqro (1.0×)</span>
            <button class="switch ${p.voiceOver.iqroLockNaturalSpeed ? 'on' : ''}" id="toggle-iqro-lock" type="button" aria-label="Toggle Iqro Natural Speed"></button>
          </div>
          <div class="toggle-row">
            <span>Gunakan Rekaman MP3 Iqro Lokal</span>
            <button class="switch ${p.voiceOver.useLocalIqroAudio ? 'on' : ''}" id="toggle-iqro-mp3" type="button" aria-label="Toggle Iqro MP3"></button>
          </div>
          <div class="form-row" style="margin-top:10px;">
            <label>Preset Kecepatan VO</label>
            <div class="pill-group">
              ${VOICE_PRESETS.map((vp) => `
                <button class="choice-pill ${p.voiceOver.speedPreset === vp.id ? 'active' : ''}" data-vo-preset="${vp.id}" type="button" title="${vp.hint}">${vp.label}</button>
              `).join('')}
            </div>
          </div>
          <div class="form-row">
            <label for="pd-vo-voice">Suara Perangkat (Bahasa Indonesia)</label>
            ${(() => {
              const idVoices = getVoicesForLang('id-ID');
              if (idVoices.length === 0) {
                return `<div style="font-size:0.84rem;color:#9A3412;background:#FFF7ED;border:1.5px solid #FDBA74;border-radius:14px;padding:8px 12px;font-weight:700;">Perangkat ini belum memiliki paket suara Bahasa Indonesia (id-ID). Aplikasi memakai fallback browser — untuk hasil paling natural, pakai Chrome di Android/Windows atau Safari iOS (suara Damayanti).</div>`;
              }
              return `<select id="pd-vo-voice" class="select">
                <option value="" ${!p.voiceOver.preferredVoiceURI ? 'selected' : ''}>Otomatis (terbaik di perangkat)</option>
                ${idVoices.map((v) => `<option value="${escapeHtml(v.voiceURI)}" ${p.voiceOver.preferredVoiceURI === v.voiceURI ? 'selected' : ''}>${escapeHtml(v.name)} (${escapeHtml(v.lang)})</option>`).join('')}
              </select>`;
            })()}
          </div>
          <button class="big-btn blue" id="btn-test-voice" type="button" style="width:100%;">🎧 Coba Suara (${p.voiceOver.rate}×)</button>
        </div>

        <!-- Notifikasi Pengingat & Jam Hening -->
        <div class="panel-card" style="grid-column: 1 / -1;">
          <h2 class="section-heading">🔔 Pengingat Belajar & Jam Hening</h2>
          ${p.reminders.length === 0 ? `<div style="font-size:0.9rem;color:var(--text-muted);font-weight:700;margin-bottom:8px;">Belum ada pengingat. Tambahkan di bawah ini.</div>` : ''}
          ${p.reminders.map((r, ri) => `
            <div class="reminder-item">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;flex-wrap:wrap;">
                <strong>${SUBJECTS[r.subject]?.short || r.subject} — ${r.time}</strong>
                <div style="display:flex;align-items:center;gap:8px;">
                  <button class="switch ${r.enabled ? 'on' : ''}" data-rem-toggle="${ri}" type="button" aria-label="Toggle Pengingat"></button>
                  <button class="btn-tiny-danger" data-rem-del="${ri}" type="button">Hapus</button>
                </div>
              </div>
              <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
                <input type="time" class="input" data-rem-time="${ri}" value="${r.time}" style="min-height:38px;flex:0 0 120px;" />
                <input type="text" class="input" data-rem-msg="${ri}" value="${escapeHtml(r.message)}" maxlength="80" style="min-height:38px;flex:1 1 200px;" placeholder="Pesan pengingat..." />
              </div>
            </div>
          `).join('')}
          <div class="rem-form">
            <div style="font-weight:800;font-size:0.88rem;color:var(--text-main);">➕ Tambah Pengingat Baru</div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <select id="new-rem-subject" class="select" style="flex:1 1 130px;min-height:40px;">
                ${Object.values(SUBJECTS).map((s) => `<option value="${s.id}">${s.short}</option>`).join('')}
              </select>
              <input id="new-rem-time" type="time" class="input" value="16:30" style="flex:0 0 120px;min-height:40px;" />
              <input id="new-rem-msg" type="text" class="input" maxlength="80" placeholder="Contoh: Yuk belajar bareng!" style="flex:2 1 180px;min-height:40px;" />
              <button class="big-btn" id="btn-add-rem" type="button" style="min-height:40px;padding:0 16px;font-size:0.9rem;">Tambah</button>
            </div>
          </div>
          <div class="form-row" style="margin-top:12px;">
            <label>Jam Hening (Quiet Hours): ${p.quietHours.start} – ${p.quietHours.end}</label>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <input type="time" class="input" id="qh-start" value="${p.quietHours.start}" style="flex:1 1 120px;min-width:0;" />
              <input type="time" class="input" id="qh-end" value="${p.quietHours.end}" style="flex:1 1 120px;min-width:0;" />
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">
            <button class="big-btn soft" id="btn-req-notif" type="button" style="flex:1;font-size:0.95rem;">Izin Notifikasi</button>
            <button class="big-btn" id="btn-test-notif" type="button" style="flex:1;font-size:0.95rem;">Tes Pengingat</button>
          </div>
        </div>
      </section>`;
  }

  /* ======================== EVENT BINDINGS ======================== */
  function bindEvents() {
    const p = getActiveProfile();

    // Profile select
    document.querySelectorAll('[data-pick-profile]').forEach((el) => {
      el.onclick = () => {
        appState.activeProfileId = el.dataset.pickProfile;
        const prof = getActiveProfile();
        ensureDailyReset(prof);
        SFX.tap();
        saveState();
        ui.screen = remainingSeconds(prof) <= 0 ? 'sleep' : 'home';
        render();
      };
    });
    const addBtn = document.getElementById('btn-add-profile');
    if (addBtn) addBtn.onclick = openAddProfileModal;

    // Navigation buttons
    const goHome = document.getElementById('btn-go-home');
    if (goHome) goHome.onclick = () => { SFX.tap(); ui.screen = 'home'; render(); };
    const switchBtn = document.getElementById('btn-switch-profile');
    if (switchBtn) switchBtn.onclick = () => { SFX.tap(); appState.activeProfileId = null; ui.screen = 'profile-select'; render(); };
    const playroomBtn = document.getElementById('btn-playroom');
    if (playroomBtn) playroomBtn.onclick = () => { SFX.tap(); ui.screen = 'playroom'; render(); };
    const parentBtn = document.getElementById('btn-parent');
    if (parentBtn) parentBtn.onclick = () => openParentalGate(() => { ui.screen = 'parent'; render(); });

    // Banners
    const dwd = document.getElementById('dismiss-winddown');
    if (dwd) dwd.onclick = () => { ui.dismissedWindDown = true; render(); };
    const deb = document.getElementById('dismiss-eyebreak');
    if (deb) deb.onclick = () => { ui.showEyeBreakBanner = false; render(); };
    const rClose = document.getElementById('reminder-close');
    if (rClose) rClose.onclick = () => { ui.activeReminderBanner = null; render(); };
    const rGo = document.getElementById('reminder-go');
    if (rGo) rGo.onclick = () => {
      ui.selectedSubject = ui.activeReminderBanner?.subjectId || 'iqro';
      ui.selectedTier = p.tier;
      ui.activeReminderBanner = null;
      ui.screen = 'path';
      render();
    };

    // Home Hub
    const recBtn = document.getElementById('btn-start-recommended');
    if (recBtn && p) {
      recBtn.onclick = () => {
        const rec = LESSONS.find((l) => l.tier === p.tier && !p.starsByLesson[l.id]) || LESSONS.find((l) => l.tier === p.tier) || LESSONS[0];
        ui.selectedSubject = rec.subject;
        ui.selectedTier = rec.tier;
        startLesson(rec);
      };
    }
    const heroMascot = document.getElementById('hero-mascot');
    if (heroMascot && p) {
      heroMascot.onclick = () => { SFX.tap(); speakText(`Halo ${p.name}! Ayo kita belajar bersama hari ini!`); };
    }
    document.querySelectorAll('.subject-card[data-subject]').forEach((el) => {
      el.onclick = () => {
        SFX.tap();
        ui.selectedSubject = el.dataset.subject;
        ui.selectedTier = p.tier;
        ui.screen = 'path';
        render();
      };
    });

    // Learning Path
    document.querySelectorAll('[data-tier-tab]').forEach((el) => {
      el.onclick = () => { SFX.tap(); ui.selectedTier = el.dataset.tierTab; render(); };
    });
    document.querySelectorAll('[data-start-lesson]').forEach((el) => {
      el.onclick = () => {
        const lesson = LESSONS.find((x) => x.id === el.dataset.startLesson);
        if (lesson) startLesson(lesson);
      };
    });

    // Activity Player
    const backPath = document.getElementById('btn-back-path');
    if (backPath) backPath.onclick = () => { SFX.tap(); ui.screen = 'path'; render(); };
    const finishPath = document.getElementById('btn-finish-to-path');
    if (finishPath) finishPath.onclick = () => {
      SFX.tap();
      if (p && remainingSeconds(p) <= 0) {
        ui.screen = 'sleep';
        SFX.sleep();
      } else {
        ui.screen = 'path';
      }
      render();
    };
    const replayBtn = document.getElementById('btn-replay-lesson');
    if (replayBtn) replayBtn.onclick = () => startLesson(ui.activeLesson);
    const repeatAudio = document.getElementById('btn-repeat-audio');
    if (repeatAudio) repeatAudio.onclick = () => autoSpeakCurrent();
    const engineNext = document.getElementById('engine-next');
    if (engineNext) engineNext.onclick = () => { SFX.tap(); advanceItem(); };

    // Engine 1: Flashcard
    const fc = document.getElementById('engine-flashcard');
    if (fc && ui.activeLesson) {
      fc.onclick = () => {
        fc.classList.remove('bounce');
        void fc.offsetWidth;
        fc.classList.add('bounce');
        SFX.tap();
        autoSpeakCurrent();
      };
    }

    // Engine 2: Audio Quiz
    document.querySelectorAll('[data-quiz-opt]').forEach((el) => {
      el.onclick = () => {
        if (ui.quizLocked) return;
        const idx = Number(el.dataset.quizOpt);
        const item = ui.activeLesson.items[ui.itemIndex];
        const opt = item.options[idx];
        const fb = document.getElementById('quiz-feedback');
        if (opt.ok) {
          ui.quizLocked = true;
          ui.quizCorrectId = idx;
          SFX.correct();
          render();
          const f2 = document.getElementById('quiz-feedback');
          if (f2) { f2.className = 'feedback-bubble good'; f2.textContent = '✨ Hebat sekali!'; }
          setTimeout(advanceItem, 900);
        } else {
          ui.mistakes += 1;
          if (!ui.quizWrongIds.includes(idx)) ui.quizWrongIds.push(idx);
          ui.quizShowHint = true; // Gentle sparkle hint on the correct card!
          SFX.retry();
          render();
          const f2 = document.getElementById('quiz-feedback');
          if (f2) { f2.className = 'feedback-bubble retry'; f2.textContent = '💛 Hampir tepat! Coba lihat yang berkilau ya.'; }
          speakText('Coba lagi ya, kamu pasti bisa!');
        }
      };
    });

    // Engine 3: Tracing Canvas
    setupTracingCanvas();
    document.querySelectorAll('[data-trace-color]').forEach((el) => {
      el.onclick = () => { ui.traceColor = el.dataset.traceColor; render(); };
    });
    const traceClear = document.getElementById('trace-clear');
    if (traceClear) traceClear.onclick = () => { ui.traceHasInk = false; ui.traceDistance = 0; ui.tracePraised = false; render(); };

    // Engine 4: Drag & Drop / Tap builder
    document.querySelectorAll('[data-dd-idx]').forEach((el) => {
      el.onclick = () => {
        SFX.tap();
        ui.dragPlaced.push({ idx: Number(el.dataset.ddIdx), txt: el.dataset.ddTxt });
        render();
      };
      el.ondragstart = (e) => {
        e.dataTransfer.setData('text/plain', JSON.stringify({ idx: Number(el.dataset.ddIdx), txt: el.dataset.ddTxt }));
      };
    });
    document.querySelectorAll('[data-dd-remove]').forEach((el) => {
      el.onclick = () => {
        SFX.tap();
        ui.dragPlaced.splice(Number(el.dataset.ddRemove), 1);
        render();
      };
    });
    const ddZone = document.getElementById('dd-zone');
    if (ddZone) {
      ddZone.ondragover = (e) => { e.preventDefault(); ddZone.classList.add('over'); };
      ddZone.ondragleave = () => ddZone.classList.remove('over');
      ddZone.ondrop = (e) => {
        e.preventDefault();
        ddZone.classList.remove('over');
        try {
          const data = JSON.parse(e.dataTransfer.getData('text/plain'));
          if (!ui.dragPlaced.some((x) => x.idx === data.idx)) {
            ui.dragPlaced.push(data);
            SFX.tap();
            render();
          }
        } catch (err) { /* ignore */ }
      };
    }
    const ddReset = document.getElementById('dd-reset');
    if (ddReset) ddReset.onclick = () => { ui.dragPlaced = []; render(); };
    const ddCheck = document.getElementById('dd-check');
    if (ddCheck) {
      ddCheck.onclick = () => {
        const item = ui.activeLesson.items[ui.itemIndex];
        const attempt = ui.dragPlaced.map((x) => x.txt).join('').toLowerCase();
        const target = item.pieces.join('').toLowerCase();
        const fb = document.getElementById('dd-feedback');
        if (attempt === target) {
          SFX.correct();
          if (fb) { fb.className = 'feedback-bubble good'; fb.textContent = '✨ Benar sekali!'; }
          setTimeout(advanceItem, 850);
        } else {
          ui.mistakes += 1;
          SFX.retry();
          if (fb) { fb.className = 'feedback-bubble retry'; fb.textContent = `💛 Coba urutkan menjadi "${item.pieces.join(' - ')}" ya!`; }
        }
      };
    }

    // Engine 5: Story Read-Along
    const storyRead = document.getElementById('story-read');
    if (storyRead) {
      storyRead.onclick = () => {
        const item = ui.activeLesson.items[ui.itemIndex];
        const words = item.text.split(' ');
        let wi = 0;
        const stepTimer = setInterval(() => {
          ui.storyWordIdx = wi;
          document.querySelectorAll('.story-word').forEach((wEl, i) => wEl.classList.toggle('active', i === wi));
          wi += 1;
          if (wi >= words.length) clearInterval(stepTimer);
        }, Math.max(320, 480 / (p?.voiceOver?.rate || 0.9)));
        speakText(item.text, item.lang || 'id-ID', {
          onEnd: () => {
            clearInterval(stepTimer);
            ui.storyWordIdx = -1;
            document.querySelectorAll('.story-word').forEach((wEl) => wEl.classList.remove('active'));
          }
        });
      };
    }

    // Engine 6: Memory Match
    document.querySelectorAll('[data-mem-idx]').forEach((el) => {
      el.onclick = () => {
        if (ui.memoryLocked) return;
        const ci = Number(el.dataset.memIdx);
        const card = ui.memoryCards[ci];
        if (ui.memoryFlipped.includes(ci) || ui.memoryMatched.includes(card.pairId)) return;
        SFX.tap();
        ui.memoryFlipped.push(ci);
        render();
        if (ui.memoryFlipped.length === 2) {
          const [i1, i2] = ui.memoryFlipped;
          const c1 = ui.memoryCards[i1];
          const c2 = ui.memoryCards[i2];
          if (c1.pairId === c2.pairId) {
            SFX.correct();
            ui.memoryMatched.push(c1.pairId);
            ui.memoryFlipped = [];
            render();
            if (ui.memoryMatched.length === ui.activeLesson.items[ui.itemIndex].pairs.length) {
              setTimeout(advanceItem, 800);
            }
          } else {
            ui.mistakes += 1;
            ui.memoryLocked = true;
            setTimeout(() => {
              ui.memoryFlipped = [];
              ui.memoryLocked = false;
              render();
            }, 850);
          }
        }
      };
    });

    // Playroom
    document.querySelectorAll('[data-pick-avatar]').forEach((el) => {
      el.onclick = () => { p.avatar = el.dataset.pickAvatar; SFX.tap(); saveState(); render(); };
    });
    document.querySelectorAll('[data-sticker-id]').forEach((el) => {
      el.onclick = () => {
        const s = STICKERS.find((x) => x.id === el.dataset.stickerId);
        if (!s) return;
        SFX.tap();
        if (s.kind === 'accessory') {
          p.equippedAccessory = p.equippedAccessory === s.id ? '' : s.id;
          saveState();
          render();
        } else {
          ensureProfileExtras(p);
          const idx = p.pinnedStickers.indexOf(s.id);
          if (idx >= 0) {
            p.pinnedStickers.splice(idx, 1);
            showToast(`${s.emoji} ${s.name} dilepas dari papan.`);
          } else if (p.pinnedStickers.length >= 6) {
            showToast('Papan sudah penuh (maks 6 stiker). Lepas satu dulu ya!');
          } else {
            p.pinnedStickers.push(s.id);
            showToast(`${s.emoji} ${s.name} ditempel di papan favorit!`);
          }
          saveState();
          render();
        }
      };
    });
    document.querySelectorAll('[data-unpin-sticker]').forEach((el) => {
      el.onclick = () => {
        ensureProfileExtras(p);
        const sid = el.dataset.unpinSticker;
        p.pinnedStickers = p.pinnedStickers.filter((id) => id !== sid);
        SFX.tap();
        saveState();
        render();
      };
    });
    const rmAcc = document.getElementById('btn-remove-acc');
    if (rmAcc) rmAcc.onclick = () => { p.equippedAccessory = ''; saveState(); render(); };

    // Sleep Screen
    const sleepGate = document.getElementById('btn-sleep-parent-gate');
    if (sleepGate) {
      sleepGate.onclick = () => openParentalGate(() => {
        p.screenTime.bonusMinutesToday += 10;
        saveState();
        ui.screen = 'home';
        showToast('Waktu ditambah +10 menit oleh Orang Tua.');
        render();
      });
    }

    // Parent Dashboard
    const pdTier = document.getElementById('pd-tier');
    if (pdTier) pdTier.onchange = () => { p.tier = pdTier.value; saveState(); showToast('Jenjang usia diperbarui.'); };
    document.querySelectorAll('[data-limit-min]').forEach((el) => {
      el.onclick = () => { p.screenTime.dailyLimitMinutes = Number(el.dataset.limitMin); saveState(); render(); };
    });
    document.querySelectorAll('[data-bonus-min]').forEach((el) => {
      el.onclick = () => { p.screenTime.bonusMinutesToday += Number(el.dataset.bonusMin); saveState(); showToast(`+${el.dataset.bonusMin} menit ditambahkan.`); render(); };
    });
    const resetTimer = document.getElementById('btn-reset-timer');
    if (resetTimer) resetTimer.onclick = () => { p.screenTime.usedSecondsToday = 0; p.screenTime.bonusMinutesToday = 0; saveState(); showToast('Timer harian direset.'); render(); };
    const pdEyebreak = document.getElementById('pd-eyebreak');
    if (pdEyebreak) pdEyebreak.onchange = () => { p.screenTime.eyeBreakIntervalMinutes = Number(pdEyebreak.value); saveState(); };

    const tVo = document.getElementById('toggle-vo');
    if (tVo) tVo.onclick = () => { p.voiceOver.enabled = !p.voiceOver.enabled; saveState(); render(); };
    const tSfx = document.getElementById('toggle-sfx');
    if (tSfx) tSfx.onclick = () => { p.sfxEnabled = !p.sfxEnabled; saveState(); render(); };
    const quickBgm = document.getElementById('btn-quick-bgm');
    if (quickBgm) quickBgm.onclick = () => {
      p.musicEnabled = !p.musicEnabled;
      saveState();
      BGM.sync();
      showToast(p.musicEnabled ? '🎵 Musik latar dinyalakan' : '🔇 Musik latar dimatikan');
      render();
    };
    const tBgm = document.getElementById('toggle-bgm');
    if (tBgm) tBgm.onclick = () => {
      p.musicEnabled = !p.musicEnabled;
      saveState();
      BGM.sync();
      render();
    };
    const bgmVol = document.getElementById('pd-bgm-vol');
    if (bgmVol) bgmVol.oninput = () => {
      p.musicVolume = Number(bgmVol.value);
      BGM.syncVolume();
      const lbl = bgmVol.previousElementSibling;
      if (lbl) lbl.textContent = `Volume Musik Latar (${Math.round((p.musicVolume / 0.6) * 100)}%)`;
      saveState();
    };
    const tIqroLock = document.getElementById('toggle-iqro-lock');
    if (tIqroLock) tIqroLock.onclick = () => { p.voiceOver.iqroLockNaturalSpeed = !p.voiceOver.iqroLockNaturalSpeed; saveState(); render(); };
    const tIqroMp3 = document.getElementById('toggle-iqro-mp3');
    if (tIqroMp3) tIqroMp3.onclick = () => { p.voiceOver.useLocalIqroAudio = !p.voiceOver.useLocalIqroAudio; saveState(); render(); };

    document.querySelectorAll('[data-vo-preset]').forEach((el) => {
      el.onclick = () => {
        const vp = VOICE_PRESETS.find((x) => x.id === el.dataset.voPreset);
        if (!vp) return;
        p.voiceOver.speedPreset = vp.id;
        p.voiceOver.rate = vp.rate;
        p.voiceOver.pitch = vp.pitch;
        p.voiceOver.voiceProfileName = vp.label;
        saveState();
        render();
      };
    });
    const pdVoice = document.getElementById('pd-vo-voice');
    if (pdVoice) pdVoice.onchange = () => {
      p.voiceOver.preferredVoiceURI = pdVoice.value;
      saveState();
      showToast('Suara Bahasa Indonesia diperbarui!');
    };
    const testVoice = document.getElementById('btn-test-voice');
    if (testVoice) testVoice.onclick = () => {
      const sample = 'Ini contoh suara lembut dan ramah dari Sahabat Belajar.';
      const hasMp3 = Boolean((window.SAHABAT_VO_MANIFEST || {})[`id-ID|${sample}`]);
      showToast(hasMp3 ? '🎧 Memutar MP3 Neural (id-ID-GadisNeural)' : '🔊 Memutar Web Speech API (fallback)');
      speakText(sample, 'id-ID', { force: true });
    };

    // Profile management & Backup
    const saveNameBtn = document.getElementById('btn-save-profile-name');
    const nameInput = document.getElementById('pd-profile-name');
    if (saveNameBtn && nameInput) {
      saveNameBtn.onclick = () => {
        const next = nameInput.value.trim();
        if (!next) return showToast('Nama anak tidak boleh kosong.');
        p.name = next.slice(0, 24);
        saveState();
        showToast('Nama profil diperbarui!');
        render();
      };
    }
    document.querySelectorAll('[data-pd-avatar]').forEach((el) => {
      el.onclick = () => {
        p.avatar = el.dataset.pdAvatar;
        saveState();
        showToast('Maskot pendamping diperbarui!');
        render();
      };
    });
    const delProfileBtn = document.getElementById('btn-delete-profile');
    if (delProfileBtn) {
      delProfileBtn.onclick = () => {
        if (appState.profiles.length <= 1) return showToast('Minimal harus ada 1 profil anak.');
        if (!confirm(`Hapus profil "${p.name}" beserta semua progresnya?`)) return;
        appState.profiles = appState.profiles.filter((x) => x.id !== p.id);
        appState.activeProfileId = appState.profiles[0]?.id || null;
        ui.screen = 'profile-select';
        saveState();
        showToast(`Profil "${p.name}" dihapus.`);
        render();
      };
    }
    const exportBtn = document.getElementById('btn-export-backup');
    if (exportBtn) {
      exportBtn.onclick = () => {
        const payload = {
          app: 'sahabat-belajar',
          version: 1,
          exportedAt: new Date().toISOString(),
          state: appState
        };
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `sahabat-belajar-backup-${todayStr()}.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        showToast('Backup JSON berhasil diunduh!');
      };
    }
    const importBtn = document.getElementById('btn-import-backup');
    const importInput = document.getElementById('input-import-backup');
    if (importBtn && importInput) {
      importBtn.onclick = () => importInput.click();
      importInput.onchange = () => {
        const file = importInput.files && importInput.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const parsed = JSON.parse(String(reader.result || ''));
            const incoming = parsed && parsed.state ? parsed.state : parsed;
            if (!incoming || !Array.isArray(incoming.profiles) || incoming.profiles.length === 0) {
              throw new Error('Format tidak sesuai');
            }
            incoming.profiles.forEach(ensureProfileExtras);
            appState.profiles = incoming.profiles;
            appState.activeProfileId = incoming.activeProfileId || incoming.profiles[0].id;
            saveState();
            showToast(`Backup dipulihkan! (${appState.profiles.length} profil)`);
            render();
          } catch (e) {
            showToast('File backup tidak valid.');
          }
        };
        reader.readAsText(file);
        importInput.value = '';
      };
    }

    document.querySelectorAll('[data-rem-toggle]').forEach((el) => {
      el.onclick = () => {
        const ri = Number(el.dataset.remToggle);
        p.reminders[ri].enabled = !p.reminders[ri].enabled;
        saveState();
        render();
      };
    });
    document.querySelectorAll('[data-rem-time]').forEach((el) => {
      el.onchange = () => {
        const ri = Number(el.dataset.remTime);
        p.reminders[ri].time = el.value;
        saveState();
      };
    });
    document.querySelectorAll('[data-rem-msg]').forEach((el) => {
      el.onchange = () => {
        const ri = Number(el.dataset.remMsg);
        p.reminders[ri].message = el.value.trim() || 'Waktunya belajar bersama!';
        saveState();
      };
    });
    document.querySelectorAll('[data-rem-del]').forEach((el) => {
      el.onclick = () => {
        const ri = Number(el.dataset.remDel);
        p.reminders.splice(ri, 1);
        saveState();
        showToast('Pengingat dihapus.');
        render();
      };
    });
    const addRemBtn = document.getElementById('btn-add-rem');
    if (addRemBtn) {
      addRemBtn.onclick = () => {
        const subj = document.getElementById('new-rem-subject')?.value || 'iqro';
        const time = document.getElementById('new-rem-time')?.value || '16:30';
        const msgRaw = document.getElementById('new-rem-msg')?.value.trim() || '';
        const msg = msgRaw || `Yuk belajar ${SUBJECTS[subj]?.short || ''} bareng ${SUBJECTS[subj]?.mascotName.split(' ')[0] || ''}!`;
        p.reminders.push({
          id: `rem-${Date.now()}`,
          enabled: true,
          time,
          days: [1, 2, 3, 4, 5, 6, 7],
          subject: subj,
          message: msg
        });
        saveState();
        showToast('Pengingat baru ditambahkan!');
        render();
      };
    }
    const qhS = document.getElementById('qh-start');
    const qhE = document.getElementById('qh-end');
    if (qhS) qhS.onchange = () => { p.quietHours.start = qhS.value; saveState(); };
    if (qhE) qhE.onchange = () => { p.quietHours.end = qhE.value; saveState(); };

    const reqNotif = document.getElementById('btn-req-notif');
    if (reqNotif) reqNotif.onclick = () => {
      if (!('Notification' in window)) return showToast('Browser ini memakai banner pengingat dalam aplikasi.');
      Notification.requestPermission().then((perm) => showToast(perm === 'granted' ? 'Notifikasi diizinkan!' : 'Banner dalam aplikasi akan dipakai sebagai pengingat.'));
    };
    const testNotif = document.getElementById('btn-test-notif');
    if (testNotif) testNotif.onclick = () => {
      triggerNotification('Sahabat Belajar 🌟', p.reminders[0]?.message || 'Waktunya belajar bersama!', 'iqro');
      showToast('Pengingat uji coba ditampilkan!');
    };
    const testSleep = document.getElementById('btn-test-sleep');
    if (testSleep) testSleep.onclick = () => { ui.screen = 'sleep'; SFX.sleep(); render(); };
  }

  function setupTracingCanvas() {
    const canvas = document.getElementById('tracing-canvas');
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width || 300;
    canvas.height = rect.height || 280;
    const ctx = canvas.getContext('2d');
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 14;

    let drawing = false;
    let lastPos = null;
    const updateTracingBadge = () => {
      const pill = document.getElementById('tracing-status-pill');
      if (!pill) return;
      if (ui.traceDistance >= 140) {
        pill.textContent = '⭐ Sudah rapi!';
        pill.classList.add('done');
        if (!ui.tracePraised) {
          ui.tracePraised = true;
          SFX.correct();
          speakText('Wah, sudah rapi sekali! Hebat!');
        }
      } else if (ui.traceDistance > 25) {
        pill.textContent = 'Bagus, lanjutkan!';
      }
    };
    const getPos = (e) => {
      const r = canvas.getBoundingClientRect();
      const t = e.touches ? e.touches[0] : e;
      return { x: t.clientX - r.left, y: t.clientY - r.top };
    };
    const start = (e) => {
      e.preventDefault();
      drawing = true;
      ui.traceHasInk = true;
      const pos = getPos(e);
      lastPos = pos;
      ctx.strokeStyle = ui.traceColor;
      ctx.beginPath();
      ctx.moveTo(pos.x, pos.y);
      ctx.lineTo(pos.x + 0.1, pos.y + 0.1);
      ctx.stroke();
    };
    const move = (e) => {
      if (!drawing) return;
      e.preventDefault();
      const pos = getPos(e);
      if (lastPos) {
        ui.traceDistance += Math.hypot(pos.x - lastPos.x, pos.y - lastPos.y);
      }
      lastPos = pos;
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
      updateTracingBadge();
    };
    const end = () => { drawing = false; lastPos = null; };
    canvas.addEventListener('pointerdown', start);
    canvas.addEventListener('pointermove', move);
    window.addEventListener('pointerup', end);
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  /* ======================== MAIN RENDER ======================== */
  function render() {
    const root = document.getElementById('app');
    const p = getActiveProfile();
    const isSleep = ui.screen === 'sleep';
    root.classList.toggle('is-sleep', isSleep);
    document.body.classList.toggle('is-sleep', isSleep);

    if (!p || ui.screen === 'profile-select') {
      root.innerHTML = renderProfileSelect();
    } else if (ui.screen === 'home') {
      root.innerHTML = renderHomeHub(p);
    } else if (ui.screen === 'path') {
      root.innerHTML = renderLearningPath(p);
    } else if (ui.screen === 'player') {
      root.innerHTML = renderActivityPlayer(p);
    } else if (ui.screen === 'playroom') {
      root.innerHTML = renderPlayroom(p);
    } else if (ui.screen === 'sleep') {
      root.innerHTML = renderSleepScreen(p);
    } else if (ui.screen === 'parent') {
      root.innerHTML = renderParentDashboard(p);
    }
    bindEvents();
    BGM.sync();
  }

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  render();
})();
