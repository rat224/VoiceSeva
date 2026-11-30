import React, { useEffect, useRef, useState } from 'react';
import { Mic, Volume2, Zap, ShieldCheck, Languages, CircleHelp, CreditCard, RotateCcw } from 'lucide-react';

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000';
const locales = { en: 'en-IN', kn: 'kn-IN', hi: 'hi-IN' };
const copy = {
  en: {welcome:'Namaste! Welcome to VoiceSeva. I can help you understand your electricity bill. Choose a language and tap the microphone to speak.', listen:'Listening… speak now', idle:'Tap to speak', unsupported:'Speech recognition is not supported in this browser. Try Chrome on desktop or Android.', ask:'Try saying “What is my bill amount?”', bill:'Show sample bill', due:'What is my due date?', pay:'Guide me to payment', amount:'Your sample electricity bill is ₹850. It includes ₹730 current charges and ₹120 previous balance.', dueAnswer:'Your sample bill due date is shown on the bill below.', confirm:'The amount is ₹850. This is a simulated payment only. Do you want to continue?', paid:'Demo payment completed. No real money was transferred.', noise:'I could not hear that clearly. Move closer to the microphone, reduce background noise, and try again.' },
  kn: {welcome:'ನಮಸ್ಕಾರ! VoiceSeva ಗೆ ಸ್ವಾಗತ. ನಿಮ್ಮ ವಿದ್ಯುತ್ ಬಿಲ್ ಅರ್ಥಮಾಡಿಕೊಳ್ಳಲು ನಾನು ಸಹಾಯ ಮಾಡುತ್ತೇನೆ. ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ ಮತ್ತು ಮಾತನಾಡಲು ಮೈಕ್ರೊಫೋನ್ ಒತ್ತಿರಿ.', listen:'ಕೇಳುತ್ತಿದ್ದೇನೆ… ಮಾತನಾಡಿ', idle:'ಮಾತನಾಡಲು ಒತ್ತಿರಿ', unsupported:'ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಧ್ವನಿ ಗುರುತಿಸುವಿಕೆ ಲಭ್ಯವಿಲ್ಲ. Chrome ಬಳಸಿ.', ask:'“ನನ್ನ ಬಿಲ್ ಎಷ್ಟು?” ಎಂದು ಕೇಳಿ', bill:'ಮಾದರಿ ಬಿಲ್ ತೋರಿಸಿ', due:'ಕೊನೆಯ ದಿನಾಂಕ ಯಾವುದು?', pay:'ಪಾವತಿ ಮಾರ್ಗದರ್ಶನ ನೀಡಿ', amount:'ನಿಮ್ಮ ಮಾದರಿ ವಿದ್ಯುತ್ ಬಿಲ್ ₹850. ಪ್ರಸ್ತುತ ಶುಲ್ಕ ₹730 ಮತ್ತು ಹಿಂದಿನ ಬಾಕಿ ₹120.', dueAnswer:'ನಿಮ್ಮ ಮಾದರಿ ಬಿಲ್‌ನ ಕೊನೆಯ ದಿನಾಂಕ ಕೆಳಗೆ ತೋರಿಸಲಾಗಿದೆ.', confirm:'ಮೊತ್ತ ₹850. ಇದು ಮಾದರಿ ಪಾವತಿ ಮಾತ್ರ. ಮುಂದುವರಿಯಬೇಕೇ?', paid:'ಮಾದರಿ ಪಾವತಿ ಪೂರ್ಣಗೊಂಡಿದೆ. ನಿಜವಾದ ಹಣ ವರ್ಗಾವಣೆ ಆಗಿಲ್ಲ.', noise:'ಸ್ಪಷ್ಟವಾಗಿ ಕೇಳಿಸಲಿಲ್ಲ. ಮೈಕ್ರೊಫೋನ್ ಹತ್ತಿರ ಮಾತನಾಡಿ ಮತ್ತು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.' },
  hi: {welcome:'नमस्ते! VoiceSeva में आपका स्वागत है। मैं आपका बिजली बिल समझने में मदद कर सकता हूँ। भाषा चुनें और बोलने के लिए माइक्रोफ़ोन दबाएँ।', listen:'सुन रहा हूँ… बोलिए', idle:'बोलने के लिए दबाएँ', unsupported:'इस ब्राउज़र में वॉइस रिकग्निशन उपलब्ध नहीं है। Chrome इस्तेमाल करें।', ask:'पूछें: “मेरा बिल कितना है?”', bill:'नमूना बिल दिखाएँ', due:'आखिरी तारीख क्या है?', pay:'भुगतान में मदद करें', amount:'आपका नमूना बिजली बिल ₹850 है। इसमें ₹730 वर्तमान शुल्क और ₹120 पिछला बकाया है।', dueAnswer:'आपके नमूना बिल की अंतिम तारीख नीचे दिखाई गई है।', confirm:'राशि ₹850 है। यह केवल एक डेमो भुगतान है। क्या आप आगे बढ़ना चाहते हैं?', paid:'डेमो भुगतान पूरा हुआ। कोई वास्तविक पैसा ट्रांसफर नहीं हुआ।', noise:'आवाज़ साफ़ नहीं आई। माइक्रोफ़ोन के पास बोलें और फिर कोशिश करें।' }
};

