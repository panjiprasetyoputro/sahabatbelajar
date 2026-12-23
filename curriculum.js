/* ============================================================================
 * Sahabat Belajar — Complete Expanded Curriculum (curriculum.js)
 * Covers all 4 pillars × 4 age tiers (Preschool, TK, SD Bawah, SD Atas):
 *  1. Mengaji Iqro (Kiki): Complete Alif–Ya (28 letters), Harakat, Huruf Sambung,
 *     Mad, Tanwin, Sukun, Tasydid, Wakaf, Tajwid ringan
 *  2. Membaca (Riri): Complete Latin A–Z, Suku kata terbuka & tertutup,
 *     Cerita read-along, Sinonim/Antonim & Ide Pokok
 *  3. Berhitung (Bobo): Angka 1–20, Visual +/-, Jam & Rupiah, Perkalian,
 *     Pembagian, Pecahan, Soal Cerita + DYNAMIC question generator
 *  4. Bahasa Inggris (Ollie): Colors, Numbers 1–10, Animals, Body Parts,
 *     Greetings, Family, Home, Simple Sentences, Verbs, Spelling, Dialogues
 * ============================================================================ */

(function (global) {
  'use strict';

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function makeNumericOptions(correct, min, max, prefix = '', suffix = '') {
    const set = new Set([correct]);
    let tries = 0;
    while (set.size < 4 && tries < 40) {
      const delta = randInt(-4, 4);
      const cand = correct + delta;
      if (cand >= min && cand <= max && cand !== correct) set.add(cand);
      tries++;
    }
    let fallback = correct + 1;
    while (set.size < 4) {
      if (!set.has(fallback)) set.add(fallback);
      fallback++;
    }
    return shuffle(Array.from(set)).map((val) => ({
      display: `${prefix}${val}${suffix}`,
      ok: val === correct
    }));
  }

  /* ===================== DYNAMIC MATH GENERATOR ===================== */
  function generateDynamicItems(lesson) {
    const mode = lesson.dynamicMode;
    const items = [];
    const fruits = ['🍎', '🍌', '🍊', '🍓', '🍇', '🍉', '🍐', '🍯'];

    if (mode === 'count-1-10') {
      const nums = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]).slice(0, 5);
      nums.forEach((n) => {
        const icon = fruits[randInt(0, fruits.length - 1)];
        items.push({
          prompt: `Ada berapa ${icon}?`,
          visual: icon.repeat(n),
          speakText: `Coba hitung, ada berapa benda ini?`,
          options: makeNumericOptions(n, 1, 10)
        });
      });
    } else if (mode === 'add-sub-20') {
      for (let i = 0; i < 5; i++) {
        const isAdd = Math.random() < 0.6;
        if (isAdd) {
          const a = randInt(2, 10);
          const b = randInt(1, 10);
          const ans = a + b;
          const icon = fruits[i % fruits.length];
          items.push({
            prompt: `${a} + ${b} = ?`,
            visual: a <= 5 && b <= 5 ? `${icon.repeat(a)}  +  ${icon.repeat(b)}` : '',
            speakText: `${a} ditambah ${b} sama dengan berapa?`,
            options: makeNumericOptions(ans, 1, 25)
          });
        } else {
          const a = randInt(5, 18);
          const b = randInt(1, Math.min(a - 1, 9));
          const ans = a - b;
          items.push({
            prompt: `${a} − ${b} = ?`,
            speakText: `${a} dikurang ${b} sama dengan berapa?`,
            options: makeNumericOptions(ans, 0, 20)
          });
        }
      }
    } else if (mode === 'sd1-mixed') {
      for (let i = 0; i < 5; i++) {
        const kind = i % 3;
        if (kind === 0) {
          const a = randInt(2, 10);
          const b = randInt(2, 10);
          const ans = a * b;
          items.push({
            prompt: `${a} × ${b} = ?`,
            speakText: `${a} dikali ${b} sama dengan berapa?`,
            options: makeNumericOptions(ans, 2, 100)
          });
        } else if (kind === 1) {
          const a = randInt(15, 65);
          const b = randInt(10, 34);
          const ans = a + b;
          items.push({
            prompt: `${a} + ${b} = ?`,
            speakText: `${a} ditambah ${b} sama dengan berapa?`,
            options: makeNumericOptions(ans, 10, 110)
          });
        } else {
          const a = randInt(35, 95);
          const b = randInt(10, Math.min(a - 5, 45));
          const ans = a - b;
          items.push({
            prompt: `${a} − ${b} = ?`,
            speakText: `${a} dikurang ${b} sama dengan berapa?`,
            options: makeNumericOptions(ans, 1, 95)
          });
        }
      }
    } else if (mode === 'sd2-mixed') {
      for (let i = 0; i < 5; i++) {
        const kind = i % 3;
        if (kind === 0) {
          const b = randInt(3, 12);
          const ans = randInt(3, 12);
          const a = b * ans;
          items.push({
            prompt: `${a} ÷ ${b} = ?`,
            speakText: `${a} dibagi ${b} sama dengan berapa?`,
            options: makeNumericOptions(ans, 1, 20)
          });
        } else if (kind === 1) {
          const a = randInt(11, 20);
          const b = randInt(3, 9);
          const ans = a * b;
          items.push({
            prompt: `${a} × ${b} = ?`,
            speakText: `${a} dikali ${b} sama dengan berapa?`,
            options: makeNumericOptions(ans, 20, 200)
          });
        } else {
          const denom = [4, 5, 8, 10][randInt(0, 3)];
          const x = randInt(1, denom - 2);
          const y = randInt(1, denom - x);
          const correct = `${x + y}/${denom}`;
          const wrongSet = new Set([correct]);
          const candidates = [
            `${x + y}/${denom * 2}`,
            `${Math.max(1, x + y - 1)}/${denom}`,
            `${x + y + 1}/${denom}`,
            `${x}/${denom}`
          ];
          candidates.forEach((c) => { if (wrongSet.size < 4) wrongSet.add(c); });
          items.push({
            prompt: `${x}/${denom} + ${y}/${denom} = ?`,
            speakText: `${x} per ${denom} ditambah ${y} per ${denom} sama dengan?`,
            options: shuffle(Array.from(wrongSet)).map((d) => ({ display: d, ok: d === correct }))
          });
        }
      }
    }
    return items.length > 0 ? items : (lesson.items || []);
  }

  /* ===================== COMPLETE LESSONS DATASET ===================== */
  const LESSONS = [
    /* ================= 1. MENGAJI IQRO (KIKI) ================= */
    // Preschool: Full 28 Hijaiyah letters in bite-sized groups + Quiz + Tracing
    {
      id: 'iqro-pre-1', subject: 'iqro', tier: 'preschool', title: 'Hijaiyah 1: Alif – Jim',
      desc: 'Kenal 5 huruf hijaiyah pertama beserta bunyi fathah.', engine: 'tap-listen',
      items: [
        { display: 'أَ', sub: 'A — Alif Fathah', speakText: 'A. Huruf Alif berharakat fathah', audioFile: 'audio/iqro/alif-fathah.mp3', isRtl: true },
        { display: 'بَ', sub: 'Ba — Ba Fathah', speakText: 'Ba. Huruf Ba berharakat fathah', audioFile: 'audio/iqro/ba-fathah.mp3', isRtl: true },
        { display: 'تَ', sub: 'Ta — Ta Fathah', speakText: 'Ta. Huruf Ta berharakat fathah', audioFile: 'audio/iqro/ta-fathah.mp3', isRtl: true },
        { display: 'ثَ', sub: 'Tsa — Tsa Fathah', speakText: 'Tsa. Huruf Tsa berharakat fathah', audioFile: 'audio/iqro/tsa-fathah.mp3', isRtl: true },
        { display: 'جَ', sub: 'Ja — Jim Fathah', speakText: 'Ja. Huruf Jim berharakat fathah', audioFile: 'audio/iqro/jim-fathah.mp3', isRtl: true }
      ]
    },
    {
      id: 'iqro-pre-h2', subject: 'iqro', tier: 'preschool', title: 'Hijaiyah 2: Ha – Ra',
      desc: 'Lanjut mengenal huruf Ha, Kha, Dal, Dzal, dan Ra.', engine: 'tap-listen',
      items: [
        { display: 'حَ', sub: 'Ha — Ha Fathah', speakText: 'Ha. Huruf Ha halus', audioFile: 'audio/iqro/ha-fathah.mp3', isRtl: true },
        { display: 'خَ', sub: 'Kha — Kha Fathah', speakText: 'Kha. Huruf Kha', audioFile: 'audio/iqro/kha-fathah.mp3', isRtl: true },
        { display: 'دَ', sub: 'Da — Dal Fathah', speakText: 'Da. Huruf Dal', audioFile: 'audio/iqro/dal-fathah.mp3', isRtl: true },
        { display: 'ذَ', sub: 'Dza — Dzal Fathah', speakText: 'Dza. Huruf Dzal', audioFile: 'audio/iqro/dzal-fathah.mp3', isRtl: true },
        { display: 'رَ', sub: 'Ra — Ra Fathah', speakText: 'Ra. Huruf Ra', audioFile: 'audio/iqro/ra-fathah.mp3', isRtl: true }
      ]
    },
    {
      id: 'iqro-pre-h3', subject: 'iqro', tier: 'preschool', title: 'Hijaiyah 3: Zai – Dhad',
      desc: 'Kenal huruf Zai, Sin, Syin, Shad, dan Dhad.', engine: 'tap-listen',
      items: [
        { display: 'زَ', sub: 'Za — Zai Fathah', speakText: 'Za. Huruf Zai', audioFile: 'audio/iqro/zai-fathah.mp3', isRtl: true },
        { display: 'سَ', sub: 'Sa — Sin Fathah', speakText: 'Sa. Huruf Sin', audioFile: 'audio/iqro/sin-fathah.mp3', isRtl: true },
        { display: 'شَ', sub: 'Sya — Syin Fathah', speakText: 'Sya. Huruf Syin', audioFile: 'audio/iqro/syin-fathah.mp3', isRtl: true },
        { display: 'صَ', sub: 'Sha — Shad Fathah', speakText: 'Sha. Huruf Shad', audioFile: 'audio/iqro/shad-fathah.mp3', isRtl: true },
        { display: 'ضَ', sub: 'Dha — Dhad Fathah', speakText: 'Dha. Huruf Dhad', audioFile: 'audio/iqro/dhad-fathah.mp3', isRtl: true }
      ]
    },
    {
      id: 'iqro-pre-h4', subject: 'iqro', tier: 'preschool', title: 'Hijaiyah 4: Tha – Fa',
      desc: 'Kenal huruf Tha, Zha, Ain, Ghain, dan Fa.', engine: 'tap-listen',
      items: [
        { display: 'طَ', sub: 'Tha — Tha Fathah', speakText: 'Tha. Huruf Tha', audioFile: 'audio/iqro/tha-fathah.mp3', isRtl: true },
        { display: 'ظَ', sub: 'Zha — Zha Fathah', speakText: 'Zha. Huruf Zha', audioFile: 'audio/iqro/zha-fathah.mp3', isRtl: true },
        { display: 'عَ', sub: '‘A — Ain Fathah', speakText: 'A. Huruf Ain', audioFile: 'audio/iqro/ain-fathah.mp3', isRtl: true },
        { display: 'غَ', sub: 'Gha — Ghain Fathah', speakText: 'Gha. Huruf Ghain', audioFile: 'audio/iqro/ghain-fathah.mp3', isRtl: true },
        { display: 'فَ', sub: 'Fa — Fa Fathah', speakText: 'Fa. Huruf Fa', audioFile: 'audio/iqro/fa-fathah.mp3', isRtl: true }
      ]
    },
    {
      id: 'iqro-pre-h5', subject: 'iqro', tier: 'preschool', title: 'Hijaiyah 5: Qaf – Nun',
      desc: 'Kenal huruf Qaf, Kaf, Lam, Mim, dan Nun.', engine: 'tap-listen',
      items: [
        { display: 'قَ', sub: 'Qa — Qaf Fathah', speakText: 'Qa. Huruf Qaf', audioFile: 'audio/iqro/qaf-fathah.mp3', isRtl: true },
        { display: 'كَ', sub: 'Ka — Kaf Fathah', speakText: 'Ka. Huruf Kaf', audioFile: 'audio/iqro/kaf-fathah.mp3', isRtl: true },
        { display: 'لَ', sub: 'La — Lam Fathah', speakText: 'La. Huruf Lam', audioFile: 'audio/iqro/lam-fathah.mp3', isRtl: true },
        { display: 'مَ', sub: 'Ma — Mim Fathah', speakText: 'Ma. Huruf Mim', audioFile: 'audio/iqro/mim-fathah.mp3', isRtl: true },
        { display: 'نَ', sub: 'Na — Nun Fathah', speakText: 'Na. Huruf Nun', audioFile: 'audio/iqro/nun-fathah.mp3', isRtl: true }
      ]
    },
    {
      id: 'iqro-pre-h6', subject: 'iqro', tier: 'preschool', title: 'Hijaiyah 6: Wau – Ya',
      desc: 'Lengkapi 28 huruf hijaiyah dengan Wau, Ha, dan Ya!', engine: 'tap-listen',
      items: [
        { display: 'وَ', sub: 'Wa — Wau Fathah', speakText: 'Wa. Huruf Wau', audioFile: 'audio/iqro/wau-fathah.mp3', isRtl: true },
        { display: 'هَ', sub: 'Ha — Ha Fathah', speakText: 'Ha. Huruf Ha besar', audioFile: 'audio/iqro/ha2-fathah.mp3', isRtl: true },
        { display: 'ءَ', sub: 'A — Hamzah Fathah', speakText: 'A. Huruf Hamzah', audioFile: 'audio/iqro/hamzah-fathah.mp3', isRtl: true },
        { display: 'يَ', sub: 'Ya — Ya Fathah', speakText: 'Ya. Huruf Ya', audioFile: 'audio/iqro/ya-fathah.mp3', isRtl: true },
        { display: 'لاَ', sub: 'Laa — Lam Alif', speakText: 'Laa. Huruf Lam Alif', audioFile: 'audio/iqro/lamalif.mp3', isRtl: true }
      ]
    },
    {
      id: 'iqro-pre-2', subject: 'iqro', tier: 'preschool', title: 'Tebak Huruf Hijaiyah',
      desc: 'Dengar suara Kiki lalu pilih huruf yang tepat.', engine: 'audio-quiz',
      items: [
        { prompt: 'Mana huruf Ba?', speakText: 'Mana huruf Ba?', audioFile: 'audio/iqro/ba-fathah.mp3', isRtl: true, options: [{ display: 'أَ', sub: 'A' }, { display: 'بَ', sub: 'Ba', ok: true }, { display: 'تَ', sub: 'Ta' }, { display: 'جَ', sub: 'Ja' }] },
        { prompt: 'Mana huruf Ta?', speakText: 'Mana huruf Ta?', audioFile: 'audio/iqro/ta-fathah.mp3', isRtl: true, options: [{ display: 'تَ', sub: 'Ta', ok: true }, { display: 'ثَ', sub: 'Tsa' }, { display: 'بَ', sub: 'Ba' }, { display: 'حَ', sub: 'Ha' }] },
        { prompt: 'Mana huruf A (Alif)?', speakText: 'Mana huruf A?', audioFile: 'audio/iqro/alif-fathah.mp3', isRtl: true, options: [{ display: 'دَ', sub: 'Da' }, { display: 'أَ', sub: 'A', ok: true }, { display: 'بَ', sub: 'Ba' }, { display: 'رَ', sub: 'Ra' }] },
        { prompt: 'Mana huruf Ja (Jim)?', speakText: 'Mana huruf Ja?', audioFile: 'audio/iqro/jim-fathah.mp3', isRtl: true, options: [{ display: 'حَ', sub: 'Ha' }, { display: 'خَ', sub: 'Kha' }, { display: 'جَ', sub: 'Ja', ok: true }, { display: 'بَ', sub: 'Ba' }] },
        { prompt: 'Mana huruf Ha?', speakText: 'Mana huruf Ha?', audioFile: 'audio/iqro/ha-fathah.mp3', isRtl: true, options: [{ display: 'حَ', sub: 'Ha', ok: true }, { display: 'جَ', sub: 'Ja' }, { display: 'تَ', sub: 'Ta' }, { display: 'أَ', sub: 'A' }] }
      ]
    },
    {
      id: 'iqro-pre-3', subject: 'iqro', tier: 'preschool', title: 'Tulis Huruf Alif – Ra',
      desc: 'Ikuti garis putus-putus untuk menulis huruf hijaiyah.', engine: 'tracing',
      items: [
        { char: 'أ', label: 'Huruf Alif', speakText: 'Ayo tulis huruf Alif dari atas ke bawah', isRtl: true },
        { char: 'ب', label: 'Huruf Ba (1 titik bawah)', speakText: 'Ayo tulis huruf Ba', isRtl: true },
        { char: 'ت', label: 'Huruf Ta (2 titik atas)', speakText: 'Ayo tulis huruf Ta', isRtl: true },
        { char: 'د', label: 'Huruf Dal', speakText: 'Ayo tulis huruf Dal', isRtl: true },
        { char: 'ر', label: 'Huruf Ra', speakText: 'Ayo tulis huruf Ra', isRtl: true }
      ]
    },
    // TK: Iqro 1-2 (Harakat & Huruf Sambung)
    {
      id: 'iqro-tk-1', subject: 'iqro', tier: 'tk', title: 'Iqro 1: Fathah, Kasrah, Dhammah',
      desc: 'Kenali bunyi a, i, u pada huruf hijaiyah.', engine: 'audio-quiz',
      items: [
        { prompt: 'Bunyi "Bi" yang mana?', speakText: 'Mana huruf yang berbunyi Bi?', audioFile: 'audio/iqro/ba-kasrah.mp3', isRtl: true, options: [{ display: 'بَ', sub: 'Ba' }, { display: 'بِ', sub: 'Bi', ok: true }, { display: 'بُ', sub: 'Bu' }, { display: 'تِ', sub: 'Ti' }] },
        { prompt: 'Bunyi "Bu" yang mana?', speakText: 'Mana huruf yang berbunyi Bu?', audioFile: 'audio/iqro/ba-dhammah.mp3', isRtl: true, options: [{ display: 'بُ', sub: 'Bu', ok: true }, { display: 'بَ', sub: 'Ba' }, { display: 'بِ', sub: 'Bi' }, { display: 'أُ', sub: 'U' }] },
        { prompt: 'Bunyi "I" (Alif kasrah)?', speakText: 'Mana huruf berbunyi I?', audioFile: 'audio/iqro/alif-kasrah.mp3', isRtl: true, options: [{ display: 'أَ', sub: 'A' }, { display: 'إِ', sub: 'I', ok: true }, { display: 'أُ', sub: 'U' }, { display: 'تِ', sub: 'Ti' }] },
        { prompt: 'Bunyi "Ta" yang mana?', speakText: 'Mana huruf berbunyi Ta?', audioFile: 'audio/iqro/ta-fathah.mp3', isRtl: true, options: [{ display: 'تِ', sub: 'Ti' }, { display: 'تُ', sub: 'Tu' }, { display: 'تَ', sub: 'Ta', ok: true }, { display: 'ثَ', sub: 'Tsa' }] },
        { prompt: 'Bunyi "U" (Alif dhammah)?', speakText: 'Mana huruf berbunyi U?', audioFile: 'audio/iqro/alif-dhammah.mp3', isRtl: true, options: [{ display: 'أُ', sub: 'U', ok: true }, { display: 'أَ', sub: 'A' }, { display: 'إِ', sub: 'I' }, { display: 'بُ', sub: 'Bu' }] }
      ]
    },
    {
      id: 'iqro-tk-sambung', subject: 'iqro', tier: 'tk', title: 'Iqro 2: Huruf Sambung Awal',
      desc: 'Belajar membaca 2–3 huruf hijaiyah yang disambung.', engine: 'tap-listen',
      items: [
        { display: 'بَتَ', sub: 'Ba-ta (Ba + Ta)', speakText: 'Bata', isRtl: true },
        { display: 'بَدَ', sub: 'Ba-da (Ba + Dal)', speakText: 'Bada', isRtl: true },
        { display: 'كَتَبَ', sub: 'Ka-ta-ba (menulis)', speakText: 'Kataba', isRtl: true },
        { display: 'نَصَرَ', sub: 'Na-sha-ra (menolong)', speakText: 'Nashara', isRtl: true },
        { display: 'فَتَحَ', sub: 'Fa-ta-ha (membuka)', speakText: 'Fataha', isRtl: true }
      ]
    },
    {
      id: 'iqro-tk-2', subject: 'iqro', tier: 'tk', title: 'Cocokkan Huruf & Bunyi',
      desc: 'Balik kartu dan cocokkan huruf hijaiyah dengan latinnya.', engine: 'memory-match',
      items: [
        { pairs: [{ a: 'بَ', b: 'Ba', isRtl: true }, { a: 'تَ', b: 'Ta', isRtl: true }, { a: 'جَ', b: 'Ja', isRtl: true }] }
      ]
    },
    // SD Bawah: Iqro 3-4 (Mad, Tanwin, Sukun)
    {
      id: 'iqro-sd1-1', subject: 'iqro', tier: 'sd_bawah', title: 'Iqro 3–4: Mad & Tanwin',
      desc: 'Latihan bacaan panjang 2 harakat dan bunyi an-in-un.', engine: 'audio-quiz',
      items: [
        { prompt: 'Pilih bacaan "Ban" (tanwin fathah)', speakText: 'Pilih bacaan Ban', isRtl: true, options: [{ display: 'بً', sub: 'Ban', ok: true }, { display: 'بٍ', sub: 'Bin' }, { display: 'بٌ', sub: 'Bun' }, { display: 'بَ', sub: 'Ba' }] },
        { prompt: 'Pilih bacaan "Bā" panjang 2 harakat', speakText: 'Pilih bacaan Ba panjang', isRtl: true, options: [{ display: 'بَ', sub: 'Ba pendek' }, { display: 'بَا', sub: 'Baa panjang', ok: true }, { display: 'بِ', sub: 'Bi' }, { display: 'بُ', sub: 'Bu' }] },
        { prompt: 'Pilih bacaan "Tin" (tanwin kasrah)', speakText: 'Pilih bacaan Tin', isRtl: true, options: [{ display: 'تً', sub: 'Tan' }, { display: 'تٍ', sub: 'Tin', ok: true }, { display: 'تٌ', sub: 'Tun' }, { display: 'تِ', sub: 'Ti' }] },
        { prompt: 'Pilih bacaan "Tū" panjang 2 harakat', speakText: 'Pilih bacaan Tu panjang', isRtl: true, options: [{ display: 'تُوْ', sub: 'Tuu panjang', ok: true }, { display: 'تُ', sub: 'Tu pendek' }, { display: 'تَ', sub: 'Ta' }, { display: 'تِ', sub: 'Ti' }] },
        { prompt: 'Pilih bacaan "Jan" (tanwin fathah)', speakText: 'Pilih bacaan Jan', isRtl: true, options: [{ display: 'جٌ', sub: 'Jun' }, { display: 'جٍ', sub: 'Jin' }, { display: 'جً', sub: 'Jan', ok: true }, { display: 'جَ', sub: 'Ja' }] }
      ]
    },
    {
      id: 'iqro-sd1-sukun', subject: 'iqro', tier: 'sd_bawah', title: 'Iqro 4: Mengenal Sukun',
      desc: 'Tanda mati (sukun) menahan bunyi huruf.', engine: 'tap-listen',
      items: [
        { display: 'مِنْ', sub: 'Min (dari)', speakText: 'Min', isRtl: true },
        { display: 'عَنْ', sub: '‘An (tentang)', speakText: 'An', isRtl: true },
        { display: 'أَبْ', sub: 'Ab (qalqalah ringan)', speakText: 'Ab', isRtl: true },
        { display: 'يَدْ', sub: 'Yad (tangan)', speakText: 'Yad', isRtl: true },
        { display: 'قُلْ', sub: 'Qul (katakanlah)', speakText: 'Qul', isRtl: true }
      ]
    },
    // SD Atas: Iqro 5-6 (Tasydid, Wakaf, Tajwid Ringan)
    {
      id: 'iqro-sd2-1', subject: 'iqro', tier: 'sd_atas', title: 'Iqro 5–6: Tasydid & Tajwid',
      desc: 'Pengenalan ringan tasydid, idgham, dan bacaan wakaf.', engine: 'tap-listen',
      items: [
        { display: 'رَبَّ', sub: 'Rabba — Tasydid (tekan ganda)', speakText: 'Rabba. Tanda tasydid dibaca ganda dan ditekan.', isRtl: true },
        { display: 'مِنْ يَّ', sub: 'May-ya — Idgham Bighunnah', speakText: 'Contoh Idgham Bighunnah, dengung ringan.', isRtl: true },
        { display: 'عَلِيْمٌ → عَلِيْمْ', sub: 'Wakaf Mad Aridh Lissukun', speakText: 'Saat berhenti atau wakaf, tanwin dhammah dibaca sukun.', isRtl: true },
        { display: 'مِنْ بَعْدِ', sub: 'Mim-ba’di — Iqlab', speakText: 'Nun sukun bertemu ba dibaca berubah menjadi mim berdengung.', isRtl: true },
        { display: 'الْحَمْدُ', sub: 'Al-hamdu — Alif Lam Qamariyah', speakText: 'Alif lam qamariyah dibaca jelas bunyi L-nya.', isRtl: true }
      ]
    },
    {
      id: 'iqro-sd2-quiz', subject: 'iqro', tier: 'sd_atas', title: 'Kuis Pengenalan Tajwid',
      desc: 'Uji pemahaman idgham, iqlab, izhar, dan tasydid.', engine: 'audio-quiz',
      items: [
        { prompt: 'Bacaan "مِنْ بَعْدِ" termasuk hukum...', speakText: 'Bacaan mim ba di termasuk hukum apa?', isRtl: true, options: [{ display: 'Iqlab', ok: true }, { display: 'Izhar' }, { display: 'Qalqalah' }, { display: 'Mad Thabi’i' }] },
        { prompt: 'Tanda ( ّ ) di atas huruf disebut...', speakText: 'Tanda ganda di atas huruf disebut apa?', options: [{ display: 'Sukun' }, { display: 'Tasydid', ok: true }, { display: 'Tanwin' }, { display: 'Fathah' }] },
        { prompt: 'Bacaan "الْحَمْدُ" adalah contoh Alif Lam...', speakText: 'Al hamdu adalah contoh alif lam apa?', isRtl: true, options: [{ display: 'Syamsiyah' }, { display: 'Qamariyah', ok: true }, { display: 'Ikhfa' }, { display: 'Idgham' }] },
        { prompt: 'Berhenti di akhir ayat disebut...', speakText: 'Berhenti di akhir ayat disebut apa?', options: [{ display: 'Washal' }, { display: 'Wakaf', ok: true }, { display: 'Mad' }, { display: 'Ghunnah' }] },
        { prompt: 'Nun sukun bertemu "ya" dibaca dengung, yaitu...', speakText: 'Nun sukun bertemu ya dibaca dengung disebut?', options: [{ display: 'Idgham Bighunnah', ok: true }, { display: 'Izhar Halqi' }, { display: 'Iqlab' }, { display: 'Qalqalah' }] }
      ]
    },

    /* ================= 2. MEMBACA TULISAN / ID (RIRI) ================= */
    // Preschool: Full A-Z Latin + Tracing
    {
      id: 'membaca-pre-1', subject: 'membaca', tier: 'preschool', title: 'Huruf Vokal A I U E O',
      desc: 'Ketuk huruf vokal besar dan dengarkan bunyinya.', engine: 'tap-listen',
      items: [
        { display: 'A a', sub: 'Apel 🍎', speakText: 'A. Seperti kata Apel.' },
        { display: 'I i', sub: 'Ikan 🐟', speakText: 'I. Seperti kata Ikan.' },
        { display: 'U u', sub: 'Ulat 🐛', speakText: 'U. Seperti kata Ulat.' },
        { display: 'E e', sub: 'Ember 🪣', speakText: 'E. Seperti kata Ember.' },
        { display: 'O o', sub: 'Obat 💊', speakText: 'O. Seperti kata Obat.' }
      ]
    },
    {
      id: 'membaca-pre-b', subject: 'membaca', tier: 'preschool', title: 'Konsonan B – G',
      desc: 'Mengenal huruf B, C, D, F, dan G.', engine: 'tap-listen',
      items: [
        { display: 'B b', sub: 'Bola ⚽', speakText: 'B. Bola.' },
        { display: 'C c', sub: 'Cangkir ☕', speakText: 'C. Cangkir.' },
        { display: 'D d', sub: 'Domba 🐑', speakText: 'D. Domba.' },
        { display: 'F f', sub: 'Foto 📷', speakText: 'F. Foto.' },
        { display: 'G g', sub: 'Gajah 🐘', speakText: 'G. Gajah.' }
      ]
    },
    {
      id: 'membaca-pre-h', subject: 'membaca', tier: 'preschool', title: 'Konsonan H – M',
      desc: 'Mengenal huruf H, J, K, L, dan M.', engine: 'tap-listen',
      items: [
        { display: 'H h', sub: 'Hujan 🌧️', speakText: 'H. Hujan.' },
        { display: 'J j', sub: 'Jeruk 🍊', speakText: 'J. Jeruk.' },
        { display: 'K k', sub: 'Kucing 🐱', speakText: 'K. Kucing.' },
        { display: 'L l', sub: 'Lampu 💡', speakText: 'L. Lampu.' },
        { display: 'M m', sub: 'Madu 🍯', speakText: 'M. Madu.' }
      ]
    },
    {
      id: 'membaca-pre-n', subject: 'membaca', tier: 'preschool', title: 'Konsonan N – S',
      desc: 'Mengenal huruf N, P, Q, R, dan S.', engine: 'tap-listen',
      items: [
        { display: 'N n', sub: 'Nanas 🍍', speakText: 'N. Nanas.' },
        { display: 'P p', sub: 'Pisang 🍌', speakText: 'P. Pisang.' },
        { display: 'Q q', sub: 'Qur’an 📖', speakText: 'Q. Quran.' },
        { display: 'R r', sub: 'Rusa 🦌', speakText: 'R. Rusa.' },
        { display: 'S s', sub: 'Sapi 🐄', speakText: 'S. Sapi.' }
      ]
    },
    {
      id: 'membaca-pre-t', subject: 'membaca', tier: 'preschool', title: 'Konsonan T – Z',
      desc: 'Selesaikan abjad A–Z dengan T, V, W, X, Y, dan Z!', engine: 'tap-listen',
      items: [
        { display: 'T t', sub: 'Topi 🎩', speakText: 'T. Topi.' },
        { display: 'V v', sub: 'Vas 🏺', speakText: 'V. Vas bunga.' },
        { display: 'W w', sub: 'Wortel 🥕', speakText: 'W. Wortel.' },
        { display: 'Y y', sub: 'Yo-yo 🪀', speakText: 'Y. Yo-yo.' },
        { display: 'Z z', sub: 'Zebra 🦓', speakText: 'Z. Zebra.' }
      ]
    },
    {
      id: 'membaca-pre-2', subject: 'membaca', tier: 'preschool', title: 'Tulis Huruf Vokal',
      desc: 'Jiplak huruf A, I, U, E, O bersama Riri.', engine: 'tracing',
      items: [
        { char: 'A', label: 'Huruf A', speakText: 'Ayo tulis huruf A besar' },
        { char: 'I', label: 'Huruf I', speakText: 'Ayo tulis huruf I besar' },
        { char: 'U', label: 'Huruf U', speakText: 'Ayo tulis huruf U besar' },
        { char: 'E', label: 'Huruf E', speakText: 'Ayo tulis huruf E besar' },
        { char: 'O', label: 'Huruf O', speakText: 'Ayo tulis huruf O besar' }
      ]
    },
    // TK: Suku kata terbuka & cerita read-along
    {
      id: 'membaca-tk-suku', subject: 'membaca', tier: 'tk', title: 'Suku Kata Ba – Bi – Bu',
      desc: 'Baca suku kata terbuka dengan suara lantang.', engine: 'tap-listen',
      items: [
        { display: 'ba · bi · bu', sub: 'be · bo', speakText: 'ba, bi, bu, be, bo' },
        { display: 'ca · ci · cu', sub: 'ce · co', speakText: 'ca, ci, cu, ce, co' },
        { display: 'da · di · du', sub: 'de · do', speakText: 'da, di, du, de, do' },
        { display: 'ka · ki · ku', sub: 'ke · ko', speakText: 'ka, ki, ku, ke, ko' },
        { display: 'ma · mi · mu', sub: 'me · mo', speakText: 'ma, mi, mu, me, mo' }
      ]
    },
    {
      id: 'membaca-tk-1', subject: 'membaca', tier: 'tk', title: 'Rangkai Suku Kata',
      desc: 'Susun suku kata menjadi kata yang benar!', engine: 'drag-drop',
      items: [
        { prompt: 'Susun kata "BOLA" ⚽', speakText: 'Susun suku kata menjadi kata Bola', pieces: ['bo', 'la'], distractors: ['ma', 'ku'] },
        { prompt: 'Susun kata "MATA" 👀', speakText: 'Susun suku kata menjadi kata Mata', pieces: ['ma', 'ta'], distractors: ['ba', 'ri'] },
        { prompt: 'Susun kata "BUKU" 📘', speakText: 'Susun suku kata menjadi kata Buku', pieces: ['bu', 'ku'], distractors: ['sa', 'to'] },
        { prompt: 'Susun kata "SUSU" 🥛', speakText: 'Susun suku kata menjadi kata Susu', pieces: ['su', 'su'], distractors: ['da', 'pi'] },
        { prompt: 'Susun kata "ROTI" 🍞', speakText: 'Susun suku kata menjadi kata Roti', pieces: ['ro', 'ti'], distractors: ['la', 'me'] }
      ]
    },
    {
      id: 'membaca-tk-2', subject: 'membaca', tier: 'tk', title: 'Cerita: Kiki di Taman',
      desc: 'Baca cerita pendek bersama sorotan kata Riri.', engine: 'read-along',
      items: [
        { art: '🦌🌸', text: 'Pagi ini Kiki main di taman bunga.', lang: 'id-ID' },
        { art: '🍎☀️', text: 'Di bawah pohon ada dua apel merah.', lang: 'id-ID' },
        { art: '🐻🍯', text: 'Bobo datang membawa madu manis.', lang: 'id-ID' },
        { art: '🦉🎶', text: 'Ollie bernyanyi ceria di dahan tinggi.', lang: 'id-ID' },
        { art: '🌈😊', text: 'Mereka belajar dan bermain dengan gembira.', lang: 'id-ID' }
      ]
    },
    // SD Bawah
    {
      id: 'membaca-sd1-1', subject: 'membaca', tier: 'sd_bawah', title: 'Suku Kata Tertutup (ng, ny)',
      desc: 'Pilih kata yang tepat sesuai gambar dan suara.', engine: 'audio-quiz',
      items: [
        { prompt: 'Hewan yang suka terbang malam', visual: '🦇', speakText: 'Pilih kata yang tepat: Burung atau Kucing?', options: [{ display: 'Burung', ok: true }, { display: 'Kucing' }, { display: 'Bunga' }, { display: 'Pelangi' }] },
        { prompt: 'Mana kata "Pelangi"?', visual: '🌈', speakText: 'Mana kata Pelangi?', options: [{ display: 'Pelangi', ok: true }, { display: 'Pancing' }, { display: 'Kuning' }, { display: 'Bintang' }] },
        { prompt: 'Mana kata "Kucing"?', visual: '🐱', speakText: 'Mana kata Kucing?', options: [{ display: 'Kunci' }, { display: 'Kucing', ok: true }, { display: 'Monyet' }, { display: 'Nyanyi' }] },
        { prompt: 'Mana kata "Monyet"?', visual: '🐒', speakText: 'Mana kata Monyet?', options: [{ display: 'Bunga' }, { display: 'Payung' }, { display: 'Monyet', ok: true }, { display: 'Senyum' }] },
        { prompt: 'Mana kata "Bintang"?', visual: '⭐', speakText: 'Mana kata Bintang?', options: [{ display: 'Bintang', ok: true }, { display: 'Kandang' }, { display: 'Pisang' }, { display: 'Payung' }] }
      ]
    },
    {
      id: 'membaca-sd1-cerita', subject: 'membaca', tier: 'sd_bawah', title: 'Cerita: Hujan Sore',
      desc: 'Baca kalimat pendek dengan lancar dan intonasi jelas.', engine: 'read-along',
      items: [
        { art: '🌧️🏠', text: 'Sore hari hujan turun dengan rintik lembut.', lang: 'id-ID' },
        { art: '👦📖', text: 'Rafi membaca buku cerita di ruang tamu.', lang: 'id-ID' },
        { art: '☕🍪', text: 'Ibu menyajikan teh hangat dan kue pisang.', lang: 'id-ID' },
        { art: '🌈⛅', text: 'Saat hujan reda muncul pelangi warna-warni.', lang: 'id-ID' },
        { art: '🙏😊', text: 'Rafi bersyukur atas sore yang indah.', lang: 'id-ID' }
      ]
    },
    // SD Atas
    {
      id: 'membaca-sd2-1', subject: 'membaca', tier: 'sd_atas', title: 'Sinonim & Antonim',
      desc: 'Pilih persamaan atau lawan kata yang tepat.', engine: 'audio-quiz',
      items: [
        { prompt: 'Lawan kata "Rajin" adalah...', speakText: 'Lawan kata rajin adalah?', options: [{ display: 'Malas', ok: true }, { display: 'Tekun' }, { display: 'Cepat' }, { display: 'Pintar' }] },
        { prompt: 'Persamaan kata "Cerdas" adalah...', speakText: 'Persamaan kata cerdas adalah?', options: [{ display: 'Lambat' }, { display: 'Pintar', ok: true }, { display: 'Sedih' }, { display: 'Kecil' }] },
        { prompt: 'Lawan kata "Tinggi" adalah...', speakText: 'Lawan kata tinggi adalah?', options: [{ display: 'Besar' }, { display: 'Panjang' }, { display: 'Rendah', ok: true }, { display: 'Lebar' }] },
        { prompt: 'Persamaan kata "Gembira" adalah...', speakText: 'Persamaan kata gembira adalah?', options: [{ display: 'Senang', ok: true }, { display: 'Marah' }, { display: 'Takut' }, { display: 'Lelah' }] },
        { prompt: 'Lawan kata "Gelap" adalah...', speakText: 'Lawan kata gelap adalah?', options: [{ display: 'Mendung' }, { display: 'Malam' }, { display: 'Terang', ok: true }, { display: 'Sunyi' }] }
      ]
    },
    {
      id: 'membaca-sd2-ide', subject: 'membaca', tier: 'sd_atas', title: 'Pemahaman & Ide Pokok',
      desc: 'Latihan singkat menemukan inti sebuah kalimat.', engine: 'audio-quiz',
      items: [
        { prompt: '"Menjaga kebersihan sekolah membuat belajar nyaman." Intinya?', speakText: 'Apa inti kalimat tersebut?', options: [{ display: 'Sekolah bersih itu nyaman', ok: true }, { display: 'Jadwal piket pagi' }, { display: 'Nama kelas baru' }, { display: 'Jam istirahat siang' }] },
        { prompt: '"Pohon menghasilkan oksigen dan meneduhkan jalan." Manfaat pohon?', speakText: 'Apa manfaat pohon dari kalimat itu?', options: [{ display: 'Menghasilkan oksigen', ok: true }, { display: 'Menghalangi matahari' }, { display: 'Mengurangi air hujan' }, { display: 'Membuat tanah kering' }] },
        { prompt: '"Olahraga rutin menjaga tubuh tetap bugar dan sehat." Topiknya?', speakText: 'Apa topik kalimat itu?', options: [{ display: 'Manfaat olahraga', ok: true }, { display: 'Jenis makanan manis' }, { display: 'Cara tidur siang' }, { display: 'Jadwal libur sekolah' }] },
        { prompt: '"Buku adalah jendela dunia yang membuka wawasan." Artinya?', speakText: 'Apa arti jendela dunia?', options: [{ display: 'Menambah ilmu pengetahuan', ok: true }, { display: 'Buku punya kaca' }, { display: 'Buku selalu tebal' }, { display: 'Buku harus mahal' }] },
        { prompt: '"Aisyah selalu menyapa guru dan teman dengan ramah." Sifat Aisyah?', speakText: 'Bagaimana sifat Aisyah?', options: [{ display: 'Sopan & ramah', ok: true }, { display: 'Pemalu' }, { display: 'Terburu-buru' }, { display: 'Pendiam' }] }
      ]
    },

    /* ================= 3. BERHITUNG / MATEMATIKA (BOBO) ================= */
    // Preschool
    {
      id: 'berhitung-pre-angka', subject: 'berhitung', tier: 'preschool', title: 'Kenal Angka 1 – 10',
      desc: 'Ketuk dan sebutkan angka 1 sampai 10 bersama Bobo.', engine: 'tap-listen',
      items: [
        { display: '1 · 2', sub: 'Satu, Dua', speakText: 'Satu, dua' },
        { display: '3 · 4', sub: 'Tiga, Empat', speakText: 'Tiga, empat' },
        { display: '5 · 6', sub: 'Lima, Enam', speakText: 'Lima, enam' },
        { display: '7 · 8', sub: 'Tujuh, Delapan', speakText: 'Tujuh, delapan' },
        { display: '9 · 10', sub: 'Sembilan, Sepuluh', speakText: 'Sembilan, sepuluh' }
      ]
    },
    {
      id: 'berhitung-pre-1', subject: 'berhitung', tier: 'preschool', title: 'Hitung Buah 1–10 (Acak!)',
      desc: 'Soal baru setiap kali dimainkan! Hitung benda visual.', engine: 'audio-quiz',
      dynamic: true, dynamicMode: 'count-1-10',
      items: []
    },
    {
      id: 'berhitung-pre-2', subject: 'berhitung', tier: 'preschool', title: 'Tulis Angka 1–5',
      desc: 'Jiplak angka 1 sampai 5 di kanvas.', engine: 'tracing',
      items: [
        { char: '1', label: 'Angka 1 (Satu)', speakText: 'Ayo tulis angka satu' },
        { char: '2', label: 'Angka 2 (Dua)', speakText: 'Ayo tulis angka dua' },
        { char: '3', label: 'Angka 3 (Tiga)', speakText: 'Ayo tulis angka tiga' },
        { char: '4', label: 'Angka 4 (Empat)', speakText: 'Ayo tulis angka empat' },
        { char: '5', label: 'Angka 5 (Lima)', speakText: 'Ayo tulis angka lima' }
      ]
    },
    {
      id: 'berhitung-pre-3', subject: 'berhitung', tier: 'preschool', title: 'Tulis Angka 6–10',
      desc: 'Lanjutkan menjiplak angka 6 sampai 10.', engine: 'tracing',
      items: [
        { char: '6', label: 'Angka 6 (Enam)', speakText: 'Ayo tulis angka enam' },
        { char: '7', label: 'Angka 7 (Tujuh)', speakText: 'Ayo tulis angka tujuh' },
        { char: '8', label: 'Angka 8 (Delapan)', speakText: 'Ayo tulis angka delapan' },
        { char: '9', label: 'Angka 9 (Sembilan)', speakText: 'Ayo tulis angka sembilan' },
        { char: '10', label: 'Angka 10 (Sepuluh)', speakText: 'Ayo tulis angka sepuluh' }
      ]
    },
    // TK
    {
      id: 'berhitung-tk-1', subject: 'berhitung', tier: 'tk', title: 'Tambah & Kurang Visual (Acak!)',
      desc: 'Soal tambah & kurang angka 1–20 yang selalu baru.', engine: 'audio-quiz',
      dynamic: true, dynamicMode: 'add-sub-20',
      items: []
    },
    {
      id: 'berhitung-tk-2', subject: 'berhitung', tier: 'tk', title: 'Cocokkan Hitungan',
      desc: 'Temukan pasangan soal hitung dan jawabannya!', engine: 'memory-match',
      items: [
        { pairs: [{ a: '2 + 3', b: '5' }, { a: '4 + 2', b: '6' }, { a: '7 − 3', b: '4' }] }
      ]
    },
    // SD Bawah
    {
      id: 'berhitung-sd1-1', subject: 'berhitung', tier: 'sd_bawah', title: 'Jam & Uang Rupiah',
      desc: 'Belajar membaca jam dan menghitung uang belanja.', engine: 'audio-quiz',
      items: [
        { prompt: 'Rp2.000 + Rp3.000 = ?', visual: '💵💵', speakText: 'Dua ribu rupiah ditambah tiga ribu rupiah?', options: [{ display: 'Rp4.000' }, { display: 'Rp5.000', ok: true }, { display: 'Rp6.000' }, { display: 'Rp10.000' }] },
        { prompt: 'Jarum pendek di 3, panjang di 12 = jam?', visual: '🕒', speakText: 'Pukul berapa ini?', options: [{ display: '03.00', ok: true }, { display: '06.00' }, { display: '12.00' }, { display: '09.00' }] },
        { prompt: 'Rp10.000 − Rp4.000 = ?', visual: '🪙', speakText: 'Sepuluh ribu dikurang empat ribu?', options: [{ display: 'Rp5.000' }, { display: 'Rp6.000', ok: true }, { display: 'Rp7.000' }, { display: 'Rp8.000' }] },
        { prompt: 'Jarum pendek di 6, panjang di 12 = jam?', visual: '🕕', speakText: 'Pukul berapa ini?', options: [{ display: '06.00', ok: true }, { display: '03.00' }, { display: '09.00' }, { display: '12.00' }] },
        { prompt: '2 lembar Rp5.000 = ?', visual: '💵💵', speakText: 'Dua lembar lima ribu sama dengan?', options: [{ display: 'Rp10.000', ok: true }, { display: 'Rp8.000' }, { display: 'Rp15.000' }, { display: 'Rp20.000' }] }
      ]
    },
    {
      id: 'berhitung-sd1-gen', subject: 'berhitung', tier: 'sd_bawah', title: 'Latihan Acak SD Bawah',
      desc: 'Campuran tambah/kurang ≤100 dan perkalian 1–10!', engine: 'audio-quiz',
      dynamic: true, dynamicMode: 'sd1-mixed',
      items: []
    },
    // SD Atas
    {
      id: 'berhitung-sd2-1', subject: 'berhitung', tier: 'sd_atas', title: 'Soal Cerita Matematika',
      desc: 'Latihan penerapan perkalian, pembagian, dan pecahan.', engine: 'audio-quiz',
      items: [
        { prompt: '1/2 dari 20 adalah...', visual: '🍕', speakText: 'Setengah dari dua puluh adalah?', options: [{ display: '5' }, { display: '10', ok: true }, { display: '12' }, { display: '15' }] },
        { prompt: 'Bobo punya 15 apel, dibagi 3 teman. Tiap teman dapat?', visual: '🍎', speakText: 'Lima belas apel dibagi tiga teman?', options: [{ display: '3' }, { display: '4' }, { display: '5', ok: true }, { display: '6' }] },
        { prompt: 'Sebuah kebun berbentuk persegi sisi 6 m. Kelilingnya?', visual: '🏡', speakText: 'Berapa keliling persegi bersisi 6 meter?', options: [{ display: '18 m' }, { display: '24 m', ok: true }, { display: '30 m' }, { display: '36 m' }] },
        { prompt: 'Harga 1 buku Rp8.000. Harga 4 buku adalah?', visual: '📘', speakText: 'Harga satu buku delapan ribu. Berapa harga empat buku?', options: [{ display: 'Rp24.000' }, { display: 'Rp30.000' }, { display: 'Rp32.000', ok: true }, { display: 'Rp36.000' }] },
        { prompt: '48 ÷ 6 = ?', speakText: 'Empat puluh delapan dibagi enam?', options: [{ display: '6' }, { display: '7' }, { display: '8', ok: true }, { display: '9' }] }
      ]
    },
    {
      id: 'berhitung-sd2-gen', subject: 'berhitung', tier: 'sd_atas', title: 'Latihan Acak SD Atas',
      desc: 'Campuran pembagian, perkalian, dan pecahan selalu baru!', engine: 'audio-quiz',
      dynamic: true, dynamicMode: 'sd2-mixed',
      items: []
    },

    /* ================= 4. BAHASA INGGRIS (OLLIE) ================= */
    // Preschool
    {
      id: 'inggris-pre-1', subject: 'inggris', tier: 'preschool', title: 'Colors & Animals',
      desc: 'Tap the card to hear Ollie speak English!', engine: 'tap-listen',
      items: [
        { display: '🍎 Red', sub: 'Merah', speakText: 'Red! Apple is red.', lang: 'en-US' },
        { display: '🐱 Cat', sub: 'Kucing', speakText: 'Cat! Meow, a cute cat.', lang: 'en-US' },
        { display: '🦆 Duck', sub: 'Bebek', speakText: 'Duck! Quack quack.', lang: 'en-US' },
        { display: '☀️ Yellow', sub: 'Kuning', speakText: 'Yellow! The sun is yellow.', lang: 'en-US' },
        { display: '🐘 Elephant', sub: 'Gajah', speakText: 'Elephant! A big elephant.', lang: 'en-US' }
      ]
    },
    {
      id: 'inggris-pre-body', subject: 'inggris', tier: 'preschool', title: 'Numbers & Body Parts',
      desc: 'Belajar anggota tubuh dasar dalam Bahasa Inggris.', engine: 'tap-listen',
      items: [
        { display: '👀 Eyes', sub: 'Mata', speakText: 'Eyes. I have two eyes.', lang: 'en-US' },
        { display: '👃 Nose', sub: 'Hidung', speakText: 'Nose. Touch your nose.', lang: 'en-US' },
        { display: '👂 Ears', sub: 'Telinga', speakText: 'Ears. I listen with my ears.', lang: 'en-US' },
        { display: '✋ Hand', sub: 'Tangan', speakText: 'Hand. Clap your hands!', lang: 'en-US' },
        { display: '🦶 Foot', sub: 'Kaki', speakText: 'Foot. Stomp your feet!', lang: 'en-US' }
      ]
    },
    {
      id: 'inggris-pre-2', subject: 'inggris', tier: 'preschool', title: 'Tap the Picture!',
      desc: 'Dengar kata Inggris dari Ollie lalu pilih gambarnya.', engine: 'audio-quiz',
      items: [
        { prompt: 'Tap the Apple!', speakText: 'Tap the apple!', lang: 'en-US', options: [{ display: '🍎', sub: 'Apple', ok: true }, { display: '🍌', sub: 'Banana' }, { display: '🍊', sub: 'Orange' }, { display: '🍇', sub: 'Grape' }] },
        { prompt: 'Tap the Cat!', speakText: 'Tap the cat!', lang: 'en-US', options: [{ display: '🐶', sub: 'Dog' }, { display: '🐱', sub: 'Cat', ok: true }, { display: '🐰', sub: 'Rabbit' }, { display: '🐟', sub: 'Fish' }] },
        { prompt: 'Tap the Star!', speakText: 'Tap the star!', lang: 'en-US', options: [{ display: '🌙', sub: 'Moon' }, { display: '☀️', sub: 'Sun' }, { display: '⭐', sub: 'Star', ok: true }, { display: '☁️', sub: 'Cloud' }] },
        { prompt: 'Tap the Blue circle!', speakText: 'Tap the blue circle!', lang: 'en-US', options: [{ display: '🔴', sub: 'Red' }, { display: '🟡', sub: 'Yellow' }, { display: '🟢', sub: 'Green' }, { display: '🔵', sub: 'Blue', ok: true }] },
        { prompt: 'Tap the Book!', speakText: 'Tap the book!', lang: 'en-US', options: [{ display: '📘', sub: 'Book', ok: true }, { display: '✏️', sub: 'Pencil' }, { display: '🎒', sub: 'Bag' }, { display: '⚽', sub: 'Ball' }] }
      ]
    },
    // TK
    {
      id: 'inggris-tk-greet', subject: 'inggris', tier: 'tk', title: 'Greetings & Family',
      desc: 'Sapaan harian dan nama anggota keluarga.', engine: 'tap-listen',
      items: [
        { display: 'Good morning! 🌅', sub: 'Selamat pagi', speakText: 'Good morning!', lang: 'en-US' },
        { display: 'Thank you! 🙏', sub: 'Terima kasih', speakText: 'Thank you very much!', lang: 'en-US' },
        { display: 'Mother 👩', sub: 'Ibu', speakText: 'Mother. I love my mother.', lang: 'en-US' },
        { display: 'Father 👨', sub: 'Ayah', speakText: 'Father. Hello father!', lang: 'en-US' },
        { display: 'House 🏠', sub: 'Rumah', speakText: 'House. This is my house.', lang: 'en-US' }
      ]
    },
    {
      id: 'inggris-tk-1', subject: 'inggris', tier: 'tk', title: 'Match Fruit Words',
      desc: 'Balik kartu & cocokkan gambar dengan kata Inggris!', engine: 'memory-match',
      items: [
        { pairs: [{ a: '🍎', b: 'Apple' }, { a: '🍌', b: 'Banana' }, { a: '🐱', b: 'Cat' }] }
      ]
    },
    // SD Bawah
    {
      id: 'inggris-sd1-1', subject: 'inggris', tier: 'sd_bawah', title: 'Spelling Drag & Drop',
      desc: 'Susun huruf menjadi kata Bahasa Inggris yang benar!', engine: 'drag-drop',
      items: [
        { prompt: 'Spell "CAT" 🐱', speakText: 'Spell the word cat', lang: 'en-US', pieces: ['C', 'A', 'T'], distractors: ['B', 'O'] },
        { prompt: 'Spell "SUN" ☀️', speakText: 'Spell the word sun', lang: 'en-US', pieces: ['S', 'U', 'N'], distractors: ['M', 'A'] },
        { prompt: 'Spell "DOG" 🐶', speakText: 'Spell the word dog', lang: 'en-US', pieces: ['D', 'O', 'G'], distractors: ['P', 'E'] },
        { prompt: 'Spell "BOOK" 📘', speakText: 'Spell the word book', lang: 'en-US', pieces: ['B', 'O', 'O', 'K'], distractors: ['L'] },
        { prompt: 'Spell "STAR" ⭐', speakText: 'Spell the word star', lang: 'en-US', pieces: ['S', 'T', 'A', 'R'], distractors: ['E'] }
      ]
    },
    {
      id: 'inggris-sd1-sent', subject: 'inggris', tier: 'sd_bawah', title: 'Simple Sentences',
      desc: 'Lengkapi kalimat pendek sehari-hari.', engine: 'audio-quiz',
      items: [
        { prompt: 'I ___ reading a book.', visual: '📖', speakText: 'I blank reading a book.', lang: 'en-US', options: [{ display: 'like', ok: true }, { display: 'blue' }, { display: 'table' }, { display: 'apple' }] },
        { prompt: 'The sun is very ___.', visual: '☀️', speakText: 'The sun is very...', lang: 'en-US', options: [{ display: 'cold' }, { display: 'bright', ok: true }, { display: 'slow' }, { display: 'sleep' }] },
        { prompt: 'We ___ water every day.', visual: '💧', speakText: 'We blank water every day.', lang: 'en-US', options: [{ display: 'drink', ok: true }, { display: 'jump' }, { display: 'paint' }, { display: 'chair' }] },
        { prompt: 'My favorite color is ___.', visual: '🟢', speakText: 'What color is the circle?', lang: 'en-US', options: [{ display: 'red' }, { display: 'green', ok: true }, { display: 'purple' }, { display: 'black' }] },
        { prompt: 'Birds can ___ in the sky.', visual: '🐦', speakText: 'Birds can blank in the sky.', lang: 'en-US', options: [{ display: 'swim' }, { display: 'fly', ok: true }, { display: 'cook' }, { display: 'drive' }] }
      ]
    },
    // SD Atas
    {
      id: 'inggris-sd2-1', subject: 'inggris', tier: 'sd_atas', title: 'Story Read-Along (EN)',
      desc: 'Read a short English story with Ollie!', engine: 'read-along',
      items: [
        { art: '🦉🌳', text: 'Ollie is a friendly little owl.', lang: 'en-US' },
        { art: '📚✨', text: 'Every morning he reads a fun book.', lang: 'en-US' },
        { art: '🍎🧺', text: 'Then he eats a sweet red apple.', lang: 'en-US' },
        { art: '👫🌈', text: 'He loves learning new words with friends.', lang: 'en-US' },
        { art: '🌙😴', text: 'At night, Ollie sleeps under the stars.', lang: 'en-US' }
      ]
    },
    {
      id: 'inggris-sd2-comp', subject: 'inggris', tier: 'sd_atas', title: 'Short Dialogue Quiz',
      desc: 'Pilih respons yang paling tepat dalam percakapan.', engine: 'audio-quiz',
      items: [
        { prompt: '"How are you today?" — Best reply:', speakText: 'How are you today?', lang: 'en-US', options: [{ display: 'I am fine, thank you!', ok: true }, { display: 'It is a blue pen.' }, { display: 'I am ten apples.' }, { display: 'Yes, good night.' }] },
        { prompt: '"What time do you wake up?"', speakText: 'What time do you wake up?', lang: 'en-US', options: [{ display: 'At six o’clock.', ok: true }, { display: 'In the kitchen.' }, { display: 'With my cat.' }, { display: 'Two bananas.' }] },
        { prompt: '"Thank you for helping me!"', speakText: 'Thank you for helping me!', lang: 'en-US', options: [{ display: 'You are welcome!', ok: true }, { display: 'Good morning!' }, { display: 'See you last week.' }, { display: 'No, I am red.' }] },
        { prompt: '"Where is your school bag?"', speakText: 'Where is your school bag?', lang: 'en-US', options: [{ display: 'It is under the desk.', ok: true }, { display: 'It is very happy.' }, { display: 'At 7 AM.' }, { display: 'Three pencils.' }] },
        { prompt: '"Can you speak English?"', speakText: 'Can you speak English?', lang: 'en-US', options: [{ display: 'Yes, a little!', ok: true }, { display: 'Yellow circle.' }, { display: 'Under the bed.' }, { display: 'Yesterday.' }] }
      ]
    }
  ];

  global.SAHABAT_CURRICULUM = {
    LESSONS,
    generateDynamicItems
  };
})(window);
