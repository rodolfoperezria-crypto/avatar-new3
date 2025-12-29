
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { FIXED_AVATARS, generateTextResponse, generateSpeech } from './services/geminiService';
import TalkingAvatar from './components/TalkingAvatar';
import { Avatar, AppState, ChatMessage, EU_LANGUAGES_DATA, SessionData, UILanguage } from './types';
import { 
  Send, Globe, Users, BookOpenCheck, 
  Lightbulb, FileText, RefreshCcw, Download, Upload, Key, ArrowRight, ExternalLink, ShieldCheck 
} from 'lucide-react';
import { jsPDF } from 'jspdf';

const translations = {
  es: {
    interfaceTitle: "CLASS ASSISTANT",
    apiKeyTitle: "Ingresa tu Gemini API Key",
    apiKeySub1: "Tu clave es privada: no se guarda en ningún servidor, se almacena solo en tu navegador.",
    apiKeySub2: "¿No tienes clave? Consíguela aquí",
    placeholderKey: "Pega tu API Key aquí...",
    btnNext: "Continuar",
    avatarTitle: "Selecciona el Perfil del Experto",
    classLangTitle: "Idioma de la Clase",
    topicTitle: "¿Qué tema trataremos hoy?",
    btnStart: "¡Abrir Aula!",
    loading: "Procesando...",
    loadingSpeech: "Generando respuesta y voz...",
    btnRestart: "Reiniciar Todo",
    classNameLabel: "Nombre de Aula",
    classAgeLabel: "Edad Alumnos",
    topicLabel: "Tema de la clase...",
    btnSaveJSON: "Guardar JSON",
    btnLoadJSON: "Cargar Sesión",
    btnExportPDF: "PDF",
    jsonLabel: "JSON",
    chatPlaceholder: "Escribe tu mensaje...",
    resumeMsg: "Sesión cargada con éxito",
    inputTopicPlaceholder: "Ej: Las maravillas del mundo",
    importError: "Error al cargar JSON",
    pdfTitle: "REGISTRO DE CLASE",
    pdfSubject: "Tema",
    pdfStudents: "Alumnos",
    pdfExpert: "Experto"
  },
  en: {
    interfaceTitle: "CLASS ASSISTANT",
    apiKeyTitle: "Enter your Gemini API Key",
    apiKeySub1: "Your key is private: it is not saved on any server, it is stored only in your browser.",
    apiKeySub2: "Don't have a key? Get it here",
    placeholderKey: "Paste your API Key here...",
    btnNext: "Continue",
    avatarTitle: "Select Expert Profile",
    classLangTitle: "Class Language",
    topicTitle: "What is today's topic?",
    btnStart: "Open Classroom!",
    loading: "Processing...",
    loadingSpeech: "Generating response and voice...",
    btnRestart: "Reset All",
    classNameLabel: "Class Name",
    classAgeLabel: "Student Age",
    topicLabel: "Class topic...",
    btnSaveJSON: "Save JSON",
    btnLoadJSON: "Load Session",
    btnExportPDF: "PDF",
    jsonLabel: "JSON",
    chatPlaceholder: "Type your message...",
    resumeMsg: "Session loaded successfully",
    inputTopicPlaceholder: "E.g.: Wonders of the world",
    importError: "Error loading JSON",
    pdfTitle: "CLASS RECORD",
    pdfSubject: "Topic",
    pdfStudents: "Students",
    pdfExpert: "Expert"
  },
  fr: {
    interfaceTitle: "CLASS ASSISTANT",
    apiKeyTitle: "Entrez votre clé API Gemini",
    apiKeySub1: "Votre clave est privée : elle n'est enregistrée sur aucun serveur, elle est stockée uniquement en su navegador.",
    apiKeySub2: "Vous n'avez pas de clé ? Obtenez-la ici",
    placeholderKey: "Collez votre clé API ici...",
    btnNext: "Continuer",
    avatarTitle: "Sélectionnez le profil de l'expert",
    classLangTitle: "Langue de la classe",
    topicTitle: "Quel est le sujet d'aujourd'hui ?",
    btnStart: "Ouvrir la salle !",
    loading: "Traitement...",
    loadingSpeech: "Génération de la réponse et de la voix...",
    btnRestart: "Tout Réinitialiser",
    classNameLabel: "Nom de la classe",
    classAgeLabel: "Âge des élèves",
    topicLabel: "Sujet de la classe...",
    btnSaveJSON: "Enregistrer JSON",
    btnLoadJSON: "Charger Session",
    btnExportPDF: "PDF",
    jsonLabel: "JSON",
    chatPlaceholder: "Écrivez votre message...",
    resumeMsg: "Session chargée avec succès",
    inputTopicPlaceholder: "Ex : Les merveilles du monde",
    importError: "Erreur lors del chargement du JSON",
    pdfTitle: "DOSSIER DE CLASSE",
    pdfSubject: "Sujet",
    pdfStudents: "Élèves",
    pdfExpert: "Expert"
  },
  de: {
    interfaceTitle: "CLASS ASSISTANT",
    apiKeyTitle: "Geben Sie Ihren Gemini API-Key ein",
    apiKeySub1: "Ihr Key ist privat: Er wird auf keinem Server gespeichert, sondern nur in Ihrem Browser.",
    apiKeySub2: "Haben Sie keinen Key? Hier anfordern",
    placeholderKey: "Fügen Sie Ihren API-Key hier ein...",
    btnNext: "Weiter",
    avatarTitle: "Expertenprofil auswählen",
    classLangTitle: "Klassensprache",
    topicTitle: "Was ist das heutige Thema?",
    btnStart: "Klassenzimmer öffnen!",
    loading: "Verarbeitung...",
    loadingSpeech: "Antwort und Stimme werden generiert...",
    btnRestart: "Alles Zurücksetzen",
    classNameLabel: "Klassenname",
    classAgeLabel: "Alter der Schüler",
    topicLabel: "Unterrichtsthema...",
    btnSaveJSON: "JSON Speichern",
    btnLoadJSON: "Sitzung Laden",
    btnExportPDF: "PDF",
    jsonLabel: "JSON",
    chatPlaceholder: "Schreiben Sie Ihre Nachricht...",
    resumeMsg: "Sitzung erfolgreich geladen",
    inputTopicPlaceholder: "Z.B.: Weltwunder",
    importError: "Fehler beim Laden der JSON-Datei",
    pdfTitle: "KLASSENPROTOKOLL",
    pdfSubject: "Thema",
    pdfStudents: "Schüler",
    pdfExpert: "Experte"
  }
};

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.SELECTING_UI_LANGUAGE);
  const [apiKey, setApiKey] = useState('');
  const [session, setSession] = useState<SessionData>({
    className: '', classAge: '', languageCode: 'es-ES', topic: '', uiLanguage: 'es', chatHistory: []
  });
  const [selectedAvatar, setSelectedAvatar] = useState<Avatar | null>(null);
  const [inputText, setInputText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentAudioBuffer, setCurrentAudioBuffer] = useState<ArrayBuffer | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [displayedText, setDisplayedText] = useState<string>('');
  const [isResumingSession, setIsResumingSession] = useState(false);
  
  const synthRef = useRef<SpeechSynthesis>(window.speechSynthesis);
  const cachedVoiceRef = useRef<SpeechSynthesisVoice | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const t = translations[session.uiLanguage] || translations.es;

  useEffect(() => {
    const savedKey = localStorage.getItem('gemini_api_key');
    if (savedKey) setApiKey(savedKey);

    const handleVoicesChanged = () => {
      cachedVoiceRef.current = null;
    };
    synthRef.current.onvoiceschanged = handleVoicesChanged;
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [session.chatHistory, displayedText, isProcessing]);

  const typeText = async (fullText: string) => {
    setDisplayedText('');
    const words = fullText.split(' ');
    let current = '';
    for (const word of words) {
      current += (current ? ' ' : '') + word;
      setDisplayedText(current);
      await new Promise(r => setTimeout(r, 20)); 
    }
  };

  const handleAIResponse = async (userPrompt: string, isInitial = false) => {
    if (!selectedAvatar || !apiKey) return;
    setIsProcessing(true);
    setDisplayedText('');
    setCurrentAudioBuffer(null);
    setIsPlaying(false);
    synthRef.current.cancel();

    try {
      const langName = EU_LANGUAGES_DATA.find(l => l.code === session.languageCode)?.names[session.uiLanguage] || session.languageCode;
      
      const text = await generateTextResponse(
        apiKey,
        isInitial ? (isResumingSession ? "Retoma la sesión saludando" : "Inicia la sesión") : userPrompt,
        langName,
        selectedAvatar.name,
        session.className,
        session.classAge,
        session.topic,
        session.chatHistory,
        isResumingSession && isInitial,
        isInitial
      );

      // Now passing languageCode to ensure European variant is strictly followed by Gemini TTS
      const audioBuffer = await generateSpeech(apiKey, text, selectedAvatar.id, langName, session.languageCode);
      if (audioBuffer) {
        setCurrentAudioBuffer(audioBuffer);
        setIsPlaying(true);
      }

      setIsProcessing(false);
      await typeText(text);

      setSession(prev => ({ 
        ...prev, 
        chatHistory: [...prev.chatHistory, { role: 'model', text }] 
      }));
      setDisplayedText('');
      setIsResumingSession(false);
    } catch (err) {
      console.error("Gemini Error:", err);
      setIsProcessing(false);
    }
  };

  const saveApiKeyAndContinue = () => {
    if (!apiKey.trim()) return;
    localStorage.setItem('gemini_api_key', apiKey.trim());
    setAppState(AppState.SELECTING_AVATAR);
  };

  const handleSendMessage = async () => {
    if (!inputText.trim() || isProcessing) return;
    const msg = inputText;
    setInputText('');
    setSession(prev => ({ ...prev, chatHistory: [...prev.chatHistory, { role: 'user', text: msg }] }));
    await handleAIResponse(msg);
  };

  const handleExportJSON = () => {
    const data = { ...session, avatarId: selectedAvatar?.id, apiKey };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Sesion_${session.className || 'IA'}.json`;
    link.click();
  };

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        if (data.apiKey) { setApiKey(data.apiKey); localStorage.setItem('gemini_api_key', data.apiKey); }
        setSession({
          className: data.className || '', classAge: data.classAge || '', topic: data.topic || '',
          languageCode: data.languageCode || 'es-ES', chatHistory: data.chatHistory || [],
          uiLanguage: data.uiLanguage || session.uiLanguage
        });
        if (data.avatarId) {
          const av = FIXED_AVATARS.find(a => a.id === data.avatarId);
          if (av) setSelectedAvatar(av);
        }
        setIsResumingSession(true);
        setAppState(data.chatHistory?.length > 0 ? AppState.CHATTING : AppState.SETTING_TOPIC);
        if (data.chatHistory?.length > 0) setTimeout(() => handleAIResponse("", true), 200);
      } catch (err) { alert(t.importError); }
    };
    reader.readAsText(file);
  };

  const handleExportPDF = () => {
    const doc = new jsPDF();
    doc.setFont("helvetica", "bold");
    doc.text(`${t.pdfTitle}: ${session.className}`, 20, 20);
    doc.setFontSize(10);
    doc.text(`${t.pdfSubject}: ${session.topic}`, 20, 30);
    let y = 45;
    session.chatHistory.forEach(m => {
      const nameLabel = m.role === 'user' ? t.pdfStudents : (selectedAvatar?.name || t.pdfExpert);
      const lines = doc.splitTextToSize(`${nameLabel}: ${m.text}`, 170);
      if (y + (lines.length * 7) > 280) { doc.addPage(); y = 20; }
      doc.text(lines, 20, y);
      y += (lines.length * 7) + 5;
    });
    doc.save(`Clase_${session.className}.pdf`);
  };

  const handleFullReset = () => {
    synthRef.current.cancel();
    setAppState(AppState.SELECTING_UI_LANGUAGE);
    setSession({ className: '', classAge: '', languageCode: 'es-ES', topic: '', uiLanguage: 'es', chatHistory: [] });
    setSelectedAvatar(null);
    setCurrentAudioBuffer(null);
    setIsPlaying(false);
    setDisplayedText('');
    setInputText('');
  };

  if (appState === AppState.SELECTING_UI_LANGUAGE) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-slate-900 p-12 rounded-[3.5rem] border border-slate-800 text-center shadow-2xl">
          <BookOpenCheck className="w-14 h-14 text-blue-500 mx-auto mb-8" />
          <h1 className="text-2xl font-black mb-10 text-white uppercase tracking-[0.4em]">{t.interfaceTitle}</h1>
          <div className="grid grid-cols-2 gap-4">
            {['es', 'en', 'fr', 'de'].map(l => (
              <button key={l} onClick={() => { setSession({...session, uiLanguage: l as UILanguage}); setAppState(AppState.API_KEY_ENTRY); }} className="bg-slate-800 p-6 rounded-3xl font-black text-white hover:bg-blue-600 transition-all uppercase border border-slate-700">{l}</button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (appState === AppState.API_KEY_ENTRY) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6">
        <div className="max-w-xl w-full bg-slate-900 p-12 rounded-[3.5rem] border border-slate-800 text-center shadow-2xl">
          <Key className="w-16 h-16 text-yellow-500 mx-auto mb-8" />
          <h2 className="text-3xl font-black mb-6 text-white uppercase">{t.apiKeyTitle}</h2>
          <input type="password" value={apiKey} onChange={(e) => setApiKey(e.target.value)} placeholder={t.placeholderKey} className="w-full bg-slate-950 border-2 border-slate-800 rounded-3xl px-8 py-5 text-white text-center text-lg focus:border-blue-500 outline-none mb-10" />
          <button disabled={!apiKey.trim()} onClick={saveApiKeyAndContinue} className="w-full bg-blue-600 py-6 rounded-3xl font-black text-xl hover:bg-blue-500 transition-all flex items-center justify-center gap-3">{t.btnNext} <ArrowRight /></button>
        </div>
      </div>
    );
  }

  if (appState === AppState.SELECTING_AVATAR) {
    return (
      <div className="min-h-screen bg-slate-950 p-12 flex flex-col items-center">
        <h2 className="text-4xl font-black text-white mb-16 uppercase tracking-tighter text-center">{t.avatarTitle}</h2>
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-10 max-w-6xl">
          {FIXED_AVATARS.map((avatar) => (
            <div key={avatar.id} onClick={() => { setSelectedAvatar(avatar); cachedVoiceRef.current = null; setAppState(AppState.SELECTING_LANGUAGE); }} className="group cursor-pointer bg-slate-900 rounded-[3rem] overflow-hidden border-4 border-slate-800 hover:border-blue-500 transition-all shadow-2xl">
              <div className="relative aspect-square">
                <img src={avatar.url} className="w-full h-full object-cover grayscale-[0.2] group-hover:grayscale-0 transition-all" />
                <div className="absolute bottom-6 left-0 right-0 p-4 text-center font-black text-white text-3xl uppercase">{avatar.name}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (appState === AppState.SELECTING_LANGUAGE) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-slate-900 p-12 rounded-[3.5rem] border border-slate-800 text-center shadow-2xl">
          <Globe className="w-16 h-16 text-blue-500 mx-auto mb-8" />
          <h2 className="text-2xl font-black mb-10 text-white uppercase">{t.classLangTitle}</h2>
          <select value={session.languageCode} onChange={(e) => { setSession({...session, languageCode: e.target.value}); cachedVoiceRef.current = null; }} className="w-full bg-slate-800 border-2 border-slate-700 rounded-3xl px-8 py-5 text-white font-bold text-center appearance-none cursor-pointer focus:border-blue-500 outline-none text-xl mb-10">
            {EU_LANGUAGES_DATA.map(l => <option key={l.code} value={l.code}>{l.names[session.uiLanguage]}</option>)}
          </select>
          <button onClick={() => setAppState(AppState.CLASS_DETAILS)} className="w-full bg-blue-600 py-6 rounded-3xl font-black text-xl hover:bg-blue-500">{t.btnNext}</button>
        </div>
      </div>
    );
  }

  if (appState === AppState.CLASS_DETAILS) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-slate-900 p-12 rounded-[3.5rem] border border-slate-800 text-center shadow-2xl">
          <Users className="w-12 h-12 text-blue-500 mx-auto mb-10" />
          <div className="space-y-6">
            <input type="text" placeholder={t.classNameLabel} className="w-full bg-slate-800 border-2 border-slate-700 rounded-3xl px-8 py-5 text-white text-center text-xl focus:border-blue-500 outline-none" value={session.className} onChange={(e) => setSession({...session, className: e.target.value})} />
            <input type="text" placeholder={t.classAgeLabel} className="w-full bg-slate-800 border-2 border-slate-700 rounded-3xl px-8 py-5 text-white text-center text-xl focus:border-blue-500 outline-none" value={session.classAge} onChange={(e) => setSession({...session, classAge: e.target.value})} />
          </div>
          <button disabled={!session.className || !session.classAge} onClick={() => setAppState(AppState.SETTING_TOPIC)} className="w-full bg-blue-600 py-6 rounded-3xl font-black text-xl mt-12 hover:bg-blue-500">{t.btnNext}</button>
        </div>
      </div>
    );
  }

  if (appState === AppState.SETTING_TOPIC) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-slate-900 p-12 rounded-[3.5rem] border border-slate-800 text-center shadow-2xl">
          <Lightbulb className="w-16 h-16 text-yellow-500 mx-auto mb-8" />
          <h2 className="text-2xl font-black mb-10 text-white uppercase">{t.topicTitle}</h2>
          <textarea placeholder={t.inputTopicPlaceholder} className="w-full bg-slate-800 border-2 border-slate-700 rounded-[2.5rem] px-8 py-8 text-white text-2xl font-bold h-48 resize-none text-center focus:border-yellow-500 outline-none mb-6" value={session.topic} onChange={(e) => setSession({...session, topic: e.target.value})} />
          <button disabled={!session.topic} onClick={() => { setAppState(AppState.CHATTING); handleAIResponse("", true); }} className="w-full bg-green-600 py-6 rounded-3xl font-black text-2xl hover:bg-green-500 uppercase mb-4">{t.btnStart}</button>
          <button onClick={() => fileInputRef.current?.click()} className="w-full bg-slate-800 p-4 rounded-2xl text-slate-300 font-bold flex items-center justify-center gap-2 border border-slate-700"><Upload className="w-5 h-5" /> {t.btnLoadJSON}</button>
          <input type="file" ref={fileInputRef} onChange={handleImportJSON} className="hidden" accept=".json" />
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-slate-950 flex flex-col md:flex-row overflow-hidden">
      <div className="w-full md:w-5/12 bg-slate-900 p-12 flex flex-col items-center justify-center border-r border-slate-800 relative z-20 overflow-y-auto">
        <div className="w-full max-w-sm">
          <TalkingAvatar avatar={selectedAvatar!} audioBuffer={currentAudioBuffer} isPlaying={isPlaying} onAudioEnded={() => setIsPlaying(false)} audioContext={null} />
          <div className="mt-12 text-center">
            <h2 className="text-5xl font-black text-white uppercase tracking-tighter mb-4">{selectedAvatar?.name}</h2>
            <div className="bg-blue-600/20 text-blue-400 px-8 py-3 rounded-full inline-block border border-blue-500/10 font-black text-sm uppercase mb-10">{session.topic}</div>
            <div className="grid grid-cols-2 gap-3 max-w-[320px] mx-auto">
               <button onClick={handleExportPDF} className="flex items-center justify-center gap-2 p-4 bg-slate-800 rounded-2xl text-red-400 hover:bg-slate-700 font-bold"><FileText className="w-5 h-5" /> {t.btnExportPDF}</button>
               <button onClick={handleExportJSON} className="flex items-center justify-center gap-2 p-4 bg-slate-800 rounded-2xl text-blue-400 hover:bg-slate-700 font-bold"><Download className="w-5 h-5" /> {t.jsonLabel}</button>
               <button onClick={handleFullReset} className="col-span-2 p-4 bg-slate-950 rounded-2xl text-slate-400 hover:bg-slate-900 border border-slate-800 font-black uppercase text-[10px]">{t.btnRestart}</button>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col bg-slate-950 relative">
        <div className="flex-1 overflow-y-auto p-12 space-y-10 scrollbar-hide">
          {session.chatHistory.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] px-10 py-7 rounded-[3.5rem] text-2xl shadow-2xl ${msg.role === 'user' ? 'bg-blue-700 text-white rounded-tr-none' : 'bg-slate-900 text-slate-100 rounded-tl-none border border-slate-800/50'}`}>{msg.text}</div>
            </div>
          ))}
          {displayedText && (
            <div className="flex justify-start">
              <div className="max-w-[85%] px-10 py-7 rounded-[3.5rem] bg-slate-900 text-blue-50 text-3xl font-bold italic rounded-tl-none border-2 border-blue-600/30 shadow-2xl">{displayedText}</div>
            </div>
          )}
          {isProcessing && !displayedText && <div className="text-slate-500 animate-pulse text-center">{t.loadingSpeech}</div>}
          <div ref={chatEndRef} />
        </div>
        <div className="p-12 bg-slate-900/80 border-t border-slate-800">
          <div className="max-w-5xl mx-auto flex gap-6">
            <input value={inputText} onChange={(e) => setInputText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()} placeholder={t.chatPlaceholder} className="flex-1 bg-slate-950 rounded-[3rem] px-12 py-7 text-white outline-none border-2 border-slate-800 focus:border-blue-500 text-2xl" disabled={isProcessing} />
            <button onClick={handleSendMessage} disabled={isProcessing || !inputText.trim()} className="bg-blue-600 p-8 rounded-[3rem] hover:bg-blue-500"><Send className="w-10 h-10 text-white" /></button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;
