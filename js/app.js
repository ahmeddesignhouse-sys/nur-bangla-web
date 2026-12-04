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
      gpsDenied: 'অবস্থান পাওয়া যায়নি। ঢাকার সময় দেখানো হচ্ছে।',
      gpsUnsupported: 'এই ব্রাউজারে GPS সমর্থিত নয়। ঢাকার সময় দেখানো হচ্ছে।',
      gpsTimeout: 'অবস্থান পেতে দেরি হচ্ছে। ঢাকার সময় দেখানো হচ্ছে।',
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
      fullPassage: 'পূর্ণ',
      shareAyah: 'শেয়ার করুন',
      shared: 'শেয়ার হয়েছে ✓',
      copied: 'কপি হয়েছে ✓',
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
      guideClose: 'বন্ধ করুন'
    },
    en: {
      prayer: 'Prayer', quran: 'Quran', hadith: 'Hadith', dua: 'Dua',
      district: 'District',
      gpsBtn: 'Use my location (GPS)',
      gpsLocating: 'Locating…',
      gpsDenied: 'Location unavailable. Showing Dhaka times.',
      gpsUnsupported: 'GPS is not supported in this browser. Showing Dhaka times.',
      gpsTimeout: 'Location request timed out. Showing Dhaka times.',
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
      fullPassage: 'Full',
      shareAyah: 'Share',
      shared: 'Shared ✓',
      copied: 'Copied ✓',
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
      guideClose: 'Close'
    },
    hi: {
      prayer: 'नमाज़', quran: 'क़ुरआन', hadith: 'हदीस', dua: 'दुआ',
      district: 'ज़िला',
      gpsBtn: 'मेरी लोकेशन उपयोग करें (GPS)',
      gpsLocating: 'लोकेशन खोजी जा रही है…',
      gpsDenied: 'लोकेशन उपलब्ध नहीं है। ढाका का समय दिखाया जा रहा है।',
      gpsUnsupported: 'इस ब्राउज़र में GPS समर्थित नहीं है। ढाका का समय दिखाया जा रहा है।',
      gpsTimeout: 'लोकेशन अनुरोध का समय समाप्त हो गया। ढाका का समय दिखाया जा रहा है।',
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
      fullPassage: 'पूर्ण',
      shareAyah: 'शेयर करें',
      shared: 'शेयर हो गया ✓',
      copied: 'कॉपी हो गया ✓',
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
      guideClose: 'बंद करें'
    }
  };

  // ---- Prayer guides (Fix 3) — standard Hanafi practice -----------------
  // Generic steps (same for every prayer); per-prayer rakat counts reuse
  // the existing fajrRakat / dhuhrRakat / ... keys. Notes and key
  // surahs/duas are per prayer, in all three UI languages.
  var GUIDE_STEPS = {
    bn: [
      'ওযু করুন — হাত, মুখ, মাথা মাসেহ ও পা ধুয়ে পবিত্র হোন।',
      'কিবলার দিকে মুখ করে মনে মনে নিয়ত করুন (যেমন: ফজরের ২ রাকাত ফরয পড়ছি)।',
      'তাকবীর বলুন — "আল্লাহু আকবার" বলে হাত বেঁধে দাঁড়ান।',
      'সানা পড়ুন, তারপর সূরা আল-ফাতিহা ও অন্য একটি সূরা পড়ুন।',
      'রুকু করুন — পিঠ সোজা রেখে ৩ বার "সুবহানা রব্বিয়াল আযীম" পড়ুন।',
      'সিজদা করুন — ২ বার সিজদায় "সুবহানা রব্বিয়াল আ\'লা" পড়ুন।',
      'শেষ রাকাতে তাশাহহুদ, দরুদ ও দোয়া পড়ে দুই দিকে সালাম ফেরান।'
    ],
    en: [
      'Perform wudu — wash hands, face, head (masah) and feet to be pure.',
      'Face the Qibla and make niyyah in your heart (e.g. "I intend to pray 2 rakats of Fajr Fard").',
      'Say the takbir — "Allahu Akbar" — and fold your hands while standing.',
      'Recite Sana, then Surah Al-Fatiha and another surah.',
      'Bow in ruku — keep your back straight and say "Subhana Rabbiyal Azeem" 3 times.',
      'Prostrate in sujud — say "Subhana Rabbiyal A\'la" 3 times in each of the 2 sujuds.',
      'In the last rakat recite Tashahhud, Darud and dua, then give salam to both sides.'
    ],
    hi: [
      'वुज़ू करें — हाथ, चेहरा, सिर का मसह और पैर धोकर पाक हो जाएँ।',
      'क़िबला की ओर मुँह करके दिल में निय्यत करें (जैसे: "मैं फ़ज्र के २ रकअत फ़र्ज़ पढ़ रहा हूँ")।',
      'तकबीर कहें — "अल्लाहु अकबर" — और खड़े होकर हाथ बाँधें।',
      'सना पढ़ें, फिर सूरह अल-फ़ातिहा और एक और सूरह पढ़ें।',
      'रुकू करें — पीठ सीधी रखकर ३ बार "सुब्हान रब्बियल अज़ीम" पढ़ें।',
      'सजदा करें — दोनों सजदों में ३ बार "सुब्हान रब्बियल आला" पढ़ें।',
      'आख़िरी रकअत में तशह्हुद, दरूद और दुआ पढ़कर दोनों तरफ़ सलाम फेरें।'
    ]
  };

  var PRAYER_GUIDES = {
    fajr: {
      note: {
        bn: 'ফজরের ২ রাকাত সুন্নত খুবই গুরুত্বপূর্ণ (সুন্নতে মুয়াক্কাদাহ) — সূর্যোদয়ের আগেই পড়ে নিন।',
        en: 'The 2 Sunnah rakats of Fajr are strongly emphasized (Sunnah Mu\'akkadah) — pray before sunrise.',
        hi: 'फ़ज्र की २ सुन्नत रकअतें बहुत अहम हैं (सुन्नते मुअक्कदा) — सूरज निकलने से पहले पढ़ लें।'
      },
      surahs: {
        bn: 'সূরা আল-ফাতিহা, সূরা আল-ইখলাস, সূরা আল-ফালাক, সূরা আন-নাস; সানা, তাশাহহুদ, দরুদে ইবরাহিম ও সালামের আগের দোয়া।',
        en: 'Surah Al-Fatiha, Surah Al-Ikhlas, Surah Al-Falaq, Surah An-Nas; Sana, Tashahhud, Darud-e-Ibrahim and the dua before salam.',
        hi: 'सूरह अल-फ़ातिहा, सूरह अल-इख़लास, सूरह अल-फ़लक़, सूरह अन-नास; सना, तशह्हुद, दरूद-ए-इब्राहीम और सलाम से पहले की दुआ।'
      }
    },
    dhuhr: {
      note: {
        bn: 'ফরযের আগে ৪ রাকাত সুন্নতে মুয়াক্কাদাহ ও পরে ২ রাকাত সুন্নতে মুয়াক্কাদাহ পড়ুন। ফরযের ৩য় ও ৪র্থ রাকাতে শুধু সূরা ফাতিহা পড়ুন।',
        en: 'Pray 4 Sunnah Mu\'akkadah before the Fard and 2 after. In the 3rd and 4th Fard rakats, recite only Surah Al-Fatiha.',
        hi: 'फ़र्ज़ से पहले ४ सुन्नते मुअक्कदा और बाद में २ सुन्नते मुअक्कदा पढ़ें। फ़र्ज़ की तीसरी और चौथी रकअत में केवल सूरह फ़ातिहा पढ़ें।'
      },
      surahs: {
        bn: 'সূরা আল-ফাতিহা, সূরা আল-ইখলাস, সূরা আল-ফালাক, সূরা আন-নাস; সানা, তাশাহহুদ, দরুদে ইবরাহিম ও সালামের আগের দোয়া।',
        en: 'Surah Al-Fatiha, Surah Al-Ikhlas, Surah Al-Falaq, Surah An-Nas; Sana, Tashahhud, Darud-e-Ibrahim and the dua before salam.',
        hi: 'सूरह अल-फ़ातिहा, सूरह अल-इख़लास, सूरह अल-फ़लक़, सूरह अन-नास; सना, तशह्हुद, दरूद-ए-इब्राहीम और सलाम से पहले की दुआ।'
      }
    },
    asr: {
      note: {
        bn: 'আসরের ৪ রাকাত সুন্নত গাইরে মুয়াক্কাদাহ (ঐচ্ছিক)। সূর্যাস্তের মাকরুহ সময় শুরু হওয়ার আগেই আসর পড়ে নিন।',
        en: 'The 4 Sunnah rakats of Asr are Ghair Mu\'akkadah (optional). Pray Asr before the sunset makruh time begins.',
        hi: 'अस्र की ४ सुन्नत रकअतें ग़ैर मुअक्कदा (ऐच्छिक) हैं। सूरज डूबने के मकरूह समय से पहले अस्र पढ़ लें।'
      },
      surahs: {
        bn: 'সূরা আল-ফাতিহা, সূরা আল-ইখলাস, সূরা আল-ফালাক, সূরা আন-নাস; সানা, তাশাহহুদ, দরুদে ইবরাহিম ও সালামের আগের দোয়া।',
        en: 'Surah Al-Fatiha, Surah Al-Ikhlas, Surah Al-Falaq, Surah An-Nas; Sana, Tashahhud, Darud-e-Ibrahim and the dua before salam.',
        hi: 'सूरह अल-फ़ातिहा, सूरह अल-इख़लास, सूरह अल-फ़लक़, सूरह अन-नास; सना, तशह्हुद, दरूद-ए-इब्राहीम और सलाम से पहले की दुआ।'
      }
    },
    maghrib: {
      note: {
        bn: 'মাগরিব সূর্যাস্তের পরপরই পড়ুন। ফরযের ৩য় রাকাতে শুধু সূরা ফাতিহা পড়ুন।',
        en: 'Pray Maghrib soon after sunset. In the 3rd Fard rakat, recite only Surah Al-Fatiha.',
        hi: 'मग़रिब सूरज डूबते ही पढ़ लें। फ़र्ज़ की तीसरी रकअत में केवल सूरह फ़ातिहा पढ़ें।'
      },
      surahs: {
        bn: 'সূরা আল-ফাতিহা, সূরা আল-ইখলাস, সূরা আল-ফালাক, সূরা আন-নাস; সানা, তাশাহহুদ, দরুদে ইবরাহিম ও সালামের আগের দোয়া।',
        en: 'Surah Al-Fatiha, Surah Al-Ikhlas, Surah Al-Falaq, Surah An-Nas; Sana, Tashahhud, Darud-e-Ibrahim and the dua before salam.',
        hi: 'सूरह अल-फ़ातिहा, सूरह अल-इख़लास, सूरह अल-फ़लक़, सूरह अन-नास; सना, तशह्हुद, दरूद-ए-इब्राहीम और सलाम से पहले की दुआ।'
      }
    },
    isha: {
      note: {
        bn: 'বিতর ওয়াজিব — ৩য় রাকাতে সূরা ফাতিহা ও অন্য সূরার পর দোয়া কুনুত পড়ুন। ফরযের ৩য় ও ৪র্থ রাকাতে শুধু সূরা ফাতিহা পড়ুন।',
        en: 'Witr is Wajib — in the 3rd rakat, after Surah Al-Fatiha and another surah, recite Dua Qunut. In the 3rd and 4th Fard rakats, recite only Surah Al-Fatiha.',
        hi: 'वित्र वाजिब है — तीसरी रकअत में सूरह फ़ातिहा और सूरह के बाद दुआ-ए-क़ुनूत पढ़ें। फ़र्ज़ की तीसरी और चौथी रकअत में केवल सूरह फ़ातिहा पढ़ें।'
      },
      surahs: {
        bn: 'সূরা আল-ফাতিহা, সূরা আল-ইখলাস, সূরা আল-ফালাক, সূরা আন-নাস; সানা, তাশাহহুদ, দরুদে ইবরাহিম, দোয়া কুনুত ও সালামের আগের দোয়া।',
        en: 'Surah Al-Fatiha, Surah Al-Ikhlas, Surah Al-Falaq, Surah An-Nas; Sana, Tashahhud, Darud-e-Ibrahim, Dua Qunut and the dua before salam.',
        hi: 'सूरह अल-फ़ातिहा, सूरह अल-इख़लास, सूरह अल-फ़लक़, सूरह अन-नास; सना, तशह्हुद, दरूद-ए-इब्राहीम, दुआ-ए-क़ुनूत और सलाम से पहले की दुआ।'
      }
    }
  };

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
  var audioContext = 'daily';   // 'daily' | 'reader' — which play button owns it
  var audioTriedV2 = false;     // v2 fallback already attempted for this id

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

    renderSidePanel();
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

  // Prayer guide modal (Fix 3).
  function openPrayerGuide(key) {
    var g = PRAYER_GUIDES[key];
    if (!g) return;
    $('guideTitle').textContent = t(key) + ' — ' + t('howToPray');
    var steps = GUIDE_STEPS[lang] || GUIDE_STEPS.en;
    var html = '<p class="guide-rakat"><span class="guide-label">' + esc(t('guideRakat')) + '</span> ' +
      esc(t(key + 'Rakat')) + '</p>' +
      '<p class="guide-label">' + esc(t('guideSteps')) + '</p>' +
      '<ol class="guide-steps">' + steps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol>' +
      '<p class="guide-label">' + esc(t('guideSurahs')) + '</p>' +
      '<p class="guide-text">' + esc(g.surahs[lang] || g.surahs.en) + '</p>' +
      '<p class="guide-label">' + esc(t('guideNote')) + '</p>' +
      '<p class="guide-text">' + esc(g.note[lang] || g.note.en) + '</p>';
    $('guideBody').innerHTML = html;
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

  // Share exactly ONE item (the single-item rule): Web Share API with a
  // clipboard fallback. Used by both the Quran and Hadith tabs.
  function doShare(title, text, feedbackEl) {
    function showFeedback(msg) {
      feedbackEl.textContent = msg;
      feedbackEl.hidden = false;
      setTimeout(function () { feedbackEl.hidden = true; }, 3000);
    }
    function legacyCopy() {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); showFeedback(t('copied')); } catch (e) { /* clipboard unavailable */ }
      document.body.removeChild(ta);
    }
    function copyFallback() {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          showFeedback(t('copied'));
        }, legacyCopy);
      } else {
        legacyCopy();
      }
    }
    if (navigator.share) {
      navigator.share({ title: title, text: text }).then(function () {
        showFeedback(t('shared'));
      }, function (err) {
        // User cancelled the share sheet: stay silent. Any other error:
        // fall back to copying.
        if (err && err.name !== 'AbortError') copyFallback();
      });
    } else {
      copyFallback();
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
    var html = '';
    b.hadiths.forEach(function (h, i) {
      html += '<div class="br-item reveal" style="--reveal-delay:' + Math.min(i * 40, 300) + 'ms">' +
        '<p class="br-head">' + esc(bookLabel) + ' • ' +
        esc(template('hadithNumber', { n: digits(i + 1) })) + '</p>' +
        '<p class="br-text">' + esc(NurHadith.translationFor(h, lang)) + '</p>' +
        '<p class="br-source">' + esc(NurHadith.sourceFor(h, lang)) + '</p></div>';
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
    var el = context === 'reader' ? $('readerAudioStatus') : $('dailyAudioStatus');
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
    var statusEl = context === 'reader' ? $('readerAudioStatus') : $('dailyAudioStatus');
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

  function useGps() {
    var errEl = $('gpsError');
    errEl.hidden = true;
    if (!('geolocation' in navigator)) {
      errEl.textContent = t('gpsUnsupported');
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
        errEl.textContent = (err && err.code === err.TIMEOUT) ? t('gpsTimeout') : t('gpsDenied');
        errEl.hidden = false;
        // Keep the previous location (default Dhaka) — nothing else changes.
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
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !$('guideModal').hidden) closePrayerGuide();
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
