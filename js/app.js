/* Nur Bangla Web — Phase 1 (Prayer) app logic.
 *
 * Loads data/districts.json + data/hijri_months.json, renders today's
 * prayer timetable from js/prayer.js, Hijri date from js/hijri.js, and a
 * live next-prayer countdown. No external libraries, no network calls
 * beyond the local data files.
 */
(function () {
  'use strict';

  var LANGS = ['bn', 'en', 'hi'];
  var DEFAULT_LANG = 'en';
  var DEFAULT_DISTRICT = 'dhaka';

  // ---- i18n ---------------------------------------------------------------

  var I18N = {
    bn: {
      prayer: 'নামাজ', quran: 'কুরআন', hadith: 'হাদিস', dua: 'দোয়া',
      district: 'জেলা',
      gpsBtn: 'আমার অবস্থান ব্যবহার করুন (GPS)',
      gpsLocating: 'অবস্থান খুঁজছি…',
      gpsDenied: 'অবস্থান পাওয়া যায়নি। {place} দেখানো হচ্ছে।',
      gpsUnsupported: 'এই ব্রাউজারে GPS সমর্থিত নয়। {place} দেখানো হচ্ছে।',
      gpsTimeout: 'অবস্থান পেতে দেরি হচ্ছে। {place} দেখানো হচ্ছে।',
      gpsPlaceDistrict: '{name} জেলার সময়',
      gpsPlaceGps: 'আগের GPS অবস্থানের সময়',
      locationDistrict: 'জেলা',
      locationGps: 'GPS অবস্থান',
      currentWaqt: 'বর্তমান ওয়াক্ত',
      forbidden: 'নিষিদ্ধ সময়',
      until: 'পর্যন্ত',
      nextPrayer: 'পরবর্তী নামাজ',
      nextPrayerTomorrow: 'পরবর্তী নামাজ (আগামীকাল)',
      timetable: 'আজকের নামাজের সময়',
      sehriEnd: 'সেহরির শেষ সময়',
      iftar: 'ইফতার',
      sunrise: 'সূর্যোদয়',
      sunset: 'সূর্যাস্ত',
      fajr: 'ফজর', dhuhr: 'যোহর', asr: 'আসর', maghrib: 'মাগরিব', isha: 'এশা',
      fajrRakat: '২ সুন্নত, ২ ফরয',
      dhuhrRakat: '৪ সুন্নত, ৪ ফরয, ২ সুন্নত, ২ নফল',
      asrRakat: '৪ সুন্নত (গাইরে মুয়াক্কাদাহ), ৪ ফরয',
      maghribRakat: '৩ ফরয, ২ সুন্নত, ২ নফল',
      ishaRakat: '৪ ফরয, ২ সুন্নত, ২ নফল, ৩ বিতর',
      makruhSunrise: 'সূর্যোদয়', makruhZawal: 'যাওয়াল', makruhSunset: 'সূর্যাস্ত',
      makruhTitle: 'মাকরুহ সময়',
      makruhNow: 'এখন চলছে',
      method: 'হিসাব পদ্ধতি',
      asrMethod: 'আসর',
      hanafi: 'হানাফি', shafi: 'শাফেয়ী',
      footer: 'নূর বাংলা — নামাজ, কুরআন, হাদিস ও দোয়া',
      noWaqt: 'এখন কোনো ওয়াক্ত চলছে না',
      endsAt: 'শেষ',
      // Quran (Phase 2)
      dailyEyebrow: 'আজকের আয়াত',
      dailyTitle: 'নূর বাংলা আজকের আয়াত — কুরআন • {surah} • {hijri}',
      lengthLabel: 'অংশের দৈর্ঘ্য',
      fullPassage: 'পূর্ণ (বাছাই করা আয়াত)',
      shareAyah: 'শেয়ার করুন',
      shared: 'শেয়ার হয়েছে ✓',
      copied: 'কপি হয়েছে ✓',
      shareSheetTitle: 'শেয়ার করুন',
      shareSheetNote: 'WhatsApp, Facebook, X ও Telegram-এ লেখা আগে থেকে ভরা থাকবে। Messenger ও Instagram-এ লেখা কপি করে খুলবে।',
      shareSheetCopy: 'টেক্সট কপি করুন',
      shareSheetClose: 'বন্ধ করুন',
      noPassage: 'এই আয়াতের জন্য অতিরিক্ত অংশের তথ্য নেই — শুধু এই আয়াতটি দেখানো হচ্ছে।',
      partialPassage: 'অংশের {shown} / {total}টি আয়াত উপলব্ধ।',
      surahListTitle: 'সূরাসমূহ',
      surahListNote: '১৮টি সূরা — নির্বাচিত আয়াতসমূহ (সম্পূর্ণ কুরআন নয়)।',
      ayahSingular: 'আয়াত',
      ayahPlural: 'আয়াত',
      backToList: '← সূরার তালিকায় ফিরুন',
      fontSize: 'অক্ষরের আকার',
      fontSizeNames: ['ছোট', 'মাঝারি', 'বড়', 'আরও বড়', 'সবচেয়ে বড়'],
      translationEnglish: 'অনুবাদ: ইংরেজি',
      ayahsIncluded: 'অন্তর্ভুক্ত আয়াত: {n}',
      partialSurah2: 'শুধু আয়াতুল কুরসি (২:২৫৫) অন্তর্ভুক্ত',
      partialSurah67: 'প্রথম ৫টি আয়াত অন্তর্ভুক্ত',
      quranLoading: 'কুরআন লোড হচ্ছে…',
      quranLoadError: 'কুরআন লোড করা যায়নি। আবার চেষ্টা করুন।',
      // Hadith (Phase 3)
      dailyHadithEyebrow: 'আজকের হাদিস',
      dailyHadithTitle: 'নূর বাংলা আজকের হাদিস — {source} • {hijri}',
      playAudio: '▶ শুনুন',
      banglaAudio: 'বাংলা অডিও',
      pauseAudio: '⏸ থামান',
      playWholeSurah: '▶ পুরো সূরা শুনুন',
      stopWholeSurah: '⏸ থামান',
      audioLoading: 'অডিও লোড হচ্ছে…',
      audioComingSoon: 'অডিও শীঘ্রই আসছে',
      shareHadith: 'শেয়ার করুন',
      libraryTitle: 'হাদিস গ্রন্থাগার',
      libraryNote: '{books}টি কিতাব • {total}টি হাদিস',
      searchPlaceholder: 'হাদিস খুঁজুন… (নামাজ, রোজা, সবর…)',
      searchResults: '{n}টি ফলাফল',
      noResults: 'কোনো ফলাফল পাওয়া যায়নি। অন্য শব্দ দিয়ে খুঁজুন।',
      readBook: '📖 বইটি পড়ুন',
      backToLibrary: '← গ্রন্থাগারে ফিরুন',
      backToBook: '← বইয়ের তালিকায় ফিরুন',
      hadithSingular: 'হাদিস',
      hadithPlural: 'হাদিস',
      hadithNumber: 'হাদিস {n}',
      hadithLoading: 'হাদিস লোড হচ্ছে…',
      hadithLoadError: 'হাদিস লোড করা যায়নি। আবার চেষ্টা করুন।',
      topicPrayer: 'নামাজ', topicFasting: 'রোজা', topicCharity: 'সদকা',
      topicPatience: 'সবর', topicParents: 'পিতা-মাতা', topicForgiveness: 'ক্ষমা',
      topicMercy: 'রহমত', topicKnowledge: 'জ্ঞান',
      // Dua (Phase 4)
      duaLoading: 'দোয়া লোড হচ্ছে…',
      duaLoadError: 'দোয়া লোড করা যায়নি। আবার চেষ্টা করুন।',
      duaListTitle: 'দোয়াসমূহ',
      duaListNote: '{total}টি দোয়া • {cats}টি বিভাগ',
      duaSearchPlaceholder: 'দোয়া খুঁজুন… (সকাল, ভ্রমণ, রমজান…)',
      duaSearchResults: '{n}টি ফলাফল',
      duaNoResults: 'কোনো ফলাফল পাওয়া যায়নি। অন্য শব্দ দিয়ে খুঁজুন।',
      backToDuaList: '← দোয়ার তালিকায় ফিরুন',
      shareDua: 'শেয়ার করুন',
      duaSingular: 'দোয়া',
      duaPlural: 'দোয়া',
      benefitLabel: 'ফজিলত',
      translationLabel: 'অনুবাদ',
      transliterationLabel: 'উচ্চারণ',
      arabicLabel: 'আরবি',
      whenLabel: 'কখন পড়বেন',
      howLabel: 'কীভাবে করবেন',
      referenceLabel: 'সূত্র',
      // Quran audio (Fix 1) + desktop side panel (Fix 2) + prayer guides (Fix 3)
      quranReciter: 'তিলাওয়াত: মিশারী রশিদ আল-আফাসী',
      sideToday: 'আজ এক নজরে',
      quickLinks: 'দ্রুত লিংক',
      howToPray: 'কীভাবে পড়বেন',
      guideRakat: 'রাকাত',
      guideSteps: 'ধাপসমূহ',
      guideSurahs: 'গুরুত্বপূর্ণ সূরা ও দোয়া',
      guideNote: 'লক্ষ্য করুন',
      guideClose: 'বন্ধ করুন',
      guideBefore: 'শুরু করার আগে',
      guideWudu: 'ওযু — পবিত্রতা',
      guideNiyyah: 'নিয়ত',
      guideLesson: 'ধাপে ধাপে নামাজ',
      guideStructure: 'রাকাতের গঠন',
      guideMistakes: 'সাধারণ ভুলগুলো',
      guideMan: 'পুরুষ',
      guideWoman: 'মহিলা',
      guideGender: 'পুরুষ / মহিলা',
      guideForWomen: 'মহিলাদের জন্য',
      pos_qiyam: 'দাঁড়ানো (কিয়াম)',
      pos_takbir: 'তাকবীর',
      pos_ruku: 'রুকু',
      pos_qawmah: 'কওমা',
      pos_sujud: 'সিজদা',
      pos_jalsa: 'জলসা',
      pos_tashahhud: 'তাশাহহুদ',
      pos_salam: 'সালাম'
    },
    en: {
      prayer: 'Prayer', quran: 'Quran', hadith: 'Hadith', dua: 'Dua',
      district: 'District',
      gpsBtn: 'Use my location (GPS)',
      gpsLocating: 'Locating…',
      gpsDenied: 'Location unavailable. Showing {place}.',
      gpsUnsupported: 'GPS is not supported in this browser. Showing {place}.',
      gpsTimeout: 'Location request timed out. Showing {place}.',
      gpsPlaceDistrict: '{name} district times',
      gpsPlaceGps: 'your previous GPS location times',
      locationDistrict: 'District',
      locationGps: 'GPS location',
      currentWaqt: 'Current Waqt',
      forbidden: 'Forbidden Time',
      until: 'Until',
      nextPrayer: 'Next Prayer',
      nextPrayerTomorrow: 'Next Prayer (Tomorrow)',
      timetable: "Today's Prayer Times",
      sehriEnd: 'Sehri Ends',
      iftar: 'Iftar',
      sunrise: 'Sunrise',
      sunset: 'Sunset',
      fajr: 'Fajr', dhuhr: 'Dhuhr', asr: 'Asr', maghrib: 'Maghrib', isha: 'Isha',
      fajrRakat: '2 Sunnah, 2 Fard',
      dhuhrRakat: '4 Sunnah, 4 Fard, 2 Sunnah, 2 Nafl',
      asrRakat: "4 Sunnah (Ghair Mu'akkadah), 4 Fard",
      maghribRakat: '3 Fard, 2 Sunnah, 2 Nafl',
      ishaRakat: '4 Fard, 2 Sunnah, 2 Nafl, 3 Witr',
      makruhSunrise: 'Sunrise', makruhZawal: 'Zawal', makruhSunset: 'Sunset',
      makruhTitle: 'Makruh times',
      makruhNow: 'running now',
      method: 'Method',
      asrMethod: 'Asr',
      hanafi: 'Hanafi', shafi: "Shafi'i",
      footer: 'Nur Bangla — Prayer, Quran, Hadith & Dua',
      noWaqt: 'No waqt is in progress right now',
      endsAt: 'Ends',
      // Quran (Phase 2)
      dailyEyebrow: "Today's Ayah",
      dailyTitle: "Nur Bangla Today's Ayah — Quran • {surah} • {hijri}",
      lengthLabel: 'Passage length',
      fullPassage: 'Full (selected ayahs)',
      shareAyah: 'Share',
      shared: 'Shared ✓',
      copied: 'Copied ✓',
      shareSheetTitle: 'Share',
      shareSheetNote: 'Text is prefilled for WhatsApp, Facebook, X and Telegram. For Messenger and Instagram the text is copied and the site opens.',
      shareSheetCopy: 'Copy text',
      shareSheetClose: 'Close',
      noPassage: 'No additional passage ayahs are available for this ayah — showing this ayah only.',
      partialPassage: 'Only {shown} of {total} passage ayahs available.',
      surahListTitle: 'Surahs',
      surahListNote: '18 surahs — selected ayahs only (not the full Quran).',
      ayahSingular: 'ayah',
      ayahPlural: 'ayahs',
      backToList: '← Back to surah list',
      fontSize: 'Font size',
      fontSizeNames: ['Small', 'Medium', 'Large', 'Extra large', 'Largest'],
      translationEnglish: 'Translation: English',
      ayahsIncluded: 'Ayahs included: {n}',
      partialSurah2: 'Ayat al-Kursi only (2:255) included',
      partialSurah67: 'First 5 ayahs included',
      quranLoading: 'Loading Quran…',
      quranLoadError: 'Could not load the Quran data. Please try again.',
      // Hadith (Phase 3)
      dailyHadithEyebrow: "Today's Hadith",
      dailyHadithTitle: "Nur Bangla Today's Hadith — {source} • {hijri}",
      playAudio: '▶ Listen',
      banglaAudio: 'Bangla audio',
      pauseAudio: '⏸ Pause',
      playWholeSurah: '▶ Listen to whole Surah',
      stopWholeSurah: '⏸ Stop',
      audioLoading: 'Loading audio…',
      audioComingSoon: 'Audio coming soon',
      shareHadith: 'Share',
      libraryTitle: 'Hadith Library',
      libraryNote: '{books} books • {total} hadiths',
      searchPlaceholder: 'Search hadiths… (prayer, fasting, patience…)',
      searchResults: '{n} results',
      noResults: 'No results found. Try another word.',
      readBook: '📖 Read Book',
      backToLibrary: '← Back to library',
      backToBook: '← Back to book list',
      hadithSingular: 'hadith',
      hadithPlural: 'hadiths',
      hadithNumber: 'Hadith {n}',
      hadithLoading: 'Loading hadiths…',
      hadithLoadError: 'Could not load the hadiths. Please try again.',
      topicPrayer: 'Prayer', topicFasting: 'Fasting', topicCharity: 'Charity',
      topicPatience: 'Patience', topicParents: 'Parents', topicForgiveness: 'Forgiveness',
      topicMercy: 'Mercy', topicKnowledge: 'Knowledge',
      // Dua (Phase 4)
      duaLoading: 'Loading duas…',
      duaLoadError: 'Could not load the duas. Please try again.',
      duaListTitle: 'Duas',
      duaListNote: '{total} duas • {cats} categories',
      duaSearchPlaceholder: 'Search duas… (morning, travel, Ramadan…)',
      duaSearchResults: '{n} results',
      duaNoResults: 'No results found. Try another word.',
      backToDuaList: '← Back to dua list',
      shareDua: 'Share',
      duaSingular: 'dua',
      duaPlural: 'duas',
      benefitLabel: 'Benefit',
      translationLabel: 'Translation',
      transliterationLabel: 'Transliteration',
      arabicLabel: 'Arabic',
      whenLabel: 'When to Read',
      howLabel: 'How to Do',
      referenceLabel: 'Source',
      // Quran audio (Fix 1) + desktop side panel (Fix 2) + prayer guides (Fix 3)
      quranReciter: 'Recitation: Mishary Rashid Alafasy',
      sideToday: 'Today at a Glance',
      quickLinks: 'Quick Links',
      howToPray: 'How to pray',
      guideRakat: 'Rakats',
      guideSteps: 'Steps',
      guideSurahs: 'Key surahs & duas',
      guideNote: 'Note',
      guideClose: 'Close',
      guideBefore: 'Before you start',
      guideWudu: 'Wudu — getting pure',
      guideNiyyah: 'Niyyah — intention',
      guideLesson: 'Prayer, step by step',
      guideStructure: 'How the rakats fit together',
      guideMistakes: 'Common mistakes to avoid',
      guideMan: 'Man',
      guideWoman: 'Woman',
      guideGender: 'Man / Woman',
      guideForWomen: 'For women',
      pos_qiyam: 'Standing (Qiyam)',
      pos_takbir: 'Takbir',
      pos_ruku: 'Ruku (bowing)',
      pos_qawmah: 'Qawmah (standing up)',
      pos_sujud: 'Sujud (prostration)',
      pos_jalsa: 'Jalsa (sitting between sujuds)',
      pos_tashahhud: 'Tashahhud (sitting)',
      pos_salam: 'Salam'
    },
    hi: {
      prayer: 'नमाज़', quran: 'क़ुरआन', hadith: 'हदीस', dua: 'दुआ',
      district: 'ज़िला',
      gpsBtn: 'मेरी लोकेशन उपयोग करें (GPS)',
      gpsLocating: 'लोकेशन खोजी जा रही है…',
      gpsDenied: 'लोकेशन उपलब्ध नहीं है। {place} दिखाया जा रहा है।',
      gpsUnsupported: 'इस ब्राउज़र में GPS समर्थित नहीं है। {place} दिखाया जा रहा है।',
      gpsTimeout: 'लोकेशन अनुरोध का समय समाप्त हो गया। {place} दिखाया जा रहा है।',
      gpsPlaceDistrict: '{name} ज़िले का समय',
      gpsPlaceGps: 'पिछली GPS लोकेशन का समय',
      locationDistrict: 'ज़िला',
      locationGps: 'GPS लोकेशन',
      currentWaqt: 'वर्तमान वक़्त',
      forbidden: 'निषिद्ध समय',
      until: 'तक',
      nextPrayer: 'अगली नमाज़',
      nextPrayerTomorrow: 'अगली नमाज़ (कल)',
      timetable: 'आज की नमाज़ का समय',
      sehriEnd: 'सेहरी समाप्त',
      iftar: 'इफ़्तार',
      sunrise: 'सूर्योदय',
      sunset: 'सूर्यास्त',
      fajr: 'फ़ज्र', dhuhr: 'ज़ुहर', asr: 'अस्र', maghrib: 'मग़रिब', isha: 'इशा',
      fajrRakat: '२ सुन्नत, २ फ़र्ज़',
      dhuhrRakat: '४ सुन्नत, ४ फ़र्ज़, २ सुन्नत, २ नफ़्ल',
      asrRakat: '४ सुन्नत (ग़ैर मुअक्कदा), ४ फ़र्ज़',
      maghribRakat: '३ फ़र्ज़, २ सुन्नत, २ नफ़्ल',
      ishaRakat: '४ फ़र्ज़, २ सुन्नत, २ नफ़्ल, ३ वित्र',
      makruhSunrise: 'सूर्योदय', makruhZawal: 'ज़वाल', makruhSunset: 'सूर्यास्त',
      makruhTitle: 'मकरूह समय',
      makruhNow: 'अभी चल रहा है',
      method: 'विधि',
      asrMethod: 'अस्र',
      hanafi: 'हनफ़ी', shafi: "शाफ़ई",
      footer: 'नूर बांग्ला — नमाज़, क़ुरआन, हदीस और दुआ',
      noWaqt: 'अभी कोई वक़्त नहीं चल रहा है',
      endsAt: 'समाप्त',
      // Quran (Phase 2)
      dailyEyebrow: 'आज की आयत',
      dailyTitle: 'नूर बांग्ला आज की आयत — क़ुरआन • {surah} • {hijri}',
      lengthLabel: 'अंश की लंबाई',
      fullPassage: 'पूर्ण (चयनित आयतें)',
      shareAyah: 'शेयर करें',
      shared: 'शेयर हो गया ✓',
      copied: 'कॉपी हो गया ✓',
      shareSheetTitle: 'शेयर करें',
      shareSheetNote: 'WhatsApp, Facebook, X और Telegram में टेक्स्ट पहले से भरा होगा। Messenger और Instagram के लिए टेक्स्ट कॉपी होकर साइट खुलेगी।',
      shareSheetCopy: 'टेक्स्ट कॉपी करें',
      shareSheetClose: 'बंद करें',
      noPassage: 'इस आयत के लिए अतिरिक्त अंश उपलब्ध नहीं है — केवल यह आयत दिखाई जा रही है।',
      partialPassage: 'अंश की केवल {shown} / {total} आयतें उपलब्ध हैं।',
      surahListTitle: 'सूरहें',
      surahListNote: '१८ सूरहें — चुनिंदा आयतें ही (पूरा क़ुरआन नहीं)।',
      ayahSingular: 'आयत',
      ayahPlural: 'आयतें',
      backToList: '← सूरह सूची पर वापस जाएँ',
      fontSize: 'अक्षर का आकार',
      fontSizeNames: ['छोटा', 'मध्यम', 'बड़ा', 'और बड़ा', 'सबसे बड़ा'],
      translationEnglish: 'अनुवाद: अंग्रेज़ी',
      ayahsIncluded: 'शामिल आयतें: {n}',
      partialSurah2: 'केवल आयतुल कुर्सी (२:२५५) शामिल है',
      partialSurah67: 'पहली ५ आयतें शामिल हैं',
      quranLoading: 'क़ुरआन लोड हो रहा है…',
      quranLoadError: 'क़ुरआन लोड नहीं हो सका। कृपया पुनः प्रयास करें।',
      // Hadith (Phase 3)
      dailyHadithEyebrow: 'आज की हदीस',
      dailyHadithTitle: 'नूर बांग्ला आज की हदीस — {source} • {hijri}',
      playAudio: '▶ सुनें',
      banglaAudio: 'बांग्ला ऑडियो',
      pauseAudio: '⏸ रोकें',
      playWholeSurah: '▶ पूरी सूरह सुनें',
      stopWholeSurah: '⏸ रोकें',
      audioLoading: 'ऑडियो लोड हो रहा है…',
      audioComingSoon: 'ऑडियो जल्द आ रहा है',
      shareHadith: 'शेयर करें',
      libraryTitle: 'हदीस पुस्तकालय',
      libraryNote: '{books} किताबें • {total} हदीसें',
      searchPlaceholder: 'हदीस खोजें… (नमाज़, रोज़ा, सब्र…)',
      searchResults: '{n} परिणाम',
      noResults: 'कोई परिणाम नहीं मिला। दूसरा शब्द आज़माएँ।',
      readBook: '📖 किताब पढ़ें',
      backToLibrary: '← पुस्तकालय पर वापस जाएँ',
      backToBook: '← किताब की सूची पर वापस जाएँ',
      hadithSingular: 'हदीस',
      hadithPlural: 'हदीसें',
      hadithNumber: 'हदीस {n}',
      hadithLoading: 'हदीस लोड हो रहा है…',
      hadithLoadError: 'हदीस लोड नहीं हो सका। कृपया पुनः प्रयास करें।',
      topicPrayer: 'नमाज़', topicFasting: 'रोज़ा', topicCharity: 'सदक़ा',
      topicPatience: 'सब्र', topicParents: 'माता-पिता', topicForgiveness: 'माफ़ी',
      topicMercy: 'रहमत', topicKnowledge: 'इल्म',
      // Dua (Phase 4)
      duaLoading: 'दुआएँ लोड हो रही हैं…',
      duaLoadError: 'दुआएँ लोड नहीं हो सकीं। कृपया पुनः प्रयास करें।',
      duaListTitle: 'दुआएँ',
      duaListNote: '{total} दुआएँ • {cats} श्रेणियाँ',
      duaSearchPlaceholder: 'दुआ खोजें… (सुबह, सफ़र, रमज़ान…)',
      duaSearchResults: '{n} परिणाम',
      duaNoResults: 'कोई परिणाम नहीं मिला। दूसरा शब्द आज़माएँ।',
      backToDuaList: '← दुआ सूची पर वापस जाएँ',
      shareDua: 'शेयर करें',
      duaSingular: 'दुआ',
      duaPlural: 'दुआएँ',
      benefitLabel: 'फ़ज़ीलत',
      translationLabel: 'अनुवाद',
      transliterationLabel: 'उच्चारण',
      arabicLabel: 'अरबी',
      whenLabel: 'कब पढ़ें',
      howLabel: 'कैसे करें',
      referenceLabel: 'संदर्भ',
      // Quran audio (Fix 1) + desktop side panel (Fix 2) + prayer guides (Fix 3)
      quranReciter: 'तिलावत: मिशारी रशीद अल-अफ़ासी',
      sideToday: 'आज एक नज़र में',
      quickLinks: 'त्वरित लिंक',
      howToPray: 'कैसे पढ़ें',
      guideRakat: 'रकअतें',
      guideSteps: 'चरण',
      guideSurahs: 'महत्वपूर्ण सूरहें व दुआएँ',
      guideNote: 'ध्यान दें',
      guideClose: 'बंद करें',
      guideBefore: 'शुरू करने से पहले',
      guideWudu: 'वुज़ू — पाक होना',
      guideNiyyah: 'निय्यत',
      guideLesson: 'क़दम-दर-क़दम नमाज़',
      guideStructure: 'रकअतों की तरतीब',
      guideMistakes: 'आम ग़लतियों से बचें',
      guideMan: 'पुरुष',
      guideWoman: 'महिला',
      guideGender: 'पुरुष / महिला',
      guideForWomen: 'महिलाओं के लिए',
      pos_qiyam: 'खड़ा होना (क़ियाम)',
      pos_takbir: 'तकबीर',
      pos_ruku: 'रुकू',
      pos_qawmah: 'क़ौमा',
      pos_sujud: 'सजदा',
      pos_jalsa: 'जलसा',
      pos_tashahhud: 'तशह्हुद',
      pos_salam: 'सलाम'
    }
  };

  // ---- Prayer guides — beginner step-by-step lessons (expanded) ---------
  // Hanafi practice. Recitations are shared (Arabic + Latin transliteration
  // + meaning in the UI language); the lesson steps reference them by id.
  // Illustrations are hand-coded inline SVG line art (no faces), one per
  // prayer position, with a man and a woman variant.

  var GUIDE_SAY = {
    takbir: {
      ar: 'اللهُ أَكْبَر',
      tr: 'Allahu Akbar',
      mean: { bn: 'আল্লাহ সবচেয়ে বড়।', en: 'Allah is the Greatest.', hi: 'अल्लाह सबसे बड़ा है।' }
    },
    sana: {
      ar: 'سُبْحَانَكَ اللَّهُمَّ وَبِحَمْدِكَ وَتَبَارَكَ اسْمُكَ وَتَعَالَى جَدُّكَ وَلَا إِلَهَ غَيْرُكَ',
      tr: "Subhanaka Allahumma wa bihamdika, wa tabarakasmuka, wa ta'ala jadduka, wa la ilaha ghayruk.",
      mean: { bn: 'হে আল্লাহ, তুমি পবিত্র এবং প্রশংসিত। তোমার নাম বরকতময়, তোমার মর্যাদা সুউচ্চ, আর তুমি ছাড়া কোনো ইলাহ নেই।', en: 'Glory be to You, O Allah, and praise be to You. Blessed is Your name, exalted is Your majesty, and there is no god besides You.', hi: 'ऐ अल्लाह, तू पाक है और तेरी ही तारीफ़ है। तेरा नाम बरकत वाला है, तेरी शान बहुत ऊँची है, और तेरे सिवा कोई माबूद नहीं।' }
    },
    fatiha: {
      ar: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ\nالْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ\nالرَّحْمَٰنِ الرَّحِيمِ\nمَالِكِ يَوْمِ الدِّينِ\nإِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ\nاهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ\nصِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ',
      tr: "Bismillahir Rahmanir Rahim\nAlhamdu lillahi Rabbil 'alamin\nAr-Rahmanir Rahim\nMaliki yawmid-Din\nIyyaka na'budu wa iyyaka nasta'in\nIhdinas-siratal mustaqim\nSiratal ladhina an'amta 'alayhim, ghayril maghdubi 'alayhim wa lad-dallin",
      mean: { bn: 'পরম করুণাময় ও অসীম দয়ালু আল্লাহর নামে। সমস্ত প্রশংসা আল্লাহর, যিনি সকল জগতের প্রতিপালক। পরম করুণাময়, অসীম দয়ালু। বিচার দিনের মালিক। আমরা শুধু তোমারই ইবাদত করি এবং শুধু তোমারই কাছে সাহায্য চাই। আমাদের সরল পথ দেখাও — তাদের পথ, যাদের তুমি অনুগ্রহ করেছ; যাদের উপর তোমার ক্রোধ নেমেছে তাদের নয়, আর পথভ্রষ্টদেরও নয়।', en: 'In the name of Allah, the Most Gracious, the Most Merciful. All praise is for Allah, Lord of all the worlds. The Most Gracious, the Most Merciful. Master of the Day of Judgement. You alone we worship, and You alone we ask for help. Guide us to the straight path — the path of those You have blessed, not of those who earned Your anger, nor of those who went astray.', hi: 'परम दयालु और अत्यंत कृपालु अल्लाह के नाम से। सारी प्रशंसा अल्लाह के लिए है, जो सारे जगतों का पालनहार है। परम दयालु, अत्यंत कृपालु। न्याय के दिन का मालिक। हम केवल तेरी ही इबादत करते हैं और केवल तुझसे ही मदद माँगते हैं। हमें सीधे रास्ते पर चला — उन लोगों का रास्ता जिन पर तूने कृपा की; उन पर नहीं जिन पर तेरा क्रोध हुआ, और न ही भटके हुओं पर।' }
    },
    ikhlas: {
      ar: 'قُلْ هُوَ اللَّهُ أَحَدٌ\nاللَّهُ الصَّمَدُ\nلَمْ يَلِدْ وَلَمْ يُولَدْ\nوَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ',
      tr: 'Qul huwallahu ahad\nAllahus-Samad\nLam yalid wa lam yulad\nWa lam yakul lahu kufuwan ahad',
      mean: { bn: 'বলুন: তিনি আল্লাহ, এক ও অদ্বিতীয়। আল্লাহ অমুখাপেক্ষী। তিনি কাউকে জন্ম দেননি, তাঁকেও জন্ম দেওয়া হয়নি। আর তাঁর সমকক্ষ কেউ নেই।', en: 'Say: He is Allah, the One. Allah, the Eternal Refuge. He neither begets nor is born. And there is none equal to Him.', hi: 'कहो: वह अल्लाह है, एक। अल्लाह बेनियाज़ है। न वह किसी का बाप है और न वह किसी का बेटा। और उसके बराबर कोई नहीं।' }
    },
    ruku: {
      ar: 'سُبْحَانَ رَبِّيَ الْعَظِيمِ',
      tr: "Subhana Rabbiyal 'Azeem",
      mean: { bn: 'আমার মহান প্রতিপালক কতই না পবিত্র!', en: 'How perfect is my Lord, the Supreme!', hi: 'मेरा परवरदिगार, जो सबसे बड़ा है, कितना पाक है!' }
    },
    qawmah1: {
      ar: 'سَمِعَ اللهُ لِمَنْ حَمِدَهُ',
      tr: "Sami' Allahu liman hamidah",
      mean: { bn: 'আল্লাহ শোনেন যে তাঁর প্রশংসা করে।', en: 'Allah hears the one who praises Him.', hi: 'अल्लाह उसकी सुनता है जो उसकी तारीफ़ करता है।' }
    },
    qawmah2: {
      ar: 'رَبَّنَا لَكَ الْحَمْدُ',
      tr: 'Rabbana lakal hamd',
      mean: { bn: 'হে আমাদের প্রতিপালক, সব প্রশংসা তোমারই।', en: 'Our Lord, all praise is for You.', hi: 'ऐ हमारे रब, सारी तारीफ़ तेरे ही लिए है।' }
    },
    sujud: {
      ar: 'سُبْحَانَ رَبِّيَ الْأَعْلَى',
      tr: "Subhana Rabbiyal A'la",
      mean: { bn: 'আমার সর্বোচ্চ প্রতিপালক কতই না পবিত্র!', en: 'How perfect is my Lord, the Most High!', hi: 'मेरा परवरदिगार, जो सबसे बुलंद है, कितना पाक है!' }
    },
    jalsa: {
      ar: 'رَبِّ اغْفِرْ لِي',
      tr: 'Rabbighfirli',
      mean: { bn: 'হে আমার প্রতিপালক, আমাকে ক্ষমা করো।', en: 'My Lord, forgive me.', hi: 'ऐ मेरे रब, मुझे माफ़ कर।' }
    },
    tashahhud: {
      ar: 'التَّحِيَّاتُ لِلَّهِ وَالصَّلَوَاتُ وَالطَّيِّبَاتُ، السَّلَامُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ، السَّلَامُ عَلَيْنَا وَعَلَى عِبَادِ اللَّهِ الصَّالِحِينَ، أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ',
      tr: "At-tahiyyatu lillahi was-salawatu wat-tayyibat. As-salamu 'alayka ayyuhan-nabiyyu wa rahmatullahi wa barakatuh. As-salamu 'alayna wa 'ala 'ibadillahis-salihin. Ashhadu an la ilaha illallah, wa ashhadu anna Muhammadan 'abduhu wa rasuluh.",
      mean: { bn: 'সব সম্মান, নামাজ ও পবিত্র কথা আল্লাহরই জন্য। হে নবী, আপনার উপর শান্তি, আল্লাহর রহমত ও বরকত বর্ষিত হোক। আমাদের উপর ও আল্লাহর নেক বান্দাদের উপর শান্তি বর্ষিত হোক। আমি সাক্ষ্য দিচ্ছি, আল্লাহ ছাড়া কোনো ইলাহ নেই, এবং আমি সাক্ষ্য দিচ্ছি মুহাম্মদ (সা.) আল্লাহর বান্দা ও রাসুল।', en: 'All greetings, prayers and good words belong to Allah. Peace be upon you, O Prophet, and the mercy of Allah and His blessings. Peace be upon us and upon the righteous servants of Allah. I bear witness that there is no god but Allah, and I bear witness that Muhammad is His servant and Messenger.', hi: 'सारी इज़्ज़त, नमाज़ें और पाक बातें अल्लाह ही के लिए हैं। ऐ नबी, आप पर सलाम, अल्लाह की रहमत और बरकतें हों। हम पर और अल्लाह के नेक बंदों पर सलाम हो। मैं गवाही देता हूँ कि अल्लाह के सिवा कोई माबूद नहीं, और मैं गवाही देता हूँ कि मुहम्मद अल्लाह के बंदे और रसूल हैं।' }
    },
    darud: {
      ar: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ، اللَّهُمَّ بَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ كَمَا بَارَكْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ',
      tr: "Allahumma salli 'ala Muhammadin wa 'ala ali Muhammadin, kama sallayta 'ala Ibrahima wa 'ala ali Ibrahima, innaka Hamidun Majid. Allahumma barik 'ala Muhammadin wa 'ala ali Muhammadin, kama barakta 'ala Ibrahima wa 'ala ali Ibrahima, innaka Hamidun Majid.",
      mean: { bn: 'হে আল্লাহ, মুহাম্মদ (সা.) ও তাঁর পরিবারের উপর রহমত বর্ষণ করুন, যেমন আপনি ইবরাহিম (আ.) ও তাঁর পরিবারের উপর রহমত বর্ষণ করেছিলেন। নিশ্চয়ই আপনি প্রশংসিত ও মহিমান্বিত। হে আল্লাহ, মুহাম্মদ (সা.) ও তাঁর পরিবারকে বরকত দিন, যেমন আপনি ইবরাহিম (আ.) ও তাঁর পরিবারকে বরকত দিয়েছিলেন। নিশ্চয়ই আপনি প্রশংসিত ও মহিমান্বিত।', en: 'O Allah, bless Muhammad and the family of Muhammad as You blessed Ibrahim and the family of Ibrahim. Indeed, You are Praiseworthy and Glorious. O Allah, favour Muhammad and the family of Muhammad as You favoured Ibrahim and the family of Ibrahim. Indeed, You are Praiseworthy and Glorious.', hi: 'ऐ अल्लाह, मुहम्मद और उनके घराने पर रहमत नाज़िल कर, जैसे तूने इब्राहीम और उनके घराने पर रहमत नाज़िल की। बेशक तू तारीफ़ के लायक और बुज़ुर्गी वाला है। ऐ अल्लाह, मुहम्मद और उनके घराने को बरकत दे, जैसे तूने इब्राहीम और उनके घराने को बरकत दी। बेशक तू तारीफ़ के लायक और बुज़ुर्गी वाला है।' }
    },
    duaSalam: {
      ar: 'اللَّهُمَّ إِنِّي ظَلَمْتُ نَفْسِي ظُلْمًا كَثِيرًا وَلَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ فَاغْفِرْ لِي مَغْفِرَةً مِنْ عِنْدِكَ وَارْحَمْنِي إِنَّكَ أَنْتَ الْغَفُورُ الرَّحِيمُ',
      tr: "Allahumma inni zalamtu nafsi zulman kathira, wa la yaghfirudh-dhunuba illa Anta, faghfirli maghfiratan min 'indika, warhamni, innaka Antal Ghafurur Rahim.",
      mean: { bn: 'হে আল্লাহ, আমি নিজের উপর অনেক জুলুম করেছি, আর তুমি ছাড়া গুনাহ ক্ষমা করার কেউ নেই। তাই তোমার পক্ষ থেকে আমাকে ক্ষমা করো ও আমার উপর রহম করো। নিশ্চয়ই তুমি ক্ষমাশীল, দয়ালু।', en: 'O Allah, I have wronged myself greatly, and no one forgives sins except You. So forgive me with a forgiveness from You, and have mercy on me. Indeed, You are the Most Forgiving, the Most Merciful.', hi: 'ऐ अल्लाह, मैंने अपने ऊपर बहुत ज़ुल्म किया है, और तेरे सिवा गुनाहों को कोई माफ़ नहीं करता। इसलिए अपनी तरफ़ से मुझे माफ़ कर और मुझ पर रहम कर। बेशक तू बहुत माफ़ करने वाला, बहुत रहम करने वाला है।' }
    },
    salam: {
      ar: 'السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللهِ',
      tr: "As-salamu 'alaykum wa rahmatullah",
      mean: { bn: 'আপনাদের উপর শান্তি ও আল্লাহর রহমত বর্ষিত হোক।', en: 'Peace and the mercy of Allah be upon you.', hi: 'तुम पर सलाम और अल्लाह की रहमत हो।' }
    },
    qunut: {
      ar: 'اللَّهُمَّ إِنَّا نَسْتَعِينُكَ وَنَسْتَغْفِرُكَ وَنُؤْمِنُ بِكَ وَنَتَوَكَّلُ عَلَيْكَ وَنُثْنِي عَلَيْكَ الْخَيْرَ وَنَشْكُرُكَ وَلَا نَكْفُرُكَ وَنَخْلَعُ وَنَتْرُكُ مَنْ يَفْجُرُكَ، اللَّهُمَّ إِيَّاكَ نَعْبُدُ وَلَكَ نُصَلِّي وَنَسْجُدُ وَإِلَيْكَ نَسْعَى وَنَحْفِدُ وَنَرْجُو رَحْمَتَكَ وَنَخْشَى عَذَابَكَ إِنَّ عَذَابَكَ بِالْكُفَّارِ مُلْحِقٌ',
      tr: "Allahumma inna nasta'inuka wa nastaghfiruka wa nu'minu bika wa natawakkalu 'alayka wa nuthni 'alaykal khayra wa nashkuruka wa la nakfuruka wa nakhla'u wa natruku man yafjuruka. Allahumma iyyaka na'budu wa laka nusalli wa nasjudu wa ilayka nas'a wa nahfidu wa narju rahmataka wa nakhsha 'adhabaka, inna 'adhabaka bil-kuffari mulhiq.",
      mean: { bn: 'হে আল্লাহ, আমরা তোমার সাহায্য চাই, তোমার কাছে ক্ষমা চাই, তোমার উপর ঈমান আনি, তোমার উপর ভরসা করি, তোমার ভালো প্রশংসা করি, তোমার শুকরিয়া আদায় করি এবং তোমার অকৃতজ্ঞ হই না। যে তোমার অবাধ্য হয় তাকে আমরা ত্যাগ করি। হে আল্লাহ, শুধু তোমারই ইবাদত করি, তোমার জন্যই নামাজ পড়ি ও সিজদা করি, তোমার দিকেই ছুটে যাই ও সেবায় লেগে থাকি, তোমার রহমতের আশা করি ও তোমার শাস্তিকে ভয় করি। নিশ্চয়ই তোমার শাস্তি কাফেরদের পাকড়াও করবে।', en: 'O Allah, we seek Your help, ask Your forgiveness, believe in You, rely on You, praise You for all good, thank You and are not ungrateful to You. We cast off and leave whoever disobeys You. O Allah, You alone we worship, to You we pray and prostrate, to You we hasten and serve, hoping for Your mercy and fearing Your punishment. Indeed, Your punishment will overtake the disbelievers.', hi: 'ऐ अल्लाह, हम तुझसे मदद माँगते हैं, तुझसे माफ़ी माँगते हैं, तुझ पर ईमान लाते हैं, तुझ पर भरोसा करते हैं, तेरी भलाई की तारीफ़ करते हैं, तेरा शुक्र अदा करते हैं और तेरी नाशुक्री नहीं करते। जो तेरी नाफ़रमानी करे उसे हम छोड़ देते हैं। ऐ अल्लाह, हम केवल तेरी ही इबादत करते हैं, तेरे ही लिए नमाज़ पढ़ते और सजदा करते हैं, तेरी ही तरफ़ दौड़ते और तेरी ही ख़िदमत में लगे रहते हैं, तेरी रहमत की उम्मीद करते हैं और तेरे अज़ाब से डरते हैं। बेशक तेरा अज़ाब काफ़िरों को पकड़ेगा।' }
    }
  };

  // Wudu in order + note, and niyyah ({prayer} is replaced with the prayer name).
  var GUIDE_WUDU = {
    bn: [
      'দুই হাত কবজি পর্যন্ত ৩ বার ধুয়ে নিন।',
      '৩ বার কুলি করুন ও নাকে পানি দিয়ে পরিষ্কার করুন।',
      'পুরো মুখ ৩ বার ধুয়ে নিন।',
      'দুই হাত কনুইসহ ৩ বার ধুয়ে নিন।',
      'ভেজা হাতে মাথা মাসেহ করুন ও কান মুছে নিন।',
      'দুই পা গোড়ালিসহ ৩ বার ধুয়ে নিন।'
    ],
    en: [
      'Wash both hands up to the wrists 3 times.',
      'Rinse the mouth 3 times and clean the nose with water 3 times.',
      'Wash the whole face 3 times.',
      'Wash both arms up to and including the elbows 3 times.',
      'Wipe the head (masah) with wet hands and wipe the ears.',
      'Wash both feet up to and including the ankles 3 times.'
    ],
    hi: [
      'दोनों हाथ कलाई तक ३ बार धोएँ।',
      '३ बार कुल्ली करें और नाक में पानी डालकर साफ़ करें।',
      'पूरा चेहरा ३ बार धोएँ।',
      'दोनों हाथ कोहनियों समेत ३ बार धोएँ।',
      'गीले हाथों से सिर का मसह करें और कान साफ़ करें।',
      'दोनों पैर टखनों समेत ३ बार धोएँ।'
    ]
  };

  var GUIDE_WUDU_NOTE = {
    bn: 'শুরুতে "বিসমিল্লাহ" বলা সুন্নত। প্রতিটি অঙ্গ ৩ বার ধোয়া সুন্নত; ১ বার ধুলেও ওযু হয়ে যায়।',
    en: 'Saying "Bismillah" at the start is Sunnah. Washing each part 3 times is Sunnah; washing once is enough for wudu to be valid.',
    hi: 'शुरू में "बिस्मिल्लाह" कहना सुन्नत है। हर हिस्सा ३ बार धोना सुन्नत है; १ बार धोने से भी वुज़ू हो जाता है।'
  };

  var GUIDE_NIYYAH = {
    bn: 'পরিষ্কার জায়গায় কিবলার (মক্কার) দিকে মুখ করে সোজা হয়ে দাঁড়ান। মনে মনে নিয়ত করুন — যেমন: "আমি {prayer}-এর ফরয নামাজ পড়ছি, শুধু আল্লাহর জন্য।" নিয়ত মুখে বলা জরুরি নয়; মনের ইচ্ছাই আসল নিয়ত। পুরুষেরা নাভি থেকে হাঁটু পর্যন্ত এবং মহিলারা মুখ ও হাতের কবজি ছাড়া পুরো শরীর ঢেকে নামাজ পড়বেন।',
    en: 'Stand straight facing the Qibla (towards Makkah) on a clean spot. Make niyyah in your heart — for example: "I intend to pray the Fard prayer of {prayer}, for Allah alone." You do not have to say it aloud; the intention in the heart is the real niyyah. Men must cover from the navel to the knees, and women must cover the whole body except the face and hands.',
    hi: 'साफ़ जगह पर क़िबला (मक्का) की ओर मुँह करके सीधे खड़े हों। दिल में निय्यत करें — जैसे: "मैं {prayer} की फ़र्ज़ नमाज़ पढ़ रहा हूँ, सिर्फ़ अल्लाह के लिए।" इसे ज़बान से कहना ज़रूरी नहीं; दिल का इरादा ही असली निय्यत है। पुरुष नाभि से घुटनों तक और महिलाएँ चेहरे और हाथों के अलावा पूरा शरीर ढककर नमाज़ पढ़ें।'
  };

  // The lesson: one numbered step per action. `pos` picks the illustration
  // (null = no picture); `say` lists recitation ids shown as cards;
  // `woman` is shown only when the woman illustrations are selected.
  var GUIDE_LESSON = [
    {
      pos: 'takbir',
      title: { bn: 'তাকবীর — হাত বাঁধা', en: 'Takbir — folding the hands', hi: 'तकबीर — हाथ बाँधना' },
      body: { bn: 'কিবলার দিকে সোজা হয়ে দাঁড়ান। দুই হাত কান পর্যন্ত তুলে বলুন "আল্লাহু আকবার"। তারপর ডান হাত বাম হাতের উপর রেখে নাভির নিচে বাঁধুন। চোখ সিজদার জায়গার দিকে রাখুন।', en: 'Stand straight facing the Qibla. Raise both hands to your ears and say "Allahu Akbar". Then place your right hand over your left hand and fold them below the navel. Keep your eyes on the spot where you will prostrate.', hi: 'क़िबला की ओर सीधे खड़े हों। दोनों हाथ कानों तक उठाकर "अल्लाहु अकबर" कहें। फिर दायाँ हाथ बाएँ हाथ पर रखकर नाभि के नीचे बाँधें। नज़र सजदे की जगह पर रखें।' },
      say: ['takbir'],
      woman: { bn: 'মহিলারা হাত কাঁধ পর্যন্ত তুলবেন এবং বুকের উপর বাঁধবেন।', en: 'Women raise their hands to the shoulders and fold them on the chest.', hi: 'महिलाएँ हाथ कंधों तक उठाएँ और सीने पर बाँधें।' }
    },
    {
      pos: 'qiyam',
      title: { bn: 'সানা', en: 'Sana', hi: 'सना' },
      body: { bn: 'হাত বাঁধা অবস্থায় সানা পড়ুন।', en: 'While standing with your hands folded, recite Sana.', hi: 'हाथ बाँधे हुए सना पढ़ें।' },
      say: ['sana']
    },
    {
      pos: 'qiyam',
      title: { bn: 'সূরা আল-ফাতিহা ও একটি ছোট সূরা', en: 'Surah Al-Fatiha and a short surah', hi: 'सूरह अल-फ़ातिहा और एक छोटी सूरह' },
      body: { bn: 'প্রথমে সূরা আল-ফাতিহা পড়ুন, তারপর কুরআনের যেকোনো একটি ছোট সূরা — যেমন সূরা আল-ইখলাস। আস্তে ও স্পষ্ট করে পড়ুন, অর্থের দিকে মন দিন।', en: 'First recite Surah Al-Fatiha, then any short surah of the Quran — for example Surah Al-Ikhlas. Recite slowly and clearly, thinking about the meaning.', hi: 'पहले सूरह अल-फ़ातिहा पढ़ें, फिर क़ुरआन की कोई छोटी सूरह — जैसे सूरह अल-इख़लास। धीरे और साफ़ पढ़ें, मतलब पर ध्यान दें।' },
      say: ['fatiha', 'ikhlas'],
      note: { bn: '৩য় ও ৪র্থ ফরয রাকাতে শুধু সূরা ফাতিহা পড়ুন — আর কোনো সূরা নয়।', en: 'In the 3rd and 4th Fard rakats, recite only Surah Al-Fatiha — no extra surah.', hi: 'फ़र्ज़ की तीसरी और चौथी रकअत में केवल सूरह फ़ातिहा पढ़ें — कोई और सूरह नहीं।' }
    },
    {
      pos: 'ruku',
      title: { bn: 'রুকু — ঝুঁকে দাঁড়ানো', en: 'Ruku — bowing', hi: 'रुकू — झुकना' },
      body: { bn: '"আল্লাহু আকবার" বলে ঝুঁকে পড়ুন। পিঠ সোজা ও সমান রাখুন, দুই হাত দিয়ে হাঁটু ধরুন। এই অবস্থায় ৩ বার (অথবা ৫/৭ বার) তাসবিহ পড়ুন।', en: 'Say "Allahu Akbar" and bow. Keep your back straight and level, and hold your knees with both hands. In this position say the tasbih 3 times (or 5 or 7 times).', hi: '"अल्लाहु अकबर" कहकर झुकें। पीठ सीधी और बराबर रखें, दोनों हाथों से घुटने पकड़ें। इस हालत में ३ बार (या ५/७ बार) तस्बीह पढ़ें।' },
      say: ['ruku'],
      woman: { bn: 'মহিলারা কম ঝুঁকবেন — পিঠ পুরো সমান করার দরকার নেই; হাত হাঁটুর উপর রাখুন, কনুই শরীরের সাথে লাগিয়ে রাখুন।', en: 'Women bow less — the back does not need to be fully level; rest the hands on the knees and keep the elbows close to the body.', hi: 'महिलाएँ कम झुकें — पीठ पूरी तरह बराबर करने की ज़रूरत नहीं; हाथ घुटनों पर रखें, कोहनियाँ शरीर से लगी रहें।' }
    },
    {
      pos: 'qawmah',
      title: { bn: 'কওমা — রুকু থেকে সোজা হয়ে দাঁড়ানো', en: 'Qawmah — standing up from ruku', hi: 'क़ौमा — रुकू से सीधे खड़े होना' },
      body: { bn: 'উঠতে উঠতে বলুন "সামিআল্লাহু লিমান হামিদাহ"। সোজা হয়ে দাঁড়িয়ে একটু থামুন, তারপর বলুন "রব্বানা লাকাল হামদ"। তাড়াহুড়ো করবেন না — পুরোপুরি সোজা হয়ে দাঁড়ানো জরুরি।', en: 'As you rise, say "Sami\' Allahu liman hamidah". Stand fully straight and pause a moment, then say "Rabbana lakal hamd". Do not rush — standing fully upright is required.', hi: 'उठते हुए "समिअल्लाहु लिमन हमिदह" कहें। पूरी तरह सीधे खड़े होकर एक पल रुकें, फिर "रब्बना लकल हम्द" कहें। जल्दी न करें — पूरी तरह सीधे खड़ा होना ज़रूरी है।' },
      say: ['qawmah1', 'qawmah2']
    },
    {
      pos: 'sujud',
      title: { bn: 'সিজদা — প্রথম ও দ্বিতীয় সিজদা', en: 'Sujud — the two prostrations', hi: 'सजदा — दोनों सजदे' },
      body: { bn: '"আল্লাহু আকবার" বলে সিজদায় যান — প্রথমে হাঁটু, তারপর হাত, তারপর কপাল ও নাক মাটিতে রাখুন। হাতের আঙুল কিবলার দিকে রাখুন, পায়ের আঙুল ভাঁজ করে মাটিতে রাখুন। প্রত্যেক সিজদায় ৩ বার তাসবিহ পড়ুন।', en: 'Say "Allahu Akbar" and go into sujud — first the knees, then the hands, then the forehead and nose on the ground. Keep the fingers pointing towards the Qibla and the toes bent on the ground. In each sujud say the tasbih 3 times.', hi: '"अल्लाहु अकबर" कहकर सजदे में जाएँ — पहले घुटने, फिर हाथ, फिर माथा और नाक ज़मीन पर रखें। उँगलियाँ क़िबला की ओर हों, पैरों की उँगलियाँ मोड़कर ज़मीन पर रखें। हर सजदे में ३ बार तस्बीह पढ़ें।' },
      say: ['sujud'],
      woman: { bn: 'মহিলারা শরীর মাটির কাছাকাছি রাখবেন — কনুই মাটিতে লাগিয়ে, বাহু শরীরের সাথে মিলিয়ে, পা একসাথে রেখে সিজদা করুন।', en: 'Women keep the body close to the ground — elbows resting on the ground, arms close to the body, feet together.', hi: 'महिलाएँ शरीर ज़मीन के क़रीब रखें — कोहनियाँ ज़मीन पर लगाकर, बाँहें शरीर से मिलाकर, पैर एक साथ रखकर सजदा करें।' }
    },
    {
      pos: 'jalsa',
      title: { bn: 'জলসা — দুই সিজদার মাঝে বসা', en: 'Jalsa — sitting between the two sujuds', hi: 'जलसा — दोनों सजदों के बीच बैठना' },
      body: { bn: 'প্রথম সিজদা থেকে "আল্লাহু আকবার" বলে উঠে বসুন। বাম পায়ের উপর বসুন, ডান পা খাড়া রাখুন, দুই হাত হাঁটুর উপর রাখুন। এই দোয়াটি পড়ুন, একটু থামুন, তারপর দ্বিতীয় সিজদা করুন (আগের ধাপের মতো)।', en: 'Rise from the first sujud saying "Allahu Akbar" and sit. Sit on your left foot, keep the right foot upright, and rest both hands on your knees. Recite this dua, pause a moment, then do the second sujud (same as the previous step).', hi: 'पहले सजदे से "अल्लाहु अकबर" कहकर उठकर बैठें। बाएँ पैर पर बैठें, दायाँ पैर खड़ा रखें, दोनों हाथ घुटनों पर रखें। यह दुआ पढ़ें, एक पल रुकें, फिर दूसरा सजदा करें (पिछले चरण जैसा)।' },
      say: ['jalsa'],
      woman: { bn: 'মহিলারা দুই পা ডান দিকে ভাঁজ করে বসবেন।', en: 'Women sit with both legs folded to the right side.', hi: 'महिलाएँ दोनों पैर दाईं ओर मोड़कर बैठें।' }
    },
    {
      pos: 'qiyam',
      title: { bn: 'দ্বিতীয় রাকাত', en: 'Second rakat', hi: 'दूसरी रकअत' },
      body: { bn: 'দ্বিতীয় সিজদা শেষে "আল্লাহু আকবার" বলে সোজা হয়ে দাঁড়ান — এটাই দ্বিতীয় রাকাত। আবার সূরা ফাতিহা ও একটি সূরা পড়ুন, তারপর রুকু, কওমা ও দুই সিজদা করুন।', en: 'After the second sujud, say "Allahu Akbar" and stand up — this is the second rakat. Recite Surah Al-Fatiha and a surah again, then ruku, qawmah and two sujuds.', hi: 'दूसरे सजदे के बाद "अल्लाहु अकबर" कहकर सीधे खड़े हों — यही दूसरी रकअत है। फिर सूरह फ़ातिहा और एक सूरह पढ़ें, फिर रुकू, क़ौमा और दो सजदे करें।' },
      note: { bn: 'মনে রাখবেন: ফরযের ৩য় ও ৪র্থ রাকাতে শুধু সূরা ফাতিহা পড়ুন।', en: 'Remember: in the 3rd and 4th Fard rakats, recite only Surah Al-Fatiha.', hi: 'याद रखें: फ़र्ज़ की तीसरी और चौथी रकअत में केवल सूरह फ़ातिहा पढ़ें।' }
    },
    {
      pos: 'tashahhud',
      title: { bn: 'বসা — তাশাহহুদ', en: 'Sitting — Tashahhud', hi: 'बैठना — तशह्हुद' },
      body: { bn: 'দুই সিজদা শেষে বসুন: প্রতি ২ রাকাত পর বসে তাশাহহুদ পড়তে হয়। ২ রাকাতের নামাজে এটাই শেষ বসা — এখানে তাশাহহুদের পর দরুদে ইবরাহিম ও সালামের আগের দোয়া পড়ুন। ৩ বা ৪ রাকাতের নামাজে এটি মাঝের বসা — এখানে শুধু তাশাহহুদ পড়ে আবার দাঁড়ান। তাশাহহুদে "আশহাদু..." বলার সময় ডান হাতের তর্জনী আঙুল তুলুন।', en: 'After the two sujuds, sit down: after every 2 rakats you sit for Tashahhud. In a 2-rakat prayer this is the final sitting — recite Darud-e-Ibrahim and the dua before salam after the Tashahhud. In a 3- or 4-rakat prayer it is the middle sitting — recite only Tashahhud here, then stand up again. Raise the index finger of your right hand when you say "Ashhadu..." in the Tashahhud.', hi: 'दो सजदों के बाद बैठें: हर २ रकअत के बाद तशह्हुद के लिए बैठना होता है। २ रकअत की नमाज़ में यही आख़िरी बैठना है — यहाँ तशह्हुद के बाद दरूद-ए-इब्राहीम और सलाम से पहले की दुआ पढ़ें। ३ या ४ रकअत की नमाज़ में यह बीच का बैठना है — यहाँ सिर्फ़ तशह्हुद पढ़कर फिर खड़े हों। तशह्हुद में "अश्हदु..." कहते समय दाएँ हाथ की तर्जनी उँगली उठाएँ।' },
      say: ['tashahhud', 'darud', 'duaSalam'],
      woman: { bn: 'মহিলারা বসার সময় দুই পা ডান দিকে ভাঁজ করে বসবেন; তাশাহহুদের সময় ডান হাতের তর্জনী তুলবেন।', en: 'When sitting, women fold both legs to the right side; during Tashahhud, raise the index finger of the right hand.', hi: 'बैठते समय महिलाएँ दोनों पैर दाईं ओर मोड़कर बैठें; तशह्हुद के समय दाएँ हाथ की तर्जनी उँगली उठाएँ।' }
    },
    {
      pos: 'salam',
      title: { bn: 'সালাম — নামাজ শেষ', en: 'Salam — ending the prayer', hi: 'सलाम — नमाज़ ख़त्म' },
      body: { bn: 'প্রথমে ডান দিকে মুখ ফিরিয়ে বলুন "আসসালামু আলাইকুম ওয়া রহমাতুল্লাহ", তারপর বাম দিকে মুখ ফিরিয়ে একই কথা বলুন। নামাজ শেষ — এখন তাসবিহ, দরুদ ও দোয়া করতে পারেন।', en: 'First turn your face to the right and say "As-salamu \'alaykum wa rahmatullah", then turn to the left and say the same. The prayer is complete — now you may do tasbih, darud and duas.', hi: 'पहले दाईं ओर मुँह फेरकर "अस-सलामु अलैकुम व रहमतुल्लाह" कहें, फिर बाईं ओर मुँह फेरकर वही कहें। नमाज़ पूरी हो गई — अब तस्बीह, दरूद और दुआएँ कर सकते हैं।' },
      say: ['salam']
    }
  ];

  var GUIDE_MISTAKES = {
    bn: [
      'তাড়াহুড়ো করা — প্রত্যেক অবস্থায় (রুকু, কওমা, সিজদা, বসা) একটু থেমে শান্তভাবে থাকুন; তাড়াহুড়ো করলে নামাজ অসম্পূর্ণ হয়।',
      'রুকুতে পিঠ বাঁকা রাখা — পিঠ সোজা ও সমান রাখুন, মাথা পিঠের সমান্তরালে রাখুন।',
      'সিজদায় কপাল-নাক ঠিকমতো মাটিতে না রাখা — কপাল, নাক, দুই হাত, দুই হাঁটু ও পায়ের আঙুল — এই ৭টি অঙ্গ মাটি স্পর্শ করবে।',
      'না বুঝে খুব দ্রুত পড়া — ধীরে ও স্পষ্ট করে পড়ুন, অর্থ মনে রাখার চেষ্টা করুন।',
      'ওযু অসম্পূর্ণ রাখা বা শরীর ঢাকা না থাকা — নামাজের আগে ওযু ঠিকমতো করুন এবং নির্ধারিত অংশ ঢেকে নিন।'
    ],
    en: [
      'Rushing — pause calmly in every position (ruku, qawmah, sujud, sitting); rushing makes the prayer incomplete.',
      'Bending the back wrongly in ruku — keep the back straight and level, with the head in line with the back.',
      'Not placing the forehead and nose properly on the ground in sujud — the forehead, nose, both hands, both knees and the toes (7 parts) must touch the ground.',
      'Reciting very fast without understanding — recite slowly and clearly, and try to keep the meaning in mind.',
      'Praying with incomplete wudu or uncovered body — do wudu properly before prayer and cover the required parts of the body.'
    ],
    hi: [
      'जल्दबाज़ी — हर हालत (रुकू, क़ौमा, सजदा, बैठना) में एक पल शांति से रुकें; जल्दबाज़ी से नमाज़ अधूरी रह जाती है।',
      'रुकू में पीठ टेढ़ी रखना — पीठ सीधी और बराबर रखें, सिर पीठ की सीध में रखें।',
      'सजदे में माथा-नाक ठीक से ज़मीन पर न रखना — माथा, नाक, दोनों हाथ, दोनों घुटने और पैरों की उँगलियाँ — ये ७ हिस्से ज़मीन को छुएँगे।',
      'बिना समझे बहुत तेज़ पढ़ना — धीरे और साफ़ पढ़ें, मतलब याद रखने की कोशिश करें।',
      'अधूरे वुज़ू या बिना ढके शरीर के साथ नमाज़ — नमाज़ से पहले वुज़ू ठीक से करें और ज़रूरी हिस्से ढक लें।'
    ]
  };

  var PRAYER_GUIDES = {
    fajr: {
      structure: {
        bn: 'প্রথমে ২ রাকাত সুন্নত পড়ুন, তারপর ২ রাকাত ফরয। দুটোতেই ২য় রাকাতের পর বসে তাশাহহুদ, দরুদ ও দোয়া পড়ে সালাম ফেরান।',
        en: 'First pray 2 rakats of Sunnah, then 2 rakats of Fard. In both, after the 2nd rakat sit down and recite Tashahhud, Darud and dua, then give salam.',
        hi: 'पहले २ रकअत सुन्नत पढ़ें, फिर २ रकअत फ़र्ज़। दोनों में दूसरी रकअत के बाद बैठकर तशह्हुद, दरूद और दुआ पढ़कर सलाम फेरें।'
      },
      note: {
        bn: 'ফজরের ২ রাকাত সুন্নত খুবই গুরুত্বপূর্ণ (সুন্নতে মুয়াক্কাদাহ) — সূর্যোদয়ের আগেই পড়ে নিন।',
        en: 'The 2 Sunnah rakats of Fajr are strongly emphasized (Sunnah Mu\'akkadah) — pray before sunrise.',
        hi: 'फ़ज्र की २ सुन्नत रकअतें बहुत अहम हैं (सुन्नते मुअक्कदा) — सूरज निकलने से पहले पढ़ लें।'
      }
    },
    dhuhr: {
      structure: {
        bn: '৪ রাকাত সুন্নত, তারপর ৪ রাকাত ফরয, তারপর ২ রাকাত সুন্নত, তারপর ২ রাকাত নফল। ফরযের ২য় রাকাতের পর মাঝের বসায় শুধু তাশাহহুদ পড়ুন, তারপর দাঁড়িয়ে ৩য় ও ৪র্থ রাকাত (শুধু ফাতিহা) পড়ুন, তারপর শেষ বসা।',
        en: '4 rakats Sunnah, then 4 rakats Fard, then 2 rakats Sunnah, then 2 rakats Nafl. In Fard, sit after the 2nd rakat for Tashahhud only, then stand for the 3rd and 4th rakats (Fatiha only), then the final sitting.',
        hi: '४ रकअत सुन्नत, फिर ४ रकअत फ़र्ज़, फिर २ रकअत सुन्नत, फिर २ रकअत नफ़ल। फ़र्ज़ में दूसरी रकअत के बाद बीच के बैठने में सिर्फ़ तशह्हुद पढ़ें, फिर खड़े होकर तीसरी और चौथी रकअत (सिर्फ़ फ़ातिहा) पढ़ें, फिर आख़िरी बैठना।'
      },
      note: {
        bn: 'ফরযের আগে ৪ রাকাত সুন্নতে মুয়াক্কাদাহ ও পরে ২ রাকাত সুন্নতে মুয়াক্কাদাহ পড়ুন। ফরযের ৩য় ও ৪র্থ রাকাতে শুধু সূরা ফাতিহা পড়ুন।',
        en: 'Pray 4 Sunnah Mu\'akkadah before the Fard and 2 after. In the 3rd and 4th Fard rakats, recite only Surah Al-Fatiha.',
        hi: 'फ़र्ज़ से पहले ४ सुन्नते मुअक्कदा और बाद में २ सुन्नते मुअक्कदा पढ़ें। फ़र्ज़ की तीसरी और चौथी रकअत में केवल सूरह फ़ातिहा पढ़ें।'
      }
    },
    asr: {
      structure: {
        bn: '৪ রাকাত সুন্নত (ঐচ্ছিক), তারপর ৪ রাকাত ফরয — ফরযের গঠন যোহরের মতো: ২য় রাকাতের পর মাঝের বসা (শুধু তাশাহহুদ), তারপর ৩য় ও ৪র্থ রাকাত (শুধু ফাতিহা), তারপর শেষ বসা।',
        en: '4 rakats Sunnah (optional), then 4 rakats Fard — Fard follows the Dhuhr pattern: middle sitting after the 2nd rakat (Tashahhud only), then the 3rd and 4th rakats (Fatiha only), then the final sitting.',
        hi: '४ रकअत सुन्नत (ऐच्छिक), फिर ४ रकअत फ़र्ज़ — फ़र्ज़ ज़ोहर जैसा है: दूसरी रकअत के बाद बीच का बैठना (सिर्फ़ तशह्हुद), फिर तीसरी और चौथी रकअत (सिर्फ़ फ़ातिहा), फिर आख़िरी बैठना।'
      },
      note: {
        bn: 'আসরের ৪ রাকাত সুন্নত গাইরে মুয়াক্কাদাহ (ঐচ্ছিক)। সূর্যাস্তের মাকরুহ সময় শুরু হওয়ার আগেই আসর পড়ে নিন।',
        en: 'The 4 Sunnah rakats of Asr are Ghair Mu\'akkadah (optional). Pray Asr before the sunset makruh time begins.',
        hi: 'अस्र की ४ सुन्नत रकअतें ग़ैर मुअक्कदा (ऐच्छिक) हैं। सूरज डूबने के मकरूह समय से पहले अस्र पढ़ लें।'
      }
    },
    maghrib: {
      structure: {
        bn: '৩ রাকাত ফরয, তারপর ২ রাকাত সুন্নত, তারপর ২ রাকাত নফল। ফরযের ২য় রাকাতের পর মাঝের বসায় শুধু তাশাহহুদ পড়ুন, তারপর ৩য় রাকাত (শুধু ফাতিহা) পড়ে শেষ বসা।',
        en: '3 rakats Fard, then 2 rakats Sunnah, then 2 rakats Nafl. In Fard, sit after the 2nd rakat for Tashahhud only, then pray the 3rd rakat (Fatiha only) and the final sitting.',
        hi: '३ रकअत फ़र्ज़, फिर २ रकअत सुन्नत, फिर २ रकअत नफ़ल। फ़र्ज़ में दूसरी रकअत के बाद बीच के बैठने में सिर्फ़ तशह्हुद पढ़ें, फिर तीसरी रकअत (सिर्फ़ फ़ातिहा) पढ़कर आख़िरी बैठना।'
      },
      note: {
        bn: 'মাগরিব সূর্যাস্তের পরপরই পড়ুন। ফরযের ৩য় রাকাতে শুধু সূরা ফাতিহা পড়ুন।',
        en: 'Pray Maghrib soon after sunset. In the 3rd Fard rakat, recite only Surah Al-Fatiha.',
        hi: 'मग़रिब सूरज डूबते ही पढ़ लें। फ़र्ज़ की तीसरी रकअत में केवल सूरह फ़ातिहा पढ़ें।'
      }
    },
    isha: {
      structure: {
        bn: '৪ রাকাত ফরয (যোহরের মতো), তারপর ২ রাকাত সুন্নত, তারপর ২ রাকাত নফল, তারপর ৩ রাকাত বিতর। বিতরের ১ম ও ২য় রাকাতে ফাতিহা + সূরা পড়ে বসুন (শুধু তাশাহহুদ), তারপর ৩য় রাকাতে ফাতিহা + সূরা পড়ে দোয়া কুনুত পড়ুন, তারপর রুকু ও সিজদা করে শেষ বসা।',
        en: '4 rakats Fard (like Dhuhr), then 2 rakats Sunnah, then 2 rakats Nafl, then 3 rakats Witr. In Witr, recite Fatiha + a surah in the 1st and 2nd rakats and sit (Tashahhud only), then in the 3rd rakat recite Fatiha + a surah and then Dua Qunut, then ruku and sujud and the final sitting.',
        hi: '४ रकअत फ़र्ज़ (ज़ोहर जैसा), फिर २ रकअत सुन्नत, फिर २ रकअत नफ़ल, फिर ३ रकअत वित्र। वित्र में पहली और दूसरी रकअत में फ़ातिहा + सूरह पढ़कर बैठें (सिर्फ़ तशह्हुद), फिर तीसरी रकअत में फ़ातिहा + सूरह पढ़कर दुआ-ए-क़ुनूत पढ़ें, फिर रुकू और सजदा करके आख़िरी बैठना।'
      },
      note: {
        bn: 'বিতর ওয়াজিব — ৩য় রাকাতে সূরা ফাতিহা ও অন্য সূরার পর দোয়া কুনুত পড়ুন। ফরযের ৩য় ও ৪র্থ রাকাতে শুধু সূরা ফাতিহা পড়ুন।',
        en: 'Witr is Wajib — in the 3rd rakat, after Surah Al-Fatiha and another surah, recite Dua Qunut. In the 3rd and 4th Fard rakats, recite only Surah Al-Fatiha.',
        hi: 'वित्र वाजिब है — तीसरी रकअत में सूरह फ़ातिहा और सूरह के बाद दुआ-ए-क़ुनूत पढ़ें। फ़र्ज़ की तीसरी और चौथी रकअत में केवल सूरह फ़ातिहा पढ़ें।'
      },
      extraSay: {
        label: { bn: 'বিতরে দোয়া কুনুত', en: 'Dua Qunut in Witr', hi: 'वित्र में दुआ-ए-क़ुनूत' },
        say: 'qunut'
      }
    }
  };

  // ---- Prayer-position illustrations (generated images) --------------
  // One clear coloured illustration per position x gender, in the same
  // flat style as the reference poster (modest figure on a pink prayer
  // mat, side view, minimal facial detail). Files live in
  // images/prayer-steps/<pos>-<gender>.jpg. The `woman` versions show
  // the Hanafi female form (hands on chest, less bend in ruku, body
  // close to the ground in sujud, legs folded to the right when sitting).
  function guideImg(pos, gender) {
    if (!pos) return '';
    var src = 'images/prayer-steps/' + pos + '-' + gender + '.jpg';
    return '<img class="guide-fig-img" src="' + src + '" data-pos="' + pos + '" data-gender="' + gender + '" alt="' + esc(pos) + '" loading="lazy">';
  }

  var METHOD_TITLES = {
    BANGLADESH_KARACHI: { bn: 'ইসলামিক ফাউন্ডেশন / করাচি', en: 'Islamic Foundation / Karachi', hi: 'इस्लामिक फ़ाउंडेशन / कराची' },
    MWL: { bn: 'মুসলিম ওয়ার্ল্ড লীগ (MWL)', en: 'Muslim World League (MWL)', hi: 'मुस्लिम वर्ल्ड लीग (MWL)' },
    ISNA: { bn: 'উত্তর আমেরিকা (ISNA)', en: 'ISNA (North America)', hi: 'उत्तरी अमेरिका (ISNA)' },
    UMM_AL_QURA: { bn: 'উম্মুল কুরা (মক্কা)', en: 'Umm al-Qura (Makkah)', hi: 'उम्मुल क़ुरा (मक्का)' },
    EGYPT: { bn: 'মিশরীয় জেনারেল অথরিটি', en: 'Egyptian General Authority', hi: 'मिस्री जनरल अथॉरिटी' }
  };

  var WEEKDAYS = {
    bn: ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'],
    en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    hi: ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार']
  };

  var GREG_MONTHS = {
    bn: ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'],
    en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    hi: ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर']
  };

  // ---- State ---------------------------------------------------------------

  var lang = DEFAULT_LANG;
  var districts = [];
  var hijriMonths = null;
  var location = { type: 'district', districtId: DEFAULT_DISTRICT, lat: 23.8103, lon: 90.4125 };
  var schedule = null;
  var tomorrowFajr = null;
  var currentDateKey = '';

  // ---- Quran (Phase 2) state ---------------------------------------------
  var quranLoaded = false;
  var quranLoadFailed = false;
  var quranLoadPromise = null;
  var readerSurah = null;      // surah number open in the reader, else null
  var dailyLength = 1;          // 1 | 3 | 5 | 'full'
  var fontSize = 3;             // 1..5, persisted
  var dailyAyahEntry = null;    // today's catalog ayah (for sharing)
  var dailyAyahTitle = '';

  try {
    var savedFontSize = parseInt(localStorage.getItem('nur-quran-fontsize'), 10);
    if (savedFontSize >= 1 && savedFontSize <= 5) fontSize = savedFontSize;
  } catch (e) { /* private mode: keep default */ }

  // ---- Hadith (Phase 3) state ---------------------------------------------
  var hadithLoaded = false;
  var hadithLoadFailed = false;
  var hadithLoadPromise = null;
  var hadithView = 'library';   // 'library' | 'book' | 'reader' | 'bookreader'
  var hadithBookKey = null;     // book key open in book / book-reader view
  var readerHadithId = null;    // hadith id open in the reading view
  var dailyHadithEntry = null;  // today's hadith (for sharing / audio)
  var dailyHadithTitle = '';
  var hadithPos = {};           // id -> { bookKey, num } (number within book)
  var activeTopic = null;       // topic key, else null
  var searchQuery = '';
  var audioSpeed = 1;           // 0.75 | 1 | 1.25 | 1.5, persisted
  var audio = null;             // one shared <audio> element
  var audioPlayingId = null;    // id currently loaded in the player, else null
  var audioContext = 'daily';   // 'daily' | 'reader' | 'bookreader' — which play button owns it
  var audioTriedV2 = false;     // v2 fallback already attempted for this id

  // Book Reader audio (Item 8, Dec 2026): which books get a Play button
  // on every hadith row. The Bangla audio files already exist and are
  // hosted (hadith-audio-v1/v2) — this only wires the buttons. Bangla
  // FIRST, Bukhari FIRST; enabling another book later is one line here.
  var BOOK_AUDIO = { 'Sahih al-Bukhari': true };

  // ---- Quran audio (Fix 1) state --------------------------------------------
  var quranAudio = null;        // one shared <audio> element for ayah recitation
  var quranPlayingKey = null;   // 's049a003' currently loaded, else null
  var surahPlay = null;         // {surah, ayahs:[nums], index} while whole-surah playback is active

  try {
    var savedSpeed = parseFloat(localStorage.getItem('nur-hadith-speed'));
    if ([0.75, 1, 1.25, 1.5].indexOf(savedSpeed) !== -1) audioSpeed = savedSpeed;
  } catch (e) { /* private mode: keep default */ }

  // ---- Dua (Phase 4) state -------------------------------------------------
  var duaLoaded = false;
  var duaLoadFailed = false;
  var duaLoadPromise = null;
  var duaView = 'list';         // 'list' | 'detail'
  var duaId = null;             // dua id open in the detail view
  var duaSearchQuery = '';

  try {
    var savedLang = localStorage.getItem('nur-lang');
    if (LANGS.indexOf(savedLang) !== -1) lang = savedLang;
    var savedDistrict = localStorage.getItem('nur-district');
    if (savedDistrict) location.districtId = savedDistrict;
  } catch (e) { /* private mode: fall back to defaults */ }

  function t(key) { return (I18N[lang] && I18N[lang][key]) || I18N.en[key] || key; }

  function $(id) { return document.getElementById(id); }

  // Escape data strings before injecting them into innerHTML.
  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function template(key, vars) {
    var s = t(key);
    Object.keys(vars).forEach(function (k) {
      s = s.split('{' + k + '}').join(vars[k]);
    });
    return s;
  }

  // ---- Formatting ----------------------------------------------------------

  function digits(value) { return NurHijri.toDigits(value, lang); }

  function pad3(n) { return ('00' + parseInt(n, 10)).slice(-3); }

  // 12-hour time with a localized day-part label.
  function formatTime12h(minute) {
    var m = ((minute % 1440) + 1440) % 1440;
    var h24 = Math.floor(m / 60);
    var min = m % 60;
    var h12 = h24 % 12;
    if (h12 === 0) h12 = 12;
    var mm = (min < 10 ? '0' : '') + min;
    var time = digits(h12) + ':' + digits(mm);
    var part;
    if (lang === 'en') {
      part = h24 < 12 ? 'AM' : 'PM';
    } else if (lang === 'bn') {
      if (h24 < 5) part = 'রাত';
      else if (h24 < 12) part = 'সকাল';
      else if (h24 < 16) part = 'দুপুর';
      else if (h24 < 18) part = 'বিকাল';
      else if (h24 < 20) part = 'সন্ধ্যা';
      else part = 'রাত';
    } else {
      if (h24 < 5) part = 'रात';
      else if (h24 < 12) part = 'सुबह';
      else if (h24 < 16) part = 'दोपहर';
      else if (h24 < 20) part = 'शाम';
      else part = 'रात';
    }
    return time + ' ' + part;
  }

  function formatCountdown(totalSeconds) {
    var s = Math.max(0, totalSeconds);
    var h = Math.floor(s / 3600);
    var m = Math.floor((s % 3600) / 60);
    var sec = s % 60;
    function pad(n) { return (n < 10 ? '0' : '') + n; }
    return digits(pad(h)) + ':' + digits(pad(m)) + ':' + digits(pad(sec));
  }

  function formatGmtOffset(tzHours) {
    var sign = tzHours >= 0 ? '+' : '-';
    var abs = Math.abs(tzHours);
    var h = Math.floor(abs);
    var m = Math.round((abs - h) * 60);
    var label = 'GMT' + sign + h + (m ? ':' + (m < 10 ? '0' : '') + m : '');
    return digits(label);
  }

  function formatGregorian(date) {
    var wd = WEEKDAYS[lang][date.getDay()];
    var mon = GREG_MONTHS[lang][date.getMonth()];
    return wd + ', ' + digits(date.getDate()) + ' ' + mon + ' ' + digits(date.getFullYear());
  }

  // ---- Schedule ------------------------------------------------------------

  function localDateParts(d) {
    return { year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate() };
  }

  function tzHoursForLocation() {
    if (location.type === 'district') return 6; // Asia/Dhaka
    return -new Date().getTimezoneOffset() / 60; // GPS: browser local offset
  }

  function computeSchedule() {
    var now = new Date();
    var today = localDateParts(now);
    var tz = tzHoursForLocation();
    schedule = NurPrayer.calculateForDate(today, location.lat, location.lon, {
      asrMethod: 'hanafi', method: 'auto', timeZoneHours: tz
    });
    var tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    var tmr = NurPrayer.calculateForDate(localDateParts(tomorrow), location.lat, location.lon, {
      asrMethod: 'hanafi', method: 'auto', timeZoneHours: tz
    });
    tomorrowFajr = tmr.fajr;
    currentDateKey = today.year + '-' + today.month + '-' + today.day;
  }

  // ---- Rendering -----------------------------------------------------------

  function renderHeader() {
    var now = new Date();
    var hijri = NurHijri.fromGregorian(now.getFullYear(), now.getMonth() + 1, now.getDate());
    $('hijriLine').textContent = NurHijri.formatHijriDate(hijri, lang, hijriMonths);
    $('gregorianLine').textContent = formatGregorian(now);
  }

  function renderLocation() {
    var note;
    if (location.type === 'district') {
      var d = districts.find(function (x) { return x.id === location.districtId; });
      var name = d ? (lang === 'bn' ? d.nameBn : lang === 'hi' ? d.nameEn : d.nameEn) : location.districtId;
      // District names have no Hindi translation in data; show English for Hindi.
      note = name + ' • ' + formatGmtOffset(6);
    } else {
      note = t('locationGps') + ' • ' + location.lat.toFixed(4) + ', ' + location.lon.toFixed(4) +
        ' • ' + formatGmtOffset(tzHoursForLocation());
    }
    $('locationNote').textContent = note;
  }

  function buildDistrictSelect() {
    var sel = $('districtSelect');
    sel.innerHTML = '';
    var divisions = [];
    districts.forEach(function (d) {
      var key = lang === 'bn' ? d.divisionBn : d.divisionEn;
      if (divisions.indexOf(key) === -1) divisions.push(key);
    });
    divisions.forEach(function (divName) {
      var group = document.createElement('optgroup');
      group.label = divName;
      districts.forEach(function (d) {
        var key = lang === 'bn' ? d.divisionBn : d.divisionEn;
        if (key !== divName) return;
        var opt = document.createElement('option');
        opt.value = d.id;
        opt.textContent = lang === 'bn' ? d.nameBn : d.nameEn;
        if (location.type === 'district' && d.id === location.districtId) opt.selected = true;
        group.appendChild(opt);
      });
      sel.appendChild(group);
    });
  }

  function renderTimetable() {
    var rows = [
      { key: 'fajr', minute: schedule.fajr, sub: t('fajrRakat') },
      { key: 'sunrise', minute: schedule.sunrise, sub: '' },
      { key: 'dhuhr', minute: schedule.dhuhr, sub: t('dhuhrRakat') },
      { key: 'asr', minute: schedule.asr, sub: t('asrRakat') },
      { key: 'maghrib', minute: schedule.maghrib, sub: t('maghribRakat') },
      { key: 'isha', minute: schedule.isha, sub: t('ishaRakat') }
    ];
    var now = new Date();
    var nowMin = now.getHours() * 60 + now.getMinutes();
    var nowSec = nowMin * 60 + now.getSeconds();
    var next = NurPrayer.computeNextWaqt(nowSec, schedule, tomorrowFajr);
    var current = NurPrayer.getCurrentWaqt(nowMin, schedule);

    var html = '';
    rows.forEach(function (r, i) {
      var cls = 'prayer-row reveal';
      var badge = '';
      if (r.key === next.waqt && !next.isTomorrow) { cls += ' is-next'; badge = '<span class="prayer-badge">▸ ' + t('nextPrayer') + '</span>'; }
      if (r.key === current) { cls += ' is-current'; }
      var guideBtn = r.key === 'sunrise' ? '' :
        '<button type="button" class="guide-btn" data-prayer="' + r.key + '">' + esc(t('howToPray')) + '</button>';
      html += '<div class="' + cls + '" style="--reveal-delay:' + Math.min(i * 40, 280) + 'ms">' +
        '<div><span class="prayer-name">' + t(r.key) + '</span>' + badge +
        (r.sub ? '<div class="prayer-sub">' + r.sub + '</div>' : '') + '</div>' +
        '<div class="prayer-right"><span class="prayer-time">' + formatTime12h(r.minute) + '</span>' + guideBtn + '</div></div>';
    });
    $('timetable').innerHTML = html;

    $('sehriTime').textContent = formatTime12h(schedule.sehriEnd);
    $('iftarTime').textContent = formatTime12h(schedule.iftar);

    var methodTitle = (METHOD_TITLES[schedule.appliedMethod] || METHOD_TITLES.BANGLADESH_KARACHI)[lang];
    $('methodNote').textContent = t('method') + ': ' + methodTitle + ' • ' + t('asrMethod') + ': ' + t('hanafi');

    renderMakruhLine();
    renderSidePanel();
  }

  // Makruh windows for today (Item 1, Dec 2026): one line under the
  // timetable, built from the same single MakruhRules source as the
  // prayer times (schedule.forbidden) — never a second definition.
  // The window currently running (if any) is marked with its end time.
  function renderMakruhLine() {
    var el = $('makruhLine');
    if (!el || !schedule) return;
    var now = new Date();
    var nowMin = now.getHours() * 60 + now.getMinutes();
    var active = NurPrayer.getActiveForbiddenWindow(nowMin, schedule);
    var parts = schedule.forbidden.map(function (w) {
      var kindLabel = w.kind === 'SUNRISE' ? t('makruhSunrise')
        : w.kind === 'ZAWAL' ? t('makruhZawal') : t('makruhSunset');
      var seg = kindLabel + ' ' + formatTime12h(w.startMinute) + '–' + formatTime12h(w.endMinute);
      if (active && active.kind === w.kind) {
        seg += ' (' + t('makruhNow') + ', ' + t('until') + ' ' + formatTime12h(w.endMinute) + ')';
      }
      return seg;
    });
    el.textContent = t('makruhTitle') + ': ' + parts.join(' • ');
  }

  // Desktop side panel (Fix 2): today's times at a glance + quick links.
  // Rendered with the timetable (schedule + language changes); hidden on
  // mobile via CSS. The side panel never re-renders per second.
  function renderSidePanel() {
    var panel = $('sidePanel');
    if (!panel || !schedule) return;
    $('sideTitle').textContent = t('sideToday');
    $('sideHijri').textContent = $('hijriLine').textContent;
    $('sideLinksTitle').textContent = t('quickLinks');
    $('sideLinkQuran').textContent = t('dailyEyebrow');
    $('sideLinkHadith').textContent = t('dailyHadithEyebrow');
    $('sideLinkDua').textContent = t('duaListTitle');

    var now = new Date();
    var nowMin = now.getHours() * 60 + now.getMinutes();
    var nowSec = nowMin * 60 + now.getSeconds();
    var next = NurPrayer.computeNextWaqt(nowSec, schedule, tomorrowFajr);
    var current = NurPrayer.getCurrentWaqt(nowMin, schedule);
    var html = '';
    ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'].forEach(function (k) {
      var cls = 'side-time';
      if (k === current) cls += ' is-current';
      if (k === next.waqt && !next.isTomorrow) cls += ' is-next';
      html += '<div class="' + cls + '"><span class="side-time-name">' + esc(t(k)) + '</span>' +
        '<span class="side-time-val">' + esc(formatTime12h(schedule[k])) + '</span></div>';
    });
    $('sideTimes').innerHTML = html;
  }

  // Prayer guide modal — beginner step-by-step lessons with illustrations.
  var guideGender = 'man';   // 'man' | 'woman' — switches the illustrations
  var currentGuideKey = null;

  function guideSayCard(id) {
    var s = GUIDE_SAY[id];
    if (!s) return '';
    return '<div class="guide-say"><p class="guide-ar">' + esc(s.ar) + '</p>' +
      '<p class="guide-tr"><span class="guide-label-inline">' + esc(t('transliterationLabel')) + '</span> ' + esc(s.tr) + '</p>' +
      '<p class="guide-mean"><span class="guide-label-inline">' + esc(t('translationLabel')) + '</span> ' + esc(s.mean[lang] || s.mean.en) + '</p></div>';
  }

  function renderGuideBody(key) {
    var g = PRAYER_GUIDES[key];
    if (!g) return;
    var L = lang;
    var html = '';
    // Man / woman illustration toggle.
    html += '<div class="guide-gender" role="group" aria-label="' + esc(t('guideGender')) + '">' +
      '<button type="button" class="guide-gender-btn' + (guideGender === 'man' ? ' active' : '') + '" data-gender="man">' + esc(t('guideMan')) + '</button>' +
      '<button type="button" class="guide-gender-btn' + (guideGender === 'woman' ? ' active' : '') + '" data-gender="woman">' + esc(t('guideWoman')) + '</button></div>';
    // Rakats.
    html += '<p class="guide-rakat"><span class="guide-label">' + esc(t('guideRakat')) + '</span> ' +
      esc(t(key + 'Rakat')) + '</p>';
    // Before you start: wudu + niyyah.
    html += '<p class="guide-label">' + esc(t('guideBefore')) + '</p>' +
      '<p class="guide-sublabel">' + esc(t('guideWudu')) + '</p>' +
      '<ol class="guide-sublist">' + (GUIDE_WUDU[L] || GUIDE_WUDU.en).map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol>' +
      '<p class="guide-text">' + esc(GUIDE_WUDU_NOTE[L] || GUIDE_WUDU_NOTE.en) + '</p>' +
      '<p class="guide-sublabel">' + esc(t('guideNiyyah')) + '</p>' +
      '<p class="guide-text">' + esc((GUIDE_NIYYAH[L] || GUIDE_NIYYAH.en).replace('{prayer}', t(key))) + '</p>';
    // The lesson, step by step.
    html += '<p class="guide-label">' + esc(t('guideLesson')) + '</p>';
    GUIDE_LESSON.forEach(function (st, i) {
      html += '<div class="guide-step">' +
        '<div class="guide-step-head"><span class="guide-step-num">' + digits(i + 1) + '</span>' +
        '<h3 class="guide-step-title">' + esc(st.title[L] || st.title.en) + '</h3></div>';
      if (st.pos) {
        html += '<div class="guide-fig">' + guideImg(st.pos, guideGender) +
          '<p class="guide-fig-cap">' + esc(t('pos_' + st.pos)) + '</p></div>';
      }
      html += '<p class="guide-text">' + esc(st.body[L] || st.body.en) + '</p>';
      if (st.woman && guideGender === 'woman') {
        html += '<p class="guide-woman-note"><span class="guide-label-inline">' + esc(t('guideForWomen')) + '</span> ' + esc(st.woman[L] || st.woman.en) + '</p>';
      }
      (st.say || []).forEach(function (id) { html += guideSayCard(id); });
      if (st.note) html += '<p class="guide-note-text">' + esc(st.note[L] || st.note.en) + '</p>';
      html += '</div>';
    });
    // How the rakats fit together for this prayer.
    html += '<p class="guide-label">' + esc(t('guideStructure')) + '</p>' +
      '<p class="guide-text">' + esc(g.structure[L] || g.structure.en) + '</p>';
    if (g.extraSay) {
      html += '<p class="guide-label">' + esc(g.extraSay.label[L] || g.extraSay.label.en) + '</p>' +
        guideSayCard(g.extraSay.say);
    }
    // Common mistakes.
    html += '<p class="guide-label">' + esc(t('guideMistakes')) + '</p>' +
      '<ul class="guide-mistakes">' + (GUIDE_MISTAKES[L] || GUIDE_MISTAKES.en).map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul>';
    // Per-prayer note.
    html += '<p class="guide-label">' + esc(t('guideNote')) + '</p>' +
      '<p class="guide-text">' + esc(g.note[L] || g.note.en) + '</p>';
    $('guideBody').innerHTML = html;
  }

  function openPrayerGuide(key) {
    if (!PRAYER_GUIDES[key]) return;
    currentGuideKey = key;
    $('guideTitle').textContent = t(key) + ' — ' + t('howToPray');
    renderGuideBody(key);
    $('guideModal').hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closePrayerGuide() {
    $('guideModal').hidden = true;
    document.body.style.overflow = '';
  }

  function renderWaqtAndCountdown() {
    var now = new Date();
    var nowMin = now.getHours() * 60 + now.getMinutes();
    var nowSec = nowMin * 60 + now.getSeconds();
    var card = $('waqtCard');

    var forbidden = NurPrayer.getActiveForbiddenWindow(nowMin, schedule);
    if (forbidden) {
      var kindLabel = forbidden.kind === 'SUNRISE' ? t('makruhSunrise')
        : forbidden.kind === 'ZAWAL' ? t('makruhZawal') : t('makruhSunset');
      card.classList.add('forbidden');
      $('waqtLabel').textContent = t('forbidden');
      $('waqtName').textContent = kindLabel;
      $('waqtUntil').textContent = t('until') + ' ' + formatTime12h(forbidden.endMinute);
    } else {
      card.classList.remove('forbidden');
      var current = NurPrayer.getCurrentWaqt(nowMin, schedule);
      $('waqtLabel').textContent = t('currentWaqt');
      if (current) {
        $('waqtName').textContent = t(current);
        $('waqtUntil').textContent = t('endsAt') + ' ' + formatTime12h(NurPrayer.endMinuteFor(current, schedule));
      } else {
        $('waqtName').textContent = t('noWaqt');
        $('waqtUntil').textContent = '';
      }
    }

    var next = NurPrayer.computeNextWaqt(nowSec, schedule, tomorrowFajr);
    $('nextLabel').textContent = (next.isTomorrow ? t('nextPrayerTomorrow') : t('nextPrayer')) + ': ' + t(next.waqt);
    $('countdownTime').textContent = formatCountdown(next.remainingSeconds);
    // Keep the makruh line's "running now" marker live as windows open/close.
    renderMakruhLine();
  }

  // ---- Quran (Phase 2) -----------------------------------------------------

  function countAyahs(n) {
    return digits(n) + ' ' + t(n === 1 ? 'ayahSingular' : 'ayahPlural');
  }

  // One ayah block: Arabic + translation (+ optional source line) +
  // a recitation play button (Fix 1). Reader entries use .number,
  // catalog/expansion entries use .ayah; the surah number comes from the
  // entry itself or from opts.surah (surah reader).
  function ayahHtml(entry, opts) {
    opts = opts || {};
    var num = entry.ayah || entry.number;
    var tr = NurQuran.translationFor(entry, lang);
    var sNum0 = entry.surah || opts.surah;
    var aNum0 = entry.ayah || entry.number;
    var html = '<div class="q-ayah reveal' + (opts.isDaily ? ' is-daily' : '') + '"' +
      ((sNum0 && aNum0) ? ' data-key="s' + pad3(sNum0) + 'a' + pad3(aNum0) + '"' : '') + '>' +
      '<p class="q-arabic" dir="rtl" lang="ar">' + esc(entry.arabic) + '</p>' +
      '<p class="q-trans"><span class="q-ayah-num">' + digits(num) + '</span>' + esc(tr.text);
    if (tr.fallback) {
      html += '<span class="q-trans-note">' + esc(t('translationEnglish')) + '</span>';
    }
    html += '</p>';
    var sNum = entry.surah || opts.surah;
    var aNum = entry.ayah || entry.number;
    if (sNum && aNum) {
      html += '<div class="q-audio-row"><button type="button" class="q-play-btn" data-surah="' + sNum +
        '" data-ayah="' + aNum + '" data-key="s' + pad3(sNum) + 'a' + pad3(aNum) + '">' +
        esc(t('playAudio')) + '</button></div>';
    }
    if (opts.source) {
      html += '<p class="q-source">' + esc(opts.source) + '</p>';
    }
    html += '</div>';
    return html;
  }

  function renderDailyAyah() {
    var entry = NurQuran.dailyAyah(new Date());
    dailyAyahEntry = entry;
    if (!entry) { $('dailyAyahs').innerHTML = ''; return; }
    var ref = NurQuran.parseRef(entry.sourceEn);
    var passage = NurQuran.passageFor(entry, dailyLength);
    var now = new Date();
    var hijri = NurHijri.fromGregorian(now.getFullYear(), now.getMonth() + 1, now.getDate());
    var hijriText = NurHijri.formatHijriDate(hijri, lang, hijriMonths);
    var refText = NurQuran.surahRefText(NurQuran.sourceFor(entry, lang));
    dailyAyahTitle = template('dailyTitle', { surah: refText, hijri: hijriText });
    $('dailyTitle').textContent = dailyAyahTitle;

    var html = '';
    passage.ayahs.forEach(function (a) {
      var isDaily = !!(ref && a.ayah === ref.ayah);
      html += ayahHtml(a, { isDaily: isDaily, source: isDaily ? NurQuran.sourceFor(entry, lang) : null });
    });
    $('dailyAyahs').innerHTML = html;
    $('dailyReciter').textContent = t('quranReciter');

    var note = $('passageNote');
    if (dailyLength !== 1 && !passage.hasExpansion) {
      note.textContent = t('noPassage');
      note.hidden = false;
    } else if (dailyLength !== 1 && !passage.complete) {
      note.textContent = template('partialPassage', { shown: digits(passage.ayahs.length), total: digits(passage.requested) });
      note.hidden = false;
    } else {
      note.hidden = true;
    }
  }

  function renderSurahList() {
    var html = '';
    NurQuran.surahs().forEach(function (s, i) {
      html += '<button type="button" class="surah-row reveal" style="--reveal-delay:' + Math.min(i * 40, 300) + 'ms" data-surah="' + s.number + '">' +
        '<span class="surah-num">' + digits(s.number) + '</span>' +
        '<span class="surah-names"><span class="surah-name">' + esc(NurQuran.surahName(s, lang)) + '</span>' +
        '<span class="surah-meta">' + esc(NurQuran.revelationType(s, lang)) + ' • ' + esc(countAyahs(s.ayahs.length)) + '</span></span>' +
        '<span class="surah-arabic" dir="rtl" lang="ar">' + esc(s.nameArabic) + '</span></button>';
    });
    $('surahList').innerHTML = html;
  }

  function renderReader() {
    var s = NurQuran.getSurah(readerSurah);
    if (!s) { readerSurah = null; renderQuranViews(); return; }
    $('readerArabicName').textContent = s.nameArabic;
    $('readerName').textContent = NurQuran.surahName(s, lang);
    $('readerMeta').textContent = NurQuran.revelationType(s, lang) + ' • ' +
      template('ayahsIncluded', { n: digits(s.ayahs.length) });
    var partial = $('readerPartial');
    if (s.number === 2) { partial.textContent = t('partialSurah2'); partial.hidden = false; }
    else if (s.number === 67) { partial.textContent = t('partialSurah67'); partial.hidden = false; }
    else { partial.hidden = true; }
    $('readerReciter').textContent = t('quranReciter');
    var html = '';
    s.ayahs.forEach(function (a) { html += ayahHtml(a, { surah: s.number }); });
    $('readerAyahs').innerHTML = html;
  }

  function renderQuranViews() {
    $('quranListView').hidden = readerSurah !== null;
    $('quranReaderView').hidden = readerSurah === null;
    if (readerSurah !== null) renderReader();
  }

  function renderQuran() {
    var loadingEl = $('quranLoading');
    var errorEl = $('quranError');
    var contentEl = $('quranContent');
    if (!quranLoaded) {
      contentEl.hidden = true;
      errorEl.hidden = true;
      if (quranLoadFailed) {
        loadingEl.hidden = true;
        errorEl.textContent = t('quranLoadError');
        errorEl.hidden = false;
      } else {
        loadingEl.textContent = t('quranLoading');
        loadingEl.hidden = false;
      }
      return;
    }
    loadingEl.hidden = true;
    errorEl.hidden = true;
    contentEl.hidden = false;

    var panel = $('panel-quran');
    panel.classList.remove('qfs-1', 'qfs-2', 'qfs-3', 'qfs-4', 'qfs-5');
    panel.classList.add('qfs-' + fontSize);

    $('dailyEyebrow').textContent = t('dailyEyebrow');
    $('lengthLabel').textContent = t('lengthLabel');
    $('shareAyahText').textContent = t('shareAyah');
    $('quranListTitle').textContent = t('surahListTitle');
    $('quranListNote').textContent = t('surahListNote');
    $('quranBackBtn').textContent = t('backToList');
    $('fontLabel').textContent = t('fontSize');

    document.querySelectorAll('.length-btn').forEach(function (btn) {
      var len = btn.getAttribute('data-length');
      btn.textContent = len === 'full' ? t('fullPassage') : digits(len);
      btn.classList.toggle('active', String(len) === String(dailyLength));
    });
    document.querySelectorAll('.font-btn').forEach(function (btn) {
      var size = parseInt(btn.getAttribute('data-size'), 10);
      btn.classList.toggle('active', size === fontSize);
      btn.title = t('fontSizeNames')[size - 1];
    });

    renderDailyAyah();
    renderSurahList();
    renderQuranViews();
    updateQuranPlayButtons();
  }

  function ensureQuran() {
    if (quranLoaded) return Promise.resolve();
    if (!quranLoadPromise) {
      quranLoadPromise = NurQuran.load().then(function () {
        quranLoaded = true;
      }).catch(function () {
        quranLoadFailed = true;
        quranLoadPromise = null; // allow retry on the next visit
      });
    }
    return quranLoadPromise;
  }

  function setDailyLength(len) {
    dailyLength = len;
    renderQuran();
  }

  function setFontSize(size) {
    if (size < 1 || size > 5) return;
    fontSize = size;
    try { localStorage.setItem('nur-quran-fontsize', String(size)); } catch (e) { /* ignore */ }
    renderQuran();
    if (hadithLoaded) renderHadith();
    if (duaLoaded) renderDua();
  }

  function openSurah(number) {
    if (surahPlay && surahPlay.surah !== number) { stopQuranAudio(); endSurahMode(); }
    readerSurah = number;
    renderQuran();
    $('quranReaderView').scrollIntoView();
  }

  function closeReader() {
    if (surahPlay) { stopQuranAudio(); endSurahMode(); }
    readerSurah = null;
    renderQuran();
  }

  // Share exactly ONE item (the single-item rule).
  // Mobile (navigator.share exists): the native share sheet, unchanged.
  // Desktop (no Web Share API): the app's OWN share sheet (Item 4) with
  // per-platform buttons prefilled with Title + hashtags + description +
  // app link. Intents/links only — no auto-posting, no logins, no APIs.
  function showShareFeedback(feedbackEl, msg) {
    if (!feedbackEl) return;
    feedbackEl.textContent = msg;
    feedbackEl.hidden = false;
    setTimeout(function () { feedbackEl.hidden = true; }, 3000);
  }

  function copyShareText(text, feedbackEl) {
    function legacyCopy() {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); showShareFeedback(feedbackEl, t('copied')); } catch (e) { /* clipboard unavailable */ }
      document.body.removeChild(ta);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showShareFeedback(feedbackEl, t('copied'));
      }, legacyCopy);
    } else {
      legacyCopy();
    }
  }

  // Login-free web share intents. Messenger and Instagram have NO such
  // intent on the web (Messenger needs a Facebook app id; Instagram has
  // no web share endpoint at all) — those two copy the text and open
  // the site instead (see shareViaPlatform). YouTube has no share
  // intent for text — it only appears for video shares (opts.video).
  function shareIntentUrl(platform, title, text) {
    var encText = encodeURIComponent(text);
    var encLink = encodeURIComponent(NurDua.appLink);
    switch (platform) {
      case 'whatsapp': return 'https://wa.me/?text=' + encText;
      case 'facebook': return 'https://www.facebook.com/sharer/sharer.php?u=' + encLink + '&quote=' + encText;
      case 'x': return 'https://twitter.com/intent/tweet?text=' + encText;
      case 'telegram': return 'https://t.me/share/url?url=' + encLink + '&text=' + encText;
      case 'youtube': return 'https://www.youtube.com/upload';
      default: return null;
    }
  }

  var currentShare = null; // { title, text, video, feedbackEl } while the sheet is open

  function openShareSheet(title, text, feedbackEl, opts) {
    currentShare = { title: title, text: text, video: !!(opts && opts.video), feedbackEl: feedbackEl };
    $('shareSheetTitle').textContent = t('shareSheetTitle');
    $('shareSheetNote').textContent = t('shareSheetNote');
    $('shareSheetPreview').textContent = text;
    $('shareSheetCopyBtn').textContent = t('shareSheetCopy');
    $('shareSheetCloseBtn').textContent = t('shareSheetClose');
    // YouTube is for VIDEO shares only — never for text/image shares.
    $('shareYoutubeBtn').hidden = !currentShare.video;
    $('shareModal').hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeShareSheet() {
    $('shareModal').hidden = true;
    document.body.style.overflow = '';
    currentShare = null;
  }

  function shareViaPlatform(platform) {
    if (!currentShare) return;
    var text = currentShare.text;
    if (platform === 'messenger' || platform === 'instagram') {
      copyShareText(text, $('shareSheetFeedback'));
      window.open(platform === 'messenger' ? 'https://www.messenger.com/' : 'https://www.instagram.com/', '_blank');
      closeShareSheet();
      return;
    }
    var url = shareIntentUrl(platform, currentShare.title, text);
    if (url) window.open(url, '_blank');
    closeShareSheet();
  }

  function doShare(title, text, feedbackEl, opts) {
    if (navigator.share) {
      navigator.share({ title: title, text: text }).then(function () {
        showShareFeedback(feedbackEl, t('shared'));
      }, function (err) {
        // User cancelled the share sheet: stay silent. Any other error:
        // fall back to copying.
        if (err && err.name !== 'AbortError') copyShareText(text, feedbackEl);
      });
    } else {
      openShareSheet(title, text, feedbackEl, opts);
    }
  }

  // Share exactly ONE ayah (the daily ayah) — the single-item rule.
  function shareDailyAyah() {
    if (!dailyAyahEntry) return;
    var tr = NurQuran.translationFor(dailyAyahEntry, lang);
    var text = [
      dailyAyahTitle,
      '',
      dailyAyahEntry.arabic,
      tr.text,
      NurQuran.sourceFor(dailyAyahEntry, lang),
      '',
      NurDua.appLink,
      '#নূরবাংলা #NurBangla'
    ].join('\n');
    doShare(dailyAyahTitle, text, $('shareFeedback'));
  }

  // ---- Hadith (Phase 3) ----------------------------------------------------

  function countHadiths(n) {
    return digits(n) + ' ' + t(n === 1 ? 'hadithSingular' : 'hadithPlural');
  }

  function buildHadithPositions() {
    hadithPos = {};
    NurHadith.books().forEach(function (b) {
      b.hadiths.forEach(function (h, i) {
        hadithPos[h.id] = { bookKey: b.key, num: i + 1 };
      });
    });
  }

  // Full hadith block: Arabic + translation in the SELECTED language only
  // (same rule as the Android v1.19 reading view) + narrator + source.
  function hadithFullHtml(entry) {
    return '<p class="h-arabic reveal" dir="rtl" lang="ar">' + esc(entry.arabic) + '</p>' +
      '<p class="h-trans reveal" style="--reveal-delay:80ms">' + esc(NurHadith.translationFor(entry, lang)) + '</p>' +
      '<p class="h-narrator reveal" style="--reveal-delay:160ms">' + esc(NurHadith.narratorFor(entry, lang)) + '</p>' +
      '<p class="h-source reveal" style="--reveal-delay:240ms">' + esc(NurHadith.sourceFor(entry, lang)) + '</p>';
  }

  function snippet(text, maxLen) {
    var s = text || '';
    return s.length > maxLen ? s.slice(0, maxLen) + '…' : s;
  }

  function hadithRowHtml(entry, i) {
    var pos = hadithPos[entry.id] || { num: 0 };
    return '<button type="button" class="hadith-row reveal" style="--reveal-delay:' + Math.min((i || 0) * 40, 300) + 'ms" data-hadith="' + esc(entry.id) + '">' +
      '<span class="hadith-row-num">' + digits(pos.num) + '</span>' +
      '<span class="hadith-row-source">' + esc(NurHadith.sourceFor(entry, lang)) + '</span>' +
      '<p class="hadith-row-snippet">' + esc(snippet(NurHadith.translationFor(entry, lang), 140)) + '</p></button>';
  }

  function renderDailyHadith() {
    var entry = NurHadith.dailyHadith(new Date());
    dailyHadithEntry = entry;
    if (!entry) { $('dailyHadithBody').innerHTML = ''; return; }
    var now = new Date();
    var hijri = NurHijri.fromGregorian(now.getFullYear(), now.getMonth() + 1, now.getDate());
    var hijriText = NurHijri.formatHijriDate(hijri, lang, hijriMonths);
    dailyHadithTitle = template('dailyHadithTitle', {
      source: NurHadith.sourceFor(entry, lang), hijri: hijriText
    });
    $('dailyHadithTitle').textContent = dailyHadithTitle;
    $('dailyHadithBody').innerHTML = hadithFullHtml(entry);
  }

  function renderTopicChips() {
    var html = '';
    NurHadith.topics().forEach(function (topic) {
      var key = 'topic' + topic.key.charAt(0).toUpperCase() + topic.key.slice(1);
      html += '<button type="button" class="chip' + (activeTopic === topic.key ? ' active' : '') +
        '" data-topic="' + topic.key + '">' + esc(t(key)) + '</button>';
    });
    $('topicChips').innerHTML = html;
  }

  function renderBookList() {
    var html = '';
    NurHadith.books().forEach(function (b, i) {
      html += '<button type="button" class="book-row reveal" style="--reveal-delay:' + Math.min(i * 40, 300) + 'ms" data-book="' + esc(b.key) + '">' +
        '<span class="book-icon" aria-hidden="true">📖</span>' +
        '<span class="book-names"><span class="book-name">' + esc(NurHadith.bookName(b, lang)) + '</span>' +
        '<span class="book-meta">' + esc(countHadiths(b.count)) + '</span></span>' +
        '<span class="book-count">' + digits(b.count) + '</span></button>';
    });
    $('bookList').innerHTML = html;
  }

  function currentSearchResults() {
    if (activeTopic) return NurHadith.searchTopic(activeTopic);
    if (searchQuery.trim()) return NurHadith.search(searchQuery);
    return null; // no search active — show the book list instead
  }

  function renderSearchResults() {
    var results = currentSearchResults();
    var wrap = $('hadithSearchResults');
    if (!results) {
      wrap.hidden = true;
      $('hadithBookListWrap').hidden = false;
      return;
    }
    $('hadithBookListWrap').hidden = true;
    wrap.hidden = false;
    $('searchResultsTitle').textContent = template('searchResults', { n: digits(results.length) });
    var noEl = $('noResultsText');
    if (!results.length) {
      noEl.textContent = t('noResults');
      noEl.hidden = false;
      $('searchResultsList').innerHTML = '';
      return;
    }
    noEl.hidden = true;
    $('searchResultsList').innerHTML = results.map(hadithRowHtml).join('');
  }

  function renderBookView() {
    var b = NurHadith.getBook(hadithBookKey);
    if (!b) { hadithView = 'library'; renderHadithViews(); return; }
    $('bookViewName').textContent = NurHadith.bookName(b, lang);
    $('bookViewMeta').textContent = countHadiths(b.count);
    $('readBookBtn').textContent = t('readBook');
    $('bookHadithList').innerHTML = b.hadiths.map(hadithRowHtml).join('');
  }

  function renderReaderView() {
    var entry = NurHadith.getById(readerHadithId);
    if (!entry) { hadithView = 'library'; renderHadithViews(); return; }
    $('hadithReaderBody').innerHTML = hadithFullHtml(entry);
  }

  // Book Reader: translation ONLY in the app-selected language, NO Arabic
  // (the user's explicit decision — applies only to this mode).
  function renderBookReaderView() {
    var b = NurHadith.getBook(hadithBookKey);
    if (!b) { hadithView = 'library'; renderHadithViews(); return; }
    var bookLabel = NurHadith.bookName(b, lang);
    $('bookReaderName').textContent = bookLabel;
    $('bookReaderMeta').textContent = countHadiths(b.count);
    // Book Reader audio (Item 8): a Play button on every row, but ONLY
    // for books enabled in BOOK_AUDIO (Bukhari first). The reader stays
    // translation-only — no Arabic is added. Other books stay text-only.
    var hasAudio = !!BOOK_AUDIO[b.key];
    var html = '';
    b.hadiths.forEach(function (h, i) {
      html += '<div class="br-item reveal" style="--reveal-delay:' + Math.min(i * 40, 300) + 'ms">' +
        '<p class="br-head">' + esc(bookLabel) + ' • ' +
        esc(template('hadithNumber', { n: digits(i + 1) })) + '</p>' +
        '<p class="br-text">' + esc(NurHadith.translationFor(h, lang)) + '</p>' +
        '<p class="br-source">' + esc(NurHadith.sourceFor(h, lang)) + '</p>';
      if (hasAudio) {
        html += '<div class="br-audio-row"><button type="button" class="br-play-btn" data-hadith="' + esc(h.id) + '">' +
          esc(t('playAudio')) + ' • ' + esc(t('banglaAudio')) + '</button></div>';
      }
      html += '</div>';
    });
    $('bookReaderBody').innerHTML = html;
  }

  function renderHadithViews() {
    $('hadithLibraryView').hidden = hadithView !== 'library';
    $('hadithBookView').hidden = hadithView !== 'book';
    $('hadithReaderView').hidden = hadithView !== 'reader';
    $('hadithBookReaderView').hidden = hadithView !== 'bookreader';
    if (hadithView === 'book') renderBookView();
    if (hadithView === 'reader') renderReaderView();
    if (hadithView === 'bookreader') renderBookReaderView();
  }

  function renderHadith() {
    var loadingEl = $('hadithLoading');
    var errorEl = $('hadithError');
    var contentEl = $('hadithContent');
    if (!hadithLoaded) {
      contentEl.hidden = true;
      errorEl.hidden = true;
      if (hadithLoadFailed) {
        loadingEl.hidden = true;
        errorEl.textContent = t('hadithLoadError');
        errorEl.hidden = false;
      } else {
        loadingEl.textContent = t('hadithLoading');
        loadingEl.hidden = false;
      }
      return;
    }
    loadingEl.hidden = true;
    errorEl.hidden = true;
    contentEl.hidden = false;

    var panel = $('panel-hadith');
    panel.classList.remove('hfs-1', 'hfs-2', 'hfs-3', 'hfs-4', 'hfs-5');
    panel.classList.add('hfs-' + fontSize);

    $('dailyHadithEyebrow').textContent = t('dailyHadithEyebrow');
    $('shareHadithText').textContent = t('shareHadith');
    $('shareReaderHadithText').textContent = t('shareHadith');
    $('hadithLibraryTitle').textContent = t('libraryTitle');
    $('hadithLibraryNote').textContent = template('libraryNote', {
      books: digits(NurHadith.books().length),
      total: digits(NurHadith.all().length)
    });
    $('hadithSearch').placeholder = t('searchPlaceholder');
    $('hadithBookBackBtn').textContent = t('backToLibrary');
    $('hadithReaderBackBtn').textContent = t('backToBook');
    $('hadithBookReaderBackBtn').textContent = t('backToBook');
    $('hadithFontLabel').textContent = t('fontSize');

    document.querySelectorAll('#hadithFontBtns .font-btn').forEach(function (btn) {
      var size = parseInt(btn.getAttribute('data-size'), 10);
      btn.classList.toggle('active', size === fontSize);
      btn.title = t('fontSizeNames')[size - 1];
    });
    document.querySelectorAll('.speed-btn').forEach(function (btn) {
      btn.classList.toggle('active', parseFloat(btn.getAttribute('data-speed')) === audioSpeed);
    });

    // A re-render clears transient audio messages; the play buttons below
    // still reflect the live player state.
    $('dailyAudioStatus').hidden = true;
    $('readerAudioStatus').hidden = true;
    $('bookReaderAudioStatus').hidden = true;

    renderDailyHadith();
    renderTopicChips();
    renderBookList();
    renderSearchResults();
    renderHadithViews();
    updatePlayButtons();
  }

  function ensureHadith() {
    if (hadithLoaded) return Promise.resolve();
    if (!hadithLoadPromise) {
      hadithLoadPromise = NurHadith.load().then(function () {
        hadithLoaded = true;
        buildHadithPositions();
      }).catch(function () {
        hadithLoadFailed = true;
        hadithLoadPromise = null; // allow retry on the next visit
      });
    }
    return hadithLoadPromise;
  }

  function openBook(key) {
    hadithBookKey = key;
    hadithView = 'book';
    renderHadith();
    $('hadithBookView').scrollIntoView();
  }

  function openReader(id) {
    readerHadithId = id;
    hadithView = 'reader';
    renderHadith();
    $('hadithReaderView').scrollIntoView();
  }

  function openBookReader() {
    hadithView = 'bookreader';
    renderHadith();
    $('hadithBookReaderView').scrollIntoView();
  }

  function backToLibrary() {
    hadithView = 'library';
    hadithBookKey = null;
    readerHadithId = null;
    renderHadith();
  }

  function backFromReader() {
    readerHadithId = null;
    hadithView = hadithBookKey ? 'book' : 'library';
    renderHadith();
    if (hadithView === 'book') $('hadithBookView').scrollIntoView();
  }

  // ---- Hadith audio ---------------------------------------------------------

  function getAudio() {
    if (!audio) {
      audio = new Audio();
      audio.preload = 'none';
      audio.addEventListener('ended', function () {
        audioPlayingId = null;
        updatePlayButtons();
      });
      audio.addEventListener('playing', updatePlayButtons);
      audio.addEventListener('pause', updatePlayButtons);
      // Load failure (e.g. 404 on the v1 URL): retry ONCE with v2.
      // If v2 also fails, the hadith has no audio yet.
      audio.addEventListener('error', function () {
        if (!audioPlayingId) return;
        if (!audioTriedV2) {
          audioTriedV2 = true;
          audio.src = NurHadith.audioUrlV2(audioPlayingId);
          audio.play().catch(function () { /* error event fires again if v2 fails */ });
        } else {
          audioFailed();
        }
      });
    }
    return audio;
  }

  function audioFailed() {
    var context = audioContext;
    audioPlayingId = null;
    updatePlayButtons();
    var el = context === 'reader' ? $('readerAudioStatus')
      : context === 'bookreader' ? $('bookReaderAudioStatus') : $('dailyAudioStatus');
    el.textContent = t('audioComingSoon');
    el.hidden = false;
  }

  function stopAudio() {
    if (!audio) return;
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
    audioPlayingId = null;
    updatePlayButtons();
  }

  function updatePlayButtons() {
    function labelFor(id) {
      if (audio && audioPlayingId === id && !audio.paused) return t('pauseAudio');
      return t('playAudio');
    }
    if (dailyHadithEntry) $('dailyPlayBtn').textContent = labelFor(dailyHadithEntry.id);
    if (readerHadithId) $('readerPlayBtn').textContent = labelFor(readerHadithId);
    // Book Reader rows (Item 8): every Bukhari row's button follows the
    // same player state (playing another hadith flips this one back).
    document.querySelectorAll('.br-play-btn').forEach(function (btn) {
      btn.textContent = labelFor(btn.getAttribute('data-hadith')) + ' • ' + t('banglaAudio');
    });
  }

  function playHadith(id, context) {
    if (!id) return;
    // One audio at a time: stop any Quran recitation first.
    if (quranAudio && quranPlayingKey) { stopQuranAudio(); endSurahMode(); }
    var a = getAudio();
    if (audioPlayingId === id) {
      if (a.paused) {
        a.play().catch(function () { /* error event handles load failures */ });
      } else {
        a.pause();
      }
      updatePlayButtons();
      return;
    }
    stopAudio();
    audioPlayingId = id;
    audioContext = context;
    audioTriedV2 = false;
    a.playbackRate = audioSpeed;
    a.src = NurHadith.audioUrlV1(id);
    var statusEl = context === 'reader' ? $('readerAudioStatus')
      : context === 'bookreader' ? $('bookReaderAudioStatus') : $('dailyAudioStatus');
    statusEl.textContent = t('audioLoading');
    statusEl.hidden = false;
    a.play().then(function () {
      statusEl.hidden = true;
      updatePlayButtons();
    }).catch(function () {
      // play() rejected (load error surfaced here instead of the error
      // event): the error event normally does the v2 retry; if it already
      // ran, src is v2 and there is nothing more to do.
      if (!audioTriedV2 && a.src === NurHadith.audioUrlV1(id)) {
        audioTriedV2 = true;
        a.src = NurHadith.audioUrlV2(id);
        a.play().catch(function () { /* error event handles v2 failure */ });
      }
    });
    updatePlayButtons();
  }

  function setAudioSpeed(speed) {
    if ([0.75, 1, 1.25, 1.5].indexOf(speed) === -1) return;
    audioSpeed = speed;
    try { localStorage.setItem('nur-hadith-speed', String(speed)); } catch (e) { /* ignore */ }
    if (audio) audio.playbackRate = speed;
    document.querySelectorAll('.speed-btn').forEach(function (btn) {
      btn.classList.toggle('active', parseFloat(btn.getAttribute('data-speed')) === speed);
    });
  }

  // ---- Quran audio (Fix 1) ---------------------------------------------------
  // EveryAyah, Mishary Rashid Alafasy — same reciter as the Android app.
  // One shared <audio> element; playing another ayah stops the current one,
  // and Quran / hadith audio never play at the same time.

  function getQuranAudio() {
    if (!quranAudio) {
      quranAudio = new Audio();
      quranAudio.preload = 'none';
      quranAudio.addEventListener('ended', function () {
        if (surahPlay) { advanceSurahPlayback(); return; }
        quranPlayingKey = null;
        updateQuranPlayButtons();
      });
      quranAudio.addEventListener('playing', updateQuranPlayButtons);
      quranAudio.addEventListener('pause', updateQuranPlayButtons);
      quranAudio.addEventListener('error', function () {
        if (!quranPlayingKey) return;
        if (surahPlay) {
          // Skip a broken file and continue with the next ayah; if it was
          // the last one, surah mode ends and the status is shown.
          if (!advanceSurahPlayback()) setQuranAudioStatus(t('audioComingSoon'));
          return;
        }
        quranPlayingKey = null;
        updateQuranPlayButtons();
        setQuranAudioStatus(t('audioComingSoon'));
      });
    }
    return quranAudio;
  }

  function setQuranAudioStatus(msg) {
    ['quranAudioStatus', 'readerAudioStatus'].forEach(function (id) {
      var el = $(id);
      if (!el) return;
      el.textContent = msg;
      el.hidden = false;
    });
  }

  function hideQuranAudioStatus() {
    ['quranAudioStatus', 'readerAudioStatus'].forEach(function (id) {
      var el = $(id);
      if (el) el.hidden = true;
    });
  }

  function stopQuranAudio() {
    if (!quranAudio) return;
    quranAudio.pause();
    quranAudio.removeAttribute('src');
    quranAudio.load();
    quranPlayingKey = null;
    hideQuranAudioStatus();
    updateQuranPlayButtons();
  }

  // ---- Whole-surah playback ----------------------------------------------
  // One tap plays the open surah from its first ayah to its last; the
  // 'ended' event advances to the next ayah. Tapping the surah button
  // again, tapping any single-ayah play button, or starting hadith audio
  // ends surah mode.

  function endSurahMode() {
    if (!surahPlay) return;
    surahPlay = null;
    updateSurahPlayButton();
  }

  function updateSurahPlayButton() {
    var btn = $('readerSurahPlayBtn');
    if (!btn) return;
    var active = !!surahPlay;
    btn.textContent = active ? t('stopWholeSurah') : t('playWholeSurah');
    btn.classList.toggle('playing', active);
    btn.hidden = readerSurah === null;
  }

  // Load + play one ayah, without toggling and without touching surah mode.
  // Used by playQuranAyah for a fresh ayah and by advanceSurahPlayback.
  function startQuranAyah(surah, ayah) {
    surah = parseInt(surah, 10);
    ayah = parseInt(ayah, 10);
    if (!surah || !ayah) return;
    var key = 's' + pad3(surah) + 'a' + pad3(ayah);
    var a = getQuranAudio();
    // One audio at a time: stop any hadith audio first.
    if (audio && audioPlayingId) stopAudio();
    stopQuranAudio();
    hideQuranAudioStatus();
    quranPlayingKey = key;
    a.src = NurQuran.audioUrl(surah, ayah);
    setQuranAudioStatus(t('audioLoading'));
    a.play().then(function () {
      hideQuranAudioStatus();
      updateQuranPlayButtons();
    }).catch(function () {
      // The error event normally handles load failures; if play() rejected
      // with a media error already set, skip to the next ayah in surah
      // mode, otherwise reset the button state.
      if (quranPlayingKey === key && a.error) {
        if (surahPlay) {
          if (!advanceSurahPlayback()) setQuranAudioStatus(t('audioComingSoon'));
        } else {
          quranPlayingKey = null;
          updateQuranPlayButtons();
          setQuranAudioStatus(t('audioComingSoon'));
        }
      }
    });
    updateQuranPlayButtons();
  }

  // Move to the next ayah of the surah; returns false when finished.
  function advanceSurahPlayback() {
    if (!surahPlay) return false;
    surahPlay.index += 1;
    if (surahPlay.index >= surahPlay.ayahs.length) {
      endSurahMode();
      quranPlayingKey = null; // nothing is playing once the surah has ended
      updateQuranPlayButtons();
      return false;
    }
    startQuranAyah(surahPlay.surah, surahPlay.ayahs[surahPlay.index]);
    return true;
  }

  function toggleWholeSurah() {
    if (readerSurah === null) return;
    if (surahPlay) {
      stopQuranAudio();
      endSurahMode();
      return;
    }
    var s = NurQuran.getSurah(readerSurah);
    if (!s || !s.ayahs || !s.ayahs.length) return;
    var nums = s.ayahs.map(function (a) { return a.number; });
    surahPlay = { surah: s.number, ayahs: nums, index: 0 };
    updateSurahPlayButton();
    startQuranAyah(s.number, nums[0]);
  }

  function updateQuranPlayButtons() {
    document.querySelectorAll('.q-play-btn').forEach(function (btn) {
      var isPlaying = quranAudio && quranPlayingKey === btn.getAttribute('data-key') && !quranAudio.paused;
      btn.textContent = isPlaying ? t('pauseAudio') : t('playAudio');
      btn.classList.toggle('playing', !!isPlaying);
    });
    // Highlight the ayah that is playing right now.
    document.querySelectorAll('.q-ayah[data-key]').forEach(function (el) {
      var playing = quranAudio && quranPlayingKey === el.getAttribute('data-key') && !quranAudio.paused;
      el.classList.toggle('q-playing', !!playing);
    });
    updateSurahPlayButton();
  }

  function playQuranAyah(surah, ayah) {
    surah = parseInt(surah, 10);
    ayah = parseInt(ayah, 10);
    if (!surah || !ayah) return;
    var key = 's' + pad3(surah) + 'a' + pad3(ayah);
    var a = getQuranAudio();
    if (quranPlayingKey === key) {
      if (a.paused) { a.play().catch(function () { /* error event handles it */ }); }
      else { a.pause(); }
      updateQuranPlayButtons();
      return;
    }
    // A single-ayah tap cancels whole-surah mode.
    if (surahPlay) endSurahMode();
    startQuranAyah(surah, ayah);
  }

  // Share exactly ONE hadith — the single-item rule.
  function shareHadith(entry, title, feedbackEl) {
    if (!entry) return;
    var text = [
      title,
      '',
      entry.arabic,
      NurHadith.translationFor(entry, lang),
      NurHadith.sourceFor(entry, lang),
      '',
      NurDua.appLink,
      '#নূরবাংলা #NurBangla'
    ].join('\n');
    doShare(title, text, feedbackEl);
  }

  function shareDailyHadith() {
    shareHadith(dailyHadithEntry, dailyHadithTitle, $('hadithShareFeedback'));
  }

  function shareReaderHadith() {
    var entry = NurHadith.getById(readerHadithId);
    if (!entry) return;
    var now = new Date();
    var hijri = NurHijri.fromGregorian(now.getFullYear(), now.getMonth() + 1, now.getDate());
    var hijriText = NurHijri.formatHijriDate(hijri, lang, hijriMonths);
    var title = template('dailyHadithTitle', {
      source: NurHadith.sourceFor(entry, lang), hijri: hijriText
    });
    shareHadith(entry, title, $('readerShareFeedback'));
  }

  // ---- Dua (Phase 4) --------------------------------------------------------

  function countDuas(n) {
    return digits(n) + ' ' + t(n === 1 ? 'duaSingular' : 'duaPlural');
  }

  function duaRowHtml(entry, i) {
    return '<button type="button" class="dua-row reveal" style="--reveal-delay:' + Math.min((i || 0) * 40, 300) + 'ms" data-dua="' + esc(entry.id) + '">' +
      '<span class="dua-row-title">' + esc(NurDua.titleFor(entry, lang)) + '</span>' +
      '<span class="dua-row-snippet">' + esc(snippet(NurDua.meaningFor(entry, lang), 110)) + '</span></button>';
  }

  function renderDuaGroups() {
    var html = '';
    NurDua.categories().forEach(function (g) {
      html += '<h3 class="dua-group-title">' + esc(NurDua.categoryName(g, lang)) +
        ' <span class="dua-group-count">' + esc(countDuas(g.count)) + '</span></h3>' +
        '<div class="dua-list">' + g.duas.map(duaRowHtml).join('') + '</div>';
    });
    $('duaGroups').innerHTML = html;
  }

  function renderDuaSearch() {
    var wrap = $('duaSearchResults');
    var q = duaSearchQuery.trim();
    if (!q) {
      wrap.hidden = true;
      $('duaGroups').hidden = false;
      return;
    }
    $('duaGroups').hidden = true;
    wrap.hidden = false;
    var results = NurDua.search(q, lang);
    $('duaSearchResultsTitle').textContent = template('duaSearchResults', { n: digits(results.length) });
    var noEl = $('duaNoResults');
    if (!results.length) {
      noEl.textContent = t('duaNoResults');
      noEl.hidden = false;
      $('duaSearchList').innerHTML = '';
      return;
    }
    noEl.hidden = true;
    $('duaSearchList').innerHTML = results.map(duaRowHtml).join('');
  }

  // Detail view — sections in the Android v1.20 order, driven by
  // NurDua.detailSections() so the order is asserted by the Node test:
  // heading -> benefit (omitted when none verified) -> translation ->
  // transliteration -> arabic -> when/how -> reference.
  function duaDetailHtml(entry) {
    var html = '';
    NurDua.detailSections(entry, lang).forEach(function (key, si) {
      var dly = ' style="--reveal-delay:' + Math.min(si * 80, 400) + 'ms"';
      if (key === 'heading') {
        html += '<h2 class="d-title reveal"' + dly + '>' + esc(NurDua.titleFor(entry, lang)) + '</h2>';
      } else if (key === 'benefit') {
        html += '<div class="d-section reveal"' + dly + '><p class="d-label">' + esc(t('benefitLabel')) + '</p>' +
          '<p class="d-benefit">' + esc(NurDua.benefitFor(entry, lang)) + '</p></div>';
      } else if (key === 'translation') {
        html += '<div class="d-section reveal"' + dly + '><p class="d-label">' + esc(t('translationLabel')) + '</p>' +
          '<p class="d-trans">' + esc(NurDua.meaningFor(entry, lang)) + '</p></div>';
      } else if (key === 'transliteration') {
        html += '<div class="d-section reveal"' + dly + '><p class="d-label">' + esc(t('transliterationLabel')) + '</p>' +
          '<p class="d-translit">' + esc(NurDua.transliterationFor(entry, lang)) + '</p></div>';
      } else if (key === 'arabic') {
        html += '<div class="d-section reveal"' + dly + '><p class="d-label">' + esc(t('arabicLabel')) + '</p>' +
          '<p class="d-arabic" dir="rtl" lang="ar">' + esc(entry.arabic) + '</p></div>';
      } else if (key === 'whenhow') {
        html += '<div class="d-section reveal"' + dly + '><p class="d-label">' + esc(t('whenLabel')) + '</p>' +
          '<p class="d-whenhow">' + esc(NurDua.whenFor(entry, lang)) + '</p>' +
          '<p class="d-label">' + esc(t('howLabel')) + '</p>' +
          '<p class="d-whenhow">' + esc(NurDua.howFor(entry, lang)) + '</p></div>';
      } else if (key === 'reference') {
        html += '<p class="d-reference reveal"' + dly + '>' + esc(t('referenceLabel')) + ': ' +
          esc(NurDua.referenceFor(entry, lang)) + '</p>';
      }
    });
    return html;
  }

  function renderDuaDetail() {
    var entry = NurDua.getById(duaId);
    if (!entry) { duaView = 'list'; renderDuaViews(); return; }
    $('duaDetailBody').innerHTML = duaDetailHtml(entry);
  }

  function renderDuaViews() {
    $('duaListView').hidden = duaView !== 'list';
    $('duaDetailView').hidden = duaView !== 'detail';
    if (duaView === 'detail') renderDuaDetail();
  }

  function renderDua() {
    var loadingEl = $('duaLoading');
    var errorEl = $('duaError');
    var contentEl = $('duaContent');
    if (!duaLoaded) {
      contentEl.hidden = true;
      errorEl.hidden = true;
      if (duaLoadFailed) {
        loadingEl.hidden = true;
        errorEl.textContent = t('duaLoadError');
        errorEl.hidden = false;
      } else {
        loadingEl.textContent = t('duaLoading');
        loadingEl.hidden = false;
      }
      return;
    }
    loadingEl.hidden = true;
    errorEl.hidden = true;
    contentEl.hidden = false;

    var panel = $('panel-dua');
    panel.classList.remove('dfs-1', 'dfs-2', 'dfs-3', 'dfs-4', 'dfs-5');
    panel.classList.add('dfs-' + fontSize);

    $('duaListTitle').textContent = t('duaListTitle');
    $('duaListNote').textContent = template('duaListNote', {
      total: digits(NurDua.all().length),
      cats: digits(NurDua.categories().length)
    });
    $('duaSearch').placeholder = t('duaSearchPlaceholder');
    $('duaBackBtn').textContent = t('backToDuaList');
    $('shareDuaText').textContent = t('shareDua');
    $('duaShareFeedback').hidden = true;

    renderDuaGroups();
    renderDuaSearch();
    renderDuaViews();
  }

  function ensureDua() {
    if (duaLoaded) return Promise.resolve();
    if (!duaLoadPromise) {
      duaLoadPromise = NurDua.load().then(function () {
        duaLoaded = true;
      }).catch(function () {
        duaLoadFailed = true;
        duaLoadPromise = null; // allow retry on the next visit
      });
    }
    return duaLoadPromise;
  }

  function openDua(id) {
    duaId = id;
    duaView = 'detail';
    renderDua();
    $('duaDetailView').scrollIntoView();
  }

  function closeDuaDetail() {
    duaId = null;
    duaView = 'list';
    renderDua();
  }

  // Share exactly ONE dua — the single-item rule. Text share only.
  function shareDua() {
    var entry = NurDua.getById(duaId);
    if (!entry) return;
    var now = new Date();
    var hijri = NurHijri.fromGregorian(now.getFullYear(), now.getMonth() + 1, now.getDate());
    var hijriText = NurHijri.formatHijriDate(hijri, lang, hijriMonths);
    var title = NurDua.shareTitle(entry, lang, hijriText);
    var text = NurDua.buildShareText(entry, lang, hijriText);
    doShare(title, text, $('duaShareFeedback'));
  }

  function renderStaticText() {
    document.documentElement.lang = lang === 'bn' ? 'bn' : lang === 'hi' ? 'hi' : 'en';
    $('tabPrayer').textContent = t('prayer');
    $('tabQuran').textContent = t('quran');
    $('tabHadith').textContent = t('hadith');
    $('tabDua').textContent = t('dua');
    $('districtLabel').textContent = t('district');
    $('gpsBtnText').textContent = t('gpsBtn');
    $('timetableTitle').textContent = t('timetable');
    $('sehriLabel').textContent = t('sehriEnd');
    $('iftarLabel').textContent = t('iftar');
    $('footerText').textContent = t('footer');

    document.querySelectorAll('.lang-btn').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-lang') === lang);
    });
  }

  function renderAll() {
    renderStaticText();
    renderHeader();
    buildDistrictSelect();
    renderLocation();
    computeSchedule();
    renderTimetable();
    renderWaqtAndCountdown();
    if (quranLoaded) renderQuran();
    if (hadithLoaded) renderHadith();
    if (duaLoaded) renderDua();
  }

  // ---- Events ---------------------------------------------------------------

  function setLanguage(newLang) {
    if (LANGS.indexOf(newLang) === -1) return;
    lang = newLang;
    try { localStorage.setItem('nur-lang', lang); } catch (e) { /* ignore */ }
    renderAll();
  }

  function setDistrict(districtId) {
    var d = districts.find(function (x) { return x.id === districtId; });
    if (!d) return;
    location = { type: 'district', districtId: d.id, lat: d.lat, lon: d.lon };
    try { localStorage.setItem('nur-district', d.id); } catch (e) { /* ignore */ }
    $('gpsError').hidden = true;
    renderLocation();
    computeSchedule();
    renderTimetable();
    renderWaqtAndCountdown();
  }

  // Where the shown times come from (Item 2, Dec 2026): the LAST SELECTED
  // district (or the previous GPS location) — never "Dhaka" unless Dhaka
  // is the district actually selected. Message text only; no district
  // logic changes.
  function gpsFallbackPlace() {
    if (location.type === 'district') {
      var d = districts.find(function (x) { return x.id === location.districtId; });
      var name = d ? (lang === 'bn' ? d.nameBn : d.nameEn) : location.districtId;
      return template('gpsPlaceDistrict', { name: name });
    }
    return t('gpsPlaceGps');
  }
  function gpsFallbackMessage(key) {
    return template(key, { place: gpsFallbackPlace() });
  }

  function useGps() {
    var errEl = $('gpsError');
    errEl.hidden = true;
    if (!('geolocation' in navigator)) {
      errEl.textContent = gpsFallbackMessage('gpsUnsupported');
      errEl.hidden = false;
      return;
    }
    $('gpsBtnText').textContent = t('gpsLocating');
    navigator.geolocation.getCurrentPosition(
      function (pos) {
        location = { type: 'gps', lat: pos.coords.latitude, lon: pos.coords.longitude };
        $('gpsBtnText').textContent = t('gpsBtn');
        renderLocation();
        computeSchedule();
        renderTimetable();
        renderWaqtAndCountdown();
      },
      function (err) {
        $('gpsBtnText').textContent = t('gpsBtn');
        errEl.textContent = gpsFallbackMessage((err && err.code === err.TIMEOUT) ? 'gpsTimeout' : 'gpsDenied');
        errEl.hidden = false;
        // Keep the previous location (last selected district / previous
        // GPS location) — nothing else changes.
      },
      { timeout: 10000, maximumAge: 600000 }
    );
  }

  function switchTab(tabName) {
    document.querySelectorAll('.tab-btn').forEach(function (btn) {
      var active = btn.getAttribute('data-tab') === tabName;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    ['prayer', 'quran', 'hadith', 'dua'].forEach(function (name) {
      $('panel-' + name).hidden = name !== tabName;
    });
    if (tabName === 'quran') {
      renderQuran(); // shows the loading state on first visit
      ensureQuran().then(renderQuran);
    }
    if (tabName === 'hadith') {
      renderHadith(); // shows the loading state on first visit
      ensureHadith().then(renderHadith);
    }
    if (tabName === 'dua') {
      renderDua(); // shows the loading state on first visit
      ensureDua().then(renderDua);
    }
  }

  // ---- Boot -----------------------------------------------------------------

  function init() {
    document.querySelectorAll('.lang-btn').forEach(function (btn) {
      btn.addEventListener('click', function () { setLanguage(btn.getAttribute('data-lang')); });
    });
    document.querySelectorAll('.tab-btn').forEach(function (btn) {
      btn.addEventListener('click', function () { switchTab(btn.getAttribute('data-tab')); });
    });
    $('districtSelect').addEventListener('change', function (e) { setDistrict(e.target.value); });
    $('gpsBtn').addEventListener('click', useGps);

    // Prayer guides (Fix 3) — delegation, timetable rows re-render.
    $('timetable').addEventListener('click', function (e) {
      var btn = e.target.closest('.guide-btn');
      if (btn) openPrayerGuide(btn.getAttribute('data-prayer'));
    });
    $('guideCloseBtn').addEventListener('click', closePrayerGuide);
    $('guideOverlay').addEventListener('click', closePrayerGuide);
    $('guideBody').addEventListener('click', function (e) {
      var btn = e.target.closest('.guide-gender-btn');
      if (!btn || !currentGuideKey) return;
      guideGender = btn.getAttribute('data-gender') === 'woman' ? 'woman' : 'man';
      renderGuideBody(currentGuideKey);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !$('guideModal').hidden) closePrayerGuide();
      if (e.key === 'Escape' && !$('shareModal').hidden) closeShareSheet();
    });

    // Share sheet (Item 4) — delegation, the sheet is re-opened per share.
    $('shareSheetCloseBtn').addEventListener('click', closeShareSheet);
    $('shareOverlay').addEventListener('click', closeShareSheet);
    $('shareSheetCopyBtn').addEventListener('click', function () {
      if (currentShare) copyShareText(currentShare.text, $('shareSheetFeedback'));
    });
    $('sharePlatforms').addEventListener('click', function (e) {
      var btn = e.target.closest('.share-platform-btn');
      if (!btn || !currentShare) return;
      shareViaPlatform(btn.getAttribute('data-platform'));
    });

    // Side panel quick links (Fix 2).
    $('sidePanel').addEventListener('click', function (e) {
      var btn = e.target.closest('.side-link');
      if (!btn) return;
      switchTab(btn.getAttribute('data-goto'));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // Quran (Phase 2) events.
    document.querySelectorAll('.length-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var len = btn.getAttribute('data-length');
        setDailyLength(len === 'full' ? 'full' : parseInt(len, 10));
      });
    });
    document.querySelectorAll('.font-btn').forEach(function (btn) {
      btn.addEventListener('click', function () { setFontSize(parseInt(btn.getAttribute('data-size'), 10)); });
    });
    $('shareAyahBtn').addEventListener('click', shareDailyAyah);
    $('quranBackBtn').addEventListener('click', closeReader);
    $('readerSurahPlayBtn').addEventListener('click', toggleWholeSurah);
    $('surahList').addEventListener('click', function (e) {
      var row = e.target.closest('.surah-row');
      if (row) openSurah(parseInt(row.getAttribute('data-surah'), 10));
    });
    // Quran audio (Fix 1) — delegation, ayah blocks re-render.
    $('dailyAyahs').addEventListener('click', function (e) {
      var btn = e.target.closest('.q-play-btn');
      if (btn) playQuranAyah(btn.getAttribute('data-surah'), btn.getAttribute('data-ayah'));
    });
    $('readerAyahs').addEventListener('click', function (e) {
      var btn = e.target.closest('.q-play-btn');
      if (btn) playQuranAyah(btn.getAttribute('data-surah'), btn.getAttribute('data-ayah'));
    });

    // Hadith (Phase 3) events.
    $('dailyPlayBtn').addEventListener('click', function () {
      if (dailyHadithEntry) playHadith(dailyHadithEntry.id, 'daily');
    });
    $('readerPlayBtn').addEventListener('click', function () {
      if (readerHadithId) playHadith(readerHadithId, 'reader');
    });
    document.querySelectorAll('.speed-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        setAudioSpeed(parseFloat(btn.getAttribute('data-speed')));
      });
    });
    $('shareHadithBtn').addEventListener('click', shareDailyHadith);
    $('shareReaderHadithBtn').addEventListener('click', shareReaderHadith);
    $('hadithSearch').addEventListener('input', function (e) {
      searchQuery = e.target.value;
      activeTopic = null;
      renderTopicChips();
      renderSearchResults();
    });
    $('topicChips').addEventListener('click', function (e) {
      var chip = e.target.closest('.chip');
      if (!chip) return;
      var topic = chip.getAttribute('data-topic');
      activeTopic = activeTopic === topic ? null : topic;
      searchQuery = '';
      $('hadithSearch').value = '';
      renderTopicChips();
      renderSearchResults();
    });
    $('bookList').addEventListener('click', function (e) {
      var row = e.target.closest('.book-row');
      if (row) openBook(row.getAttribute('data-book'));
    });
    $('bookHadithList').addEventListener('click', function (e) {
      var row = e.target.closest('.hadith-row');
      if (row) openReader(row.getAttribute('data-hadith'));
    });
    $('searchResultsList').addEventListener('click', function (e) {
      var row = e.target.closest('.hadith-row');
      if (row) openReader(row.getAttribute('data-hadith'));
    });
    $('hadithBookBackBtn').addEventListener('click', backToLibrary);
    $('hadithReaderBackBtn').addEventListener('click', backFromReader);
    $('hadithBookReaderBackBtn').addEventListener('click', backFromReader);
    $('readBookBtn').addEventListener('click', openBookReader);
    // Book Reader audio (Item 8) — delegation, rows re-render per book.
    $('bookReaderBody').addEventListener('click', function (e) {
      var btn = e.target.closest('.br-play-btn');
      if (btn) playHadith(btn.getAttribute('data-hadith'), 'bookreader');
    });

    // Dua (Phase 4) events.
    $('duaSearch').addEventListener('input', function (e) {
      duaSearchQuery = e.target.value;
      renderDuaSearch();
    });
    $('duaGroups').addEventListener('click', function (e) {
      var row = e.target.closest('.dua-row');
      if (row) openDua(row.getAttribute('data-dua'));
    });
    $('duaSearchList').addEventListener('click', function (e) {
      var row = e.target.closest('.dua-row');
      if (row) openDua(row.getAttribute('data-dua'));
    });
    $('duaBackBtn').addEventListener('click', closeDuaDetail);
    $('shareDuaBtn').addEventListener('click', shareDua);

    Promise.all([
      fetch('data/districts.json').then(function (r) { return r.json(); }),
      fetch('data/hijri_months.json').then(function (r) { return r.json(); })
    ]).then(function (results) {
      districts = results[0];
      hijriMonths = results[1];
      // Restore saved district coords (default Dhaka if unknown id).
      var saved = districts.find(function (x) { return x.id === location.districtId; });
      if (saved) { location.lat = saved.lat; location.lon = saved.lon; }
      else { location.districtId = DEFAULT_DISTRICT; location.lat = 23.8103; location.lon = 90.4125; }
      renderAll();
      // Live countdown + waqt, every second. Recompute the day's schedule
      // if the date rolled over while the page was open.
      setInterval(function () {
        var now = new Date();
        var key = now.getFullYear() + '-' + (now.getMonth() + 1) + '-' + now.getDate();
        if (key !== currentDateKey) {
          renderHeader();
          computeSchedule();
          renderTimetable();
          if (quranLoaded) renderQuran(); // daily ayah rotates at midnight
          if (hadithLoaded) renderHadith(); // daily hadith rotates at midnight
        }
        renderWaqtAndCountdown();
      }, 1000);
    }).catch(function (err) {
      $('locationNote').textContent = 'Could not load data files. (' + err.message + ')';
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