export default function App() {
  const [lang,setLang] = useState('en');
  const [listening,setListening] = useState(false);
  const [transcript,setTranscript] = useState('');
  const [reply,setReply] = useState(copy.en.welcome);
  const [bill,setBill] = useState(null);
  const [payment,setPayment] = useState('idle');
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  const recognition = useRef(null);
  const t = copy[lang];

  useEffect(() => { speak(copy[lang].welcome); }, [lang]);

  function speak(text) {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = locales[lang] || 'en-IN';
    utter.rate = 0.92;
    window.speechSynthesis.speak(utter);
  }

  async function fetchBill() {
    setBusy(true); setError('');
    try {
      const r = await fetch(`${API}/api/bill`, {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({consumer_number:'1234567890'})});
      if (!r.ok) throw new Error('Could not load sample bill');
      const data = await r.json(); setBill(data);
      setReply(t.amount); speak(t.amount);
    } catch(e) { setError(`${e.message}. Check that the FastAPI server is running.`); }
    finally { setBusy(false); }
  }

  async function processSpeech(text) {
    setTranscript(text); setBusy(true); setError('');
    const lower = text.toLowerCase();
    try {
      const r = await fetch(`${API}/api/ask`, {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:text,language:lang})});
      if (!r.ok) throw new Error('Assistant request failed');
      const data = await r.json();
      let response = data.answer;
      if (data.intent === 'bill_amount') { await fetchBill(); response = t.amount; }
      else if (data.intent === 'due_date') {
        const br = await fetch(`${API}/api/bill`, {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({consumer_number:'1234567890'})});
        const b = await br.json(); setBill(b); response = `${t.dueAnswer} ${b.due_date}`;
      } else if (data.intent === 'payment_guidance') {
        setPayment('awaiting'); response = t.confirm;
      }
      setReply(response); speak(response);
    } catch(e) { setError(`${e.message}. Please try again.`); }
    finally { setBusy(false); }
  }

  function startListening() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { setError(t.unsupported); return; }
    if (listening) { recognition.current?.stop(); return; }
    setError('');
    const rec = new SR(); recognition.current = rec;
    rec.lang = locales[lang]; rec.interimResults = true; rec.continuous = false; rec.maxAlternatives = 1;
    rec.onstart = () => setListening(true);
    rec.onresult = (event) => {
      let finalText = '';
      for (let i=event.resultIndex;i<event.results.length;i++) {
        const part = event.results[i][0].transcript;
        if (event.results[i].isFinal) finalText += part;
        else setTranscript(part);
      }
      if (finalText.trim()) processSpeech(finalText.trim());
    };
    rec.onerror = (event) => {
      if (event.error === 'no-speech' || event.error === 'audio-capture') setError(t.noise);
      else if (event.error !== 'aborted') setError(`Microphone issue: ${event.error}. Check browser permission and try again.`);
    };
    rec.onend = () => setListening(false);
    try { rec.start(); } catch(e) { setListening(false); setError('Could not start microphone. Please try again.'); }
  }

  async function confirmPayment() {
    setBusy(true);
    try {
      const r = await fetch(`${API}/api/payment/simulate`, {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({consumer_number:'1234567890',amount:850,confirmed:true})});
      const data = await r.json();
      if (data.status === 'success') { setPayment('done'); setReply(t.paid); speak(t.paid); }
      else setError(data.message || 'Payment simulation failed.');
    } catch(e) { setError('Could not reach the demo payment service.'); }
    finally { setBusy(false); }
  }

  function reset() { setTranscript(''); setReply(t.welcome); setPayment('idle'); setError(''); setBill(null); speak(t.welcome); }

  return <div className="app-shell">
    <header className="topbar"><div className="brand"><div className="brand-icon"><Zap size={22}/></div><div><strong>VoiceSeva</strong><span>Bills made simple</span></div></div><div className="language"><Languages size={17}/><select value={lang} onChange={e=>{setLang(e.target.value);setTranscript('');}} aria-label="Choose language"><option value="en">English</option><option value="kn">ಕನ್ನಡ</option><option value="hi">हिन्दी</option></select></div></header>
    <main>
      <section className="hero"><div className="eyebrow">YOUR VOICE. YOUR LANGUAGE. YOUR SERVICES.</div><h1>Electricity bills,<br/><em>made simple.</em></h1><p>Speak naturally. Understand your bill. Get guided help — without complicated forms.</p></section>
      <section className="assistant-card">
        <div className="assistant-head"><div className="avatar"><Zap size={22}/></div><div><strong>Your VoiceSeva assistant</strong><span><i className="status-dot"/> {listening ? t.listen : busy ? 'Working…' : 'Ready to help'}</span></div><button className="icon-btn" onClick={reset} title="Reset conversation"><RotateCcw size={18}/></button></div>
        <div className="conversation"><div className="bot-bubble"><span className="bubble-label">VOICESEVA</span>{reply}<button className="listen-reply" onClick={()=>speak(reply)} aria-label="Play assistant response"><Volume2 size={17}/> Listen</button></div>
          {transcript && <div className="user-bubble"><span className="bubble-label">YOU SAID</span>{transcript}</div>}
        </div>
        <div className="mic-area"><button className={`mic-button ${listening?'active':''}`} onClick={startListening} disabled={busy} aria-label="Start or stop voice input"><Mic size={31}/></button><strong>{listening ? t.listen : t.idle}</strong><small>{t.ask}</small></div>
        <div className="quick-actions"><button onClick={fetchBill} disabled={busy}><Zap size={16}/>{t.bill}</button><button onClick={()=>processSpeech(lang==='kn'?'ಕೊನೆಯ ದಿನಾಂಕ ಯಾವುದು?':lang==='hi'?'आखिरी तारीख क्या है?':'What is my due date?')} disabled={busy}><CircleHelp size={16}/>{t.due}</button><button onClick={()=>processSpeech(lang==='kn'?'ಪಾವತಿ ಸಹಾಯ ಮಾಡಿ':lang==='hi'?'भुगतान में मदद करें':'Help me pay my bill')} disabled={busy}><CreditCard size={16}/>{t.pay}</button></div>
        {error && <div className="error" role="alert">{error}</div>}
        {payment==='awaiting' && <div className="confirm-box"><strong>Confirm demo payment</strong><p>₹850 · Sample consumer 1234567890. No real payment will be made.</p><div><button className="primary" onClick={confirmPayment} disabled={busy}>Yes, simulate payment</button><button className="secondary" onClick={()=>setPayment('idle')}>Cancel</button></div></div>}
        {payment==='done' && <div className="success"><ShieldCheck size={20}/><div><strong>Demo payment successful</strong><span>Reference: VS-DEMO-2026-001 · No money transferred</span></div></div>}
      </section>
      {bill && <section className="bill-card"><div className="bill-title"><div><span className="eyebrow">SAMPLE ACCOUNT · NOT A REAL BILL</span><h2>Electricity bill</h2></div><span className="demo-tag">DEMO DATA</span></div><div className="bill-total"><span>Total amount due</span><strong>₹{bill.total_amount}</strong><small>Due date: {bill.due_date}</small></div><div className="bill-grid"><div><span>Current charges</span><strong>₹{bill.current_charges}</strong></div><div><span>Previous balance</span><strong>₹{bill.previous_balance}</strong></div><div><span>Units used</span><strong>{bill.units} kWh</strong></div><div><span>Billing period</span><strong>{bill.billing_period}</strong></div></div></section>}
      <section className="trust"><div><ShieldCheck size={18}/><span><strong>Safe demo</strong><small>No real payments or personal data collection</small></span></div><div><Languages size={18}/><span><strong>Made for Bharat</strong><small>Kannada · Hindi · English</small></span></div></section>
    </main>
    <footer>VoiceSeva · A voice-first accessibility prototype <span>Demo only — not connected to an electricity provider.</span></footer>
  </div>;
}
