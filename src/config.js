export const CONFIG = {
  recipientName: 'Deepika',

  // Optional background music path (place file in public/music.mp3)
  musicPath: '/music.mp3',

  // Interactive words that glow & bounce when hovered or tapped
  highlightWords: [
    'I love you merii jaan',
    'Happy Birthday',
    'Deepika',
    'billo rani',
    'Mahadev ji',
    'Thank You',
    'surprise',
    'सरप्राइज',
    'fool',
    'फूल',
    'मैडम जी',
    'madam ji',
  ],

  // Typing speed in milliseconds per character (slow-mo romantic feel)
  typingSpeed: {
    normal: 44,
    slow: 54,
    card: 36,
    shayari: 52,
  },

  // Stage 1: Welcome Screen (NO padlock here)
  welcome: {
    text: 'Hey Deepika! 🥰😍, ye mini surprise website sirf tumhare liye🤗. Ab jaldi se niche wale buttons par tap karke aage badho.',
    buttonText: 'आगे बढ़ो 👉',
  },

  // Stage 2: 3-Question Interactive 3D Padlock
  quiz: {
    wrongMessage: 'पहले इसे करेक्ट कीजिए तभी आगे नेक्स्ट क्वेश्चन आएगा 😅',
    questions: [
      {
        question:
          'हम लोग सबसे पहले साथ में कहां घूमने गए थे? (Demo Hint: इस्कॉन — रियल ऑर्डर में कोई हिंट नहीं होगा, उन्हें खुद सॉल्व करना होगा)',
        options: ['इस्कॉन', 'महावीर मंदिर', 'ताजमहल', 'लाल किला'],
        correctIndex: 0,
      },
      {
        question:
          'मैंने सबसे पहले आपको किस नाम से बुलाया? (Demo Hint: मैडम जी — सिर्फ़ डेमो लिंक में, रियल में नहीं)',
        options: ['मैडम जी', 'मैम', 'दीपिका', 'बुटकी'],
        correctIndex: 0,
      },
      {
        question:
          'हमको खाने में सबसे अच्छा क्या लगता है? (Demo Hint: समोसा — सिर्फ़ डेमो लिंक में, रियल में नहीं)',
        options: ['बर्गर', 'पिज़्ज़ा', 'मोमोज़', 'समोसा'],
        correctIndex: 3,
      },
    ],
    unlockSuccessText:
      'thanks Deepika🥰 tumne mere tino sawal ka jawab bilkul sahi sahi de diya hai.',
    unlockPromptText: 'अब अपना सरप्राइज देखने के लिए नीचे टैप करो',
    unlockButtonText: 'सरप्राइज देखो ✨',
  },

  // Stage 3A: 3D Door Opens + Fluffy Kitten with Rose
  kittenDoor: {
    speechText: 'Hey Deepika!😊 ye fool tumahare liye',
    buttonText: '3D फूल देखो 🌹',
  },

  // Stage 3B: 3D Rose Zoom & Accept
  roseZoom: {
    promptText:
      'यह फूल सिर्फ तुम्हारे लिए, इस फूल पर टैप करके यह फूल एक्सेप्ट कर लो।',
    buttonText: 'एक्सेप्ट करो 🌹',
  },

  // Stage 4A & 4B: Kitten Runs -> Full-Screen Royal Gate
  gateSequence: {
    runningText: 'चलो 3D सरप्राइज गेट की तरफ चलते हैं... 🐾',
    gatePromptText: 'इस पर टैप करके अपना सरप्राइज रूम खोलो',
  },

  // Stage 5: Giant Magical 3D Candle
  candle: {
    litPrompt: 'इस कैंडल को टैप करके कैंडल बुझा दो',
    blownOutPrompt: 'अब केक काटने की बारी है, इस पर टैप करके अब केक के पास चलो',
    nextButtonText: 'केक के पास चलो 🎂',
  },

  // Stage 6: 3D 3-Tier Cake + Draggable Knife + Celebration
  cake: {
    promptText:
      'ये केक सिर्फ तुम्हारे लिए, चाकू को ड्रैग करके केक पर चलाओ या केक पर टैप करके केक काटो',
    celebrationText: '🎉 Happy Birthday Deepika! 🎉',
    autoTransitionMs: 2400,
  },

  // Stage 7: 3D Unrolling Royal Scroll Card
  card: {
    title: 'Oye meri billo rani🥰😻!!',
    subtitle: 'A very happiest birthday to you my Deepika madam ji🤗 🎂🍫🎉🎊.',
    message:
      'Mahadev ji 🔱 kare tumhe zindagi ki wo saari khushi mile jiski tum hakdar ho aur tum apni life me apni neavy banne ki dreams ko pura karo aur bhagwaan kare! tumhare life ki sari paresaniya door ho jaye aur tumhari puri life yuhi ek cute si smile ke sath gujar jaye aur meri life tumhari ye cute sa smile dekhte dekhte gujar jaye. A very happiest birthday to you again🤗.',
    callout:
      'तुम्हारे लिए एक प्यारा सा शायरी लिखा है मैंने। इस पर टैप करके मेरा लिखा हुआ शायरी पढ़ो',
    buttonText: 'शायरी पढ़ो ❤️',
  },

  // Stage 8: Shayari + Love Highlight + Kitten Thank You Finale
  shayari: {
    lines: [
      'Ki jindagi me milenge humko mauka hajar',
      'Fir bhi mai chununga bas tumko hi bar bar,',
      'Itna pyar karne laga hoo mai tumse ab ki',
      'mujhhe bas ab tum bhati ho baki puri ye duniya bekar.',
    ],
    loveHighlight: 'I love you merii jaan🥰🤗💝💞🤞',
    thankYouText: 'Thank You ❤️',
  },
};
