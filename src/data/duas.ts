export type DuaCategoryId = 'quranic' | 'sunnah' | 'ease' | 'istighfar' | 'salawat' | 'personal';

export interface DuaEntry {
  id: string;
  title: string;
  arabic: string;
  transliteration: string;
  english: string;
  source: string;
  repeat?: number;
}

export interface DuaCategory {
  id: DuaCategoryId;
  title: string;
  subtitle: string;
  tone: 'sage' | 'amber';
  duas: DuaEntry[];
}

export const DUA_CATEGORIES: DuaCategory[] = [
  {
    id: 'quranic',
    title: 'Quranic Duas',
    subtitle: 'Rabbana & prophets',
    tone: 'sage',
    duas: [
      {
        id: 'q-dunya-akhirah',
        title: 'Good in Both Worlds',
        arabic: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',
        transliteration:
          'Rabbana atina fid-dunya hasanatan wa fil-akhirati hasanatan wa qina adhaban-nar.',
        english:
          'Our Lord, grant us good in this world and good in the Hereafter, and protect us from the punishment of the Fire.',
        source: 'Surah Al-Baqarah 2:201',
      },
      {
        id: 'q-firm-heart',
        title: 'Keep Our Hearts Guided',
        arabic: 'رَبَّنَا لَا تُزِغْ قُلُوبَنَا بَعْدَ إِذْ هَدَيْتَنَا وَهَبْ لَنَا مِن لَّدُنكَ رَحْمَةً ۚ إِنَّكَ أَنتَ الْوَهَّابُ',
        transliteration:
          "Rabbana la tuzigh qulubana ba'da idh hadaytana wa hab lana min ladunka rahmatan innaka Antal-Wahhab.",
        english:
          'Our Lord, let not our hearts deviate after You have guided us, and grant us from Yourself mercy. Indeed, You are the Bestower.',
        source: "Surah Ali 'Imran 3:8",
      },
      {
        id: 'q-musa-ease',
        title: 'Expand My Chest',
        arabic: 'رَبِّ اشْرَحْ لِي صَدْرِي ۝ وَيَسِّرْ لِي أَمْرِي',
        transliteration: 'Rabbishrah li sadri, wa yassir li amri.',
        english: 'My Lord, expand for me my breast and ease for me my task.',
        source: 'Surah Ta-Ha 20:25–26',
      },
      {
        id: 'q-yunus',
        title: 'Dua of Yunus (AS)',
        arabic: 'لَّا إِلَٰهَ إِلَّا أَنتَ سُبْحَانَكَ إِنِّي كُنتُ مِنَ الظَّالِمِينَ',
        transliteration: 'La ilaha illa Anta Subhanaka inni kuntu minaz-zalimin.',
        english:
          'There is no deity except You; exalted are You. Indeed, I have been of the wrongdoers.',
        source: 'Surah Al-Anbiya 21:87',
      },
      {
        id: 'q-knowledge',
        title: 'Increase Me in Knowledge',
        arabic: 'رَّبِّ زِدْنِي عِلْمًا',
        transliteration: "Rabbi zidni 'ilma.",
        english: 'My Lord, increase me in knowledge.',
        source: 'Surah Ta-Ha 20:114',
      },
      {
        id: 'q-family',
        title: 'Comfort of the Eyes',
        arabic: 'رَبَّنَا هَبْ لَنَا مِنْ أَزْوَاجِنَا وَذُرِّيَّاتِنَا قُرَّةَ أَعْيُنٍ وَاجْعَلْنَا لِلْمُتَّقِينَ إِمَامًا',
        transliteration:
          "Rabbana hab lana min azwajina wa dhurriyyatina qurrata a'yunin waj'alna lil-muttaqina imama.",
        english:
          'Our Lord, grant us from among our spouses and offspring comfort to our eyes, and make us an example for the righteous.',
        source: 'Surah Al-Furqan 25:74',
      },
    ],
  },
  {
    id: 'sunnah',
    title: 'Sunnah Duas',
    subtitle: 'Prophetic daily',
    tone: 'amber',
    duas: [
      {
        id: 's-qadr',
        title: 'Dua for Pardon (Laylatul Qadr)',
        arabic: 'اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي',
        transliteration: "Allahumma innaka 'afuwwun tuhibbul-'afwa fa'fu 'anni.",
        english: 'O Allah, You are Pardoning and love to pardon, so pardon me.',
        source: "Jami' at-Tirmidhi 3513 (Sahih)",
      },
      {
        id: 's-knowledge-rizq',
        title: 'Beneficial Knowledge & Provision',
        arabic: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا',
        transliteration:
          "Allahumma inni as'aluka 'ilman nafi'an, wa rizqan tayyiban, wa 'amalan mutaqabbalan.",
        english:
          'O Allah, I ask You for beneficial knowledge, goodly provision, and deeds that are accepted.',
        source: 'Sunan Ibn Majah 925 (Sahih)',
      },
      {
        id: 's-steadfast',
        title: 'Steadfastness of Heart',
        arabic: 'يَا مُقَلِّبَ الْقُلُوبِ ثَبِّتْ قَلْبِي عَلَى دِينِكَ',
        transliteration: "Ya Muqallibal-qulub, thabbit qalbi 'ala dinik.",
        english: 'O Turner of hearts, keep my heart firm upon Your religion.',
        source: "Jami' at-Tirmidhi 2140 (Sahih)",
      },
      {
        id: 's-worship-help',
        title: 'Help in Worship & Gratitude',
        arabic: 'اللَّهُمَّ أَعِنِّي عَلَى ذِكْرِكَ، وَشُكْرِكَ، وَحُسْنِ عِبَادَتِكَ',
        transliteration: "Allahumma a'inni 'ala dhikrika, wa shukrika, wa husni 'ibadatik.",
        english: 'O Allah, help me to remember You, thank You, and worship You well.',
        source: 'Sunan Abi Dawud 1522 (Sahih)',
      },
      {
        id: 's-guidance',
        title: 'Guidance, Piety & Contentment',
        arabic: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ الْهُدَى وَالتُّقَى وَالْعَفَافَ وَالْغِنَى',
        transliteration: "Allahumma inni as'alukal-huda wat-tuqa wal-'afafa wal-ghina.",
        english: 'O Allah, I ask You for guidance, piety, chastity, and self-sufficiency.',
        source: 'Sahih Muslim 2721',
      },
    ],
  },
  {
    id: 'ease',
    title: 'Ease & Rest',
    subtitle: 'Low-energy days',
    tone: 'sage',
    duas: [
      {
        id: 'e-make-easy',
        title: 'Making What Is Difficult Easy',
        arabic: 'اللَّهُمَّ لَا سَهْلَ إِلَّا مَا جَعَلْتَهُ سَهْلًا، وَأَنْتَ تَجْعَلُ الْحَزْنَ إِذَا شِئْتَ سَهْلًا',
        transliteration:
          "Allahumma la sahla illa ma ja'altahu sahla, wa Anta taj'alul-hazna idha shi'ta sahla.",
        english:
          'O Allah, nothing is easy except what You make easy, and You make the difficult easy if You will.',
        source: 'Sahih Ibn Hibban 974 · Hisn al-Muslim 139',
      },
      {
        id: 'e-hasbunallah',
        title: 'Sufficiency in Allah',
        arabic: 'حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ',
        transliteration: "Hasbunallahu wa ni'mal-Wakeel.",
        english: 'Sufficient for us is Allah, and He is the best Disposer of affairs.',
        source: "Surah Ali 'Imran 3:173 · Sahih al-Bukhari 4563",
      },
      {
        id: 'e-anxiety',
        title: 'Relief from Worry & Fatigue',
        arabic: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ، وَالْعَجْزِ وَالْكَسَلِ، وَالْجُبْنِ وَالْبُخْلِ، وَضَلَعِ الدَّيْنِ، وَغَلَبَةِ الرِّجَالِ',
        transliteration:
          "Allahumma inni a'udhu bika minal-hammi wal-hazan, wal-'ajzi wal-kasal, wal-jubni wal-bukhl, wa dala'id-dayni wa ghalabatir-rijal.",
        english:
          'O Allah, I seek refuge in You from worry and grief, from incapacity and laziness, from cowardice and miserliness, from being heavily in debt, and from being overpowered by people.',
        source: 'Sahih al-Bukhari 6369',
      },
      {
        id: 'e-ya-hayyu',
        title: 'Seeking Mercy & Setting Affairs Right',
        arabic: 'يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ، أَصْلِحْ لِي شَأْنِي كُلَّهُ، وَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ',
        transliteration:
          "Ya Hayyu Ya Qayyumu bi-rahmatika astaghith, aslih li sha'ni kullahu, wa la takilni ila nafsi tarfata 'ayn.",
        english:
          'O Ever-Living, O Sustainer, in Your mercy I seek relief. Set right all my affairs, and do not leave me to myself for even the blink of an eye.',
        source: "Sunan an-Nasa'i al-Kubra 10330 · Hisn al-Muslim 92",
      },
    ],
  },
  {
    id: 'istighfar',
    title: 'Istighfar',
    subtitle: 'Seeking forgiveness',
    tone: 'amber',
    duas: [
      {
        id: 'i-simple',
        title: 'Simple Istighfar',
        arabic: 'أَسْتَغْفِرُ اللَّهَ',
        transliteration: 'Astaghfirullah.',
        english: 'I seek forgiveness from Allah.',
        source: 'Sahih Muslim 591',
        repeat: 3,
      },
      {
        id: 'i-sayyid',
        title: 'Sayyid al-Istighfar',
        arabic:
          'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ',
        transliteration:
          "Allahumma Anta Rabbi la ilaha illa Anta, khalaqtani wa ana 'abduka, wa ana 'ala 'ahdika wa wa'dika mastata'tu, a'udhu bika min sharri ma sana'tu, abu'u laka bi-ni'matika 'alayya, wa abu'u bi-dhanbi faghfir li fa-innahu la yaghfirudh-dhunuba illa Anta.",
        english:
          'O Allah, You are my Lord; none has the right to be worshipped except You. You created me and I am Your servant, abiding by Your covenant and promise as best I can. I seek refuge in You from the evil of what I have done. I acknowledge Your favor upon me and I acknowledge my sin, so forgive me, for none forgives sins except You.',
        source: 'Sahih al-Bukhari 6306',
      },
      {
        id: 'i-azim',
        title: 'Turning Back in Repentance',
        arabic: 'أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ الَّذِي لَا إِلَهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ وَأَتُوبُ إِلَيْهِ',
        transliteration:
          "Astaghfirullahal-'Azim alladhi la ilaha illa Huwal-Hayyul-Qayyumu wa atubu ilayh.",
        english:
          'I seek forgiveness from Allah the Almighty, besides whom there is no deity, the Ever-Living, the Sustainer, and I turn to Him in repentance.',
        source: "Sunan Abi Dawud 1517 · Jami' at-Tirmidhi 3577",
      },
      {
        id: 'i-100',
        title: 'Daily Repentance',
        arabic: 'رَبِّ اغْفِرْ لِي وَتُبْ عَلَيَّ إِنَّكَ أَنْتَ التَّوَّابُ الرَّحِيمُ',
        transliteration: "Rabbighfir li wa tub 'alayya innaka Antat-Tawwabur-Rahim.",
        english:
          'My Lord, forgive me and accept my repentance; indeed, You are the Accepting of Repentance, the Merciful.',
        source: "Sunan Abi Dawud 1516 · Jami' at-Tirmidhi 3434",
        repeat: 100,
      },
    ],
  },
  {
    id: 'salawat',
    title: 'Salawat',
    subtitle: 'Blessings on the Prophet',
    tone: 'sage',
    duas: [
      {
        id: 'sal-short',
        title: 'Short Salawat',
        arabic: 'اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ',
        transliteration: "Allahumma salli wa sallim 'ala nabiyyina Muhammad.",
        english: 'O Allah, send peace and blessings upon our Prophet Muhammad.',
        source: 'Hisn al-Muslim 97',
        repeat: 10,
      },
      {
        id: 'sal-ibrahimi',
        title: 'Salawat al-Ibrahimiyyah',
        arabic:
          'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ، اللَّهُمَّ بَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا بَارَكْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ',
        transliteration:
          "Allahumma salli 'ala Muhammadin wa 'ala ali Muhammad, kama sallayta 'ala Ibrahima wa 'ala ali Ibrahim, innaka Hamidun Majid. Allahumma barik 'ala Muhammadin wa 'ala ali Muhammad, kama barakta 'ala Ibrahima wa 'ala ali Ibrahim, innaka Hamidun Majid.",
        english:
          'O Allah, send blessings upon Muhammad and upon the family of Muhammad, as You sent blessings upon Ibrahim and upon the family of Ibrahim; indeed, You are Praiseworthy and Glorious. O Allah, bless Muhammad and the family of Muhammad, as You blessed Ibrahim and the family of Ibrahim; indeed, You are Praiseworthy and Glorious.',
        source: 'Sahih al-Bukhari 3370',
      },
    ],
  },
  {
    id: 'personal',
    title: 'My Duas',
    subtitle: 'Your saved list',
    tone: 'amber',
    duas: [],
  },
];

