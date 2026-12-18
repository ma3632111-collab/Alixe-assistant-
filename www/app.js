const chatBox = document.getElementById('chatBox');
const userInput = document.getElementById('userInput');
const sendBtn = document.getElementById('sendBtn');
const micBtn = document.getElementById('micBtn');
const statusEl = document.getElementById('status');
const clearBtn = document.getElementById('clearBtn');

let history = JSON.parse(localStorage.getItem('alixe_history') || '[]');

function addMessage(text, sender, save = true) {
  const div = document.createElement('div');
  div.className = `msg ${sender}`;
  div.textContent = text;
  chatBox.appendChild(div);
  chatBox.scrollTop = chatBox.scrollHeight;
  if (save) {
    history.push({ text, sender });
    localStorage.setItem('alixe_history', JSON.stringify(history));
  }
}

// صوت أليكس الأنثوي (يعمل Offline)
async function speak(text) {
  try {
    const TTS = window.Capacitor?.Plugins?.TextToSpeech;
    if (TTS) {
      await TTS.speak({
        text,
        lang: 'ar-SA',
        rate: 0.95,
        pitch: 1.25, // نبرة أنثوية
        volume: 1.0
      });
      return;
    }
  } catch (e) {
    console.warn('Native TTS fallback', e);
  }
  if ('speechSynthesis' in window) {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'ar-SA';
    u.pitch = 1.25;
    u.rate = 0.95;
    const voices = speechSynthesis.getVoices();
    const ar = voices.find(v => v.lang.startsWith('ar'));
    if (ar) u.voice = ar;
    speechSynthesis.speak(u);
  }
}

// عقل أليكس المحلي باللهجة السودانية
function localBrain(text) {
  const t = text.trim().toLowerCase();

  if (/سلام|مرحبا|هاي|أهلا|ازيك|كيفك/.test(t))
    return 'وعليكم السلام! أنا أليكس، كيف أقدر أساعدك اليوم؟';

  if (/اسمك|منو انت|من أنت|منو/.test(t))
    return 'أنا أليكس، مساعدك الصوتي الذكي، بشتغل معاك حتى بدون إنترنت.';

  if (/الوقت|الساعة|كم ساعة/.test(t))
    return `الساعة الآن ${new Date().toLocaleTimeString('ar-EG')}.`;

  if (/التاريخ|اليوم كم|تاريخ اليوم/.test(t))
    return `تاريخ اليوم ${new Date().toLocaleDateString('ar-EG', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}.`;

  if (/شكرا|مشكور|تسلم|جزاك الله/.test(t))
    return 'العفو يا صاحبي، أنا دائماً في الخدمة!';

  if (/وداعا|باي|مع السلامة|تصبح علي خير/.test(t))
    return 'مع السلامة، في رعاية الله!';

  if (/نكتة|ضحكني|نكت/.test(t))
    return 'واحد سوداني قاعد في المطعم، الجرسون سأله عايز شنو؟ قال ليه: شوربة عدس، المهم تكون العدس ما عارف مكانها!';

  if (/شنو بتعرف|قدراتك|بتعمل شنو/.test(t))
    return 'بقدر أرد عليك بالصوت، أحفظ محادثتنا، أقول ليك الوقت والتاريخ، وأكلمك باللهجة السودانية بدون إنترنت.';

  if (/نت|إنترنت|اونلاين/.test(t))
    return 'أنا شغال محلياً في تلفونك بدون أي إنترنت، كل حاجة موجودة جوا التطبيق.';

  return `سمعتك بتقول: "${text}". أنا حالياً بشتغل بالوضع المحلي السريع بدون إنترنت، وجاهز لأي سؤال تاني.`;
}

async function handleSend() {
  const text = userInput.value.trim();
  if (!text) return;
  userInput.value = '';
  addMessage(text, 'user');
  statusEl.textContent = 'أليكس يفكر...';
  const reply = localBrain(text);
  addMessage(reply, 'bot');
  statusEl.textContent = 'جاهز بدون إنترنت ⚡';
  speak(reply);
}

sendBtn.onclick = handleSend;
userInput.addEventListener('keydown', e => { if (e.key === 'Enter') handleSend(); });

// إدخال صوتي
micBtn.onclick = () => {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) {
    alert('الإدخال الصوتي غير مدعوم في هذا الجهاز، اكتب رسالتك بالكتابة.');
    return;
  }
  const rec = new SR();
  rec.lang = 'ar-SA';
  statusEl.textContent = 'أسمعك الآن...';
  rec.onresult = e => {
    userInput.value = e.results[0][0].transcript;
    handleSend();
  };
  rec.onerror = () => { statusEl.textContent = 'جاهز بدون إنترنت ⚡'; };
  rec.start();
};

clearBtn.onclick = () => {
  history = [];
  localStorage.removeItem('alixe_history');
  chatBox.innerHTML = '<div class="msg bot">تم مسح المحادثة. تحب نبدأ من جديد؟</div>';
};

history.forEach(m => addMessage(m.text, m.sender, false));
