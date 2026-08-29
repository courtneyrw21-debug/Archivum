import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  Send,
  Bot,
  User,
  X,
  BookOpen,
  Layers,
  Scroll,
  Feather,
  Copy,
  Check,
  RotateCcw,
  Bookmark,
  Share2,
  ChevronRight,
  Shield,
  Search,
  ExternalLink,
  MessageSquareQuote,
  Flame,
  FileText
} from 'lucide-react';
import { Manuscript } from '../types';
import { MANUSCRIPTS } from '../data/manuscripts';

interface AiScholarOracleModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedManuscript?: Manuscript;
  selectedLineIndex?: number | null;
  onSaveToJournal?: (title: string, category: 'Paleography' | 'Enochian' | 'Qabalah' | 'Vatican Vault' | 'Astronomy' | 'General', content: string) => void;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'scholar';
  content: string;
  timestamp: number;
  sources?: string[];
}

interface MorphologicalWord {
  originalWord: string;
  transliteration: string;
  rootEtymology: string;
  grammaticalFunction: string;
  theologicalMeaning: string;
}

interface PaleographicalAnalysis {
  morphologicalBreakdown?: MorphologicalWord[];
  paleographicalAssessment?: {
    scriptEra: string;
    scribalDuctus: string;
    inkComposition: string;
    conservationNotes: string;
  };
  theologicalSynthesis?: string;
  scholarlyCrossReferences?: Array<{
    document: string;
    relationship: string;
    commentary: string;
  }>;
}

const PRESET_SCHOLARLY_PROMPTS = [
  'Examine the morphology, root words, and theological nuances of the selected passage.',
  'Compare this codex with the Dead Sea Scrolls (4Q201 / 4Q204) and Ethiopic Ge\'ez traditions.',
  'What do the celestial and angelic hierarchies in this text reveal about ancient Enochian cosmology?',
  'Explain the scribal ductus, ink chemistry, and vellum preparation for this manuscript period.',
  'How was this sacred manuscript cataloged and preserved in the Vatican Apostolic Archive?'
];

export const AiScholarOracleModal: React.FC<AiScholarOracleModalProps> = ({
  isOpen,
  onClose,
  selectedManuscript,
  selectedLineIndex,
  onSaveToJournal,
}) => {
  const [activeTab, setActiveTab] = useState<'dialogue' | 'paleography' | 'crossref'>('dialogue');
  const [currentManuscriptId, setCurrentManuscriptId] = useState<string>(
    selectedManuscript?.id || MANUSCRIPTS[0].id
  );
  const [inputQuery, setInputQuery] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isAnalyzingPaleo, setIsAnalyzingPaleo] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [savedJournalId, setSavedJournalId] = useState<string | null>(null);

  const [paleoData, setPaleoData] = useState<PaleographicalAnalysis | null>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'scholar',
      content: `**Peace and blessings, Seeker of Truth.**\n\nI am your **Archival Scholar & Paleographical Oracle**, grounded in the ancient collections of the *Archivum Apostolicum Vaticanum* and the *Qumran Dead Sea Scrolls*.\n\nYou may ask me to translate ancient Semitic & Hellenistic texts, dissect morphology and Hebrew root words (*shoreshim*), compare variant codices, or explore Enochian angelology and cosmology.`,
      timestamp: Date.now(),
      sources: ['Archivum Apostolicum Vaticanum', 'Qumran Cave 4 Scrolls', 'Codex Sinaiticus']
    }
  ]);

  const activeManuscript = MANUSCRIPTS.find((m) => m.id === currentManuscriptId) || selectedManuscript || MANUSCRIPTS[0];
  const selectedLineText =
    selectedLineIndex !== null && selectedLineIndex !== undefined && activeManuscript.originalText[selectedLineIndex]
      ? activeManuscript.originalText[selectedLineIndex]
      : activeManuscript.originalText[0] || '';
  const selectedTranslationText =
    selectedLineIndex !== null && selectedLineIndex !== undefined && activeManuscript.englishTranslation[selectedLineIndex]
      ? activeManuscript.englishTranslation[selectedLineIndex]
      : activeManuscript.englishTranslation[0] || '';

  const chatBottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (selectedManuscript) {
      setCurrentManuscriptId(selectedManuscript.id);
    }
  }, [selectedManuscript]);

  useEffect(() => {
    if (isOpen && activeTab === 'dialogue') {
      chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, activeTab]);

  if (!isOpen) return null;

  const handleSendMessage = async (queryText?: string) => {
    const textToSend = queryText || inputQuery;
    if (!textToSend.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: textToSend,
      timestamp: Date.now()
    };

    setMessages((prev) => [...prev, userMessage]);
    if (!queryText) setInputQuery('');
    setIsLoading(true);

    try {
      const manuscriptContext = {
        title: activeManuscript.title,
        period: activeManuscript.date,
        language: activeManuscript.language,
        scriptType: activeManuscript.scriptType,
        repository: activeManuscript.repository,
        description: activeManuscript.description,
        selectedText: selectedLineText,
        translation: selectedTranslationText
      };

      const response = await fetch('/api/gemini/scholar-qa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: textToSend,
          manuscriptContext,
          conversationHistory: messages.map((m) => ({ role: m.role, content: m.content }))
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Scholarly query failed.');
      }

      const scholarResponse: ChatMessage = {
        id: `scholar-${Date.now()}`,
        role: 'scholar',
        content: data.answer,
        timestamp: Date.now(),
        sources: [activeManuscript.title, activeManuscript.repository]
      };

      setMessages((prev) => [...prev, scholarResponse]);
    } catch (err: any) {
      const errorResponse: ChatMessage = {
        id: `err-${Date.now()}`,
        role: 'scholar',
        content: `*Scholar Archival Notice*: ${err.message || 'The Vatican Archival server is currently consulting sacred records. Please ensure your Gemini API key is configured or try again.'}`,
        timestamp: Date.now()
      };
      setMessages((prev) => [...prev, errorResponse]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRunPaleoAnalysis = async () => {
    setIsAnalyzingPaleo(true);
    try {
      const response = await fetch('/api/gemini/analyze-paleography', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          manuscriptTitle: activeManuscript.title,
          language: activeManuscript.language,
          scriptType: activeManuscript.scriptType,
          lineText: selectedLineText,
          translatedText: selectedTranslationText,
          contextExcerpt: activeManuscript.description
        })
      });

      const data = await response.json();
      if (response.ok && data.success) {
        setPaleoData(data.analysis);
      }
    } catch (err: any) {
      console.error('Paleography analysis error:', err);
    } finally {
      setIsAnalyzingPaleo(false);
    }
  };

  const handleCopyText = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSaveMessageToJournal = (msg: ChatMessage) => {
    if (onSaveToJournal) {
      onSaveToJournal(
        `AI Scholar Commentary: ${activeManuscript.title}`,
        'Paleography',
        msg.content
      );
      setSavedJournalId(msg.id);
      setTimeout(() => setSavedJournalId(null), 2500);
    }
  };

  return (
    <div
      id="ai-scholar-oracle-modal"
      className="fixed inset-0 z-50 bg-stone-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl h-[90vh] bg-[#fbfaf8] border border-stone-300/80 rounded-3xl shadow-2xl flex flex-col overflow-hidden text-stone-800"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Bar */}
        <div className="h-16 px-5 sm:px-8 border-b border-stone-200 bg-white/90 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-700 shadow-xs">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-serif font-bold text-base sm:text-lg text-stone-900">
                  AI Archival Scholar &amp; Oracle
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-100 text-amber-900 border border-amber-200">
                  Gemini 3.7 Flash
                </span>
              </div>
              <p className="text-xs text-stone-500 font-serif">
                Paleographical morphology, contextual Q&amp;A, and sacred text synthesis
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Context Manuscript Selector */}
            <div className="hidden md:flex items-center gap-2 bg-stone-100 px-3 py-1.5 rounded-xl border border-stone-200 text-xs">
              <Scroll className="w-3.5 h-3.5 text-stone-500" />
              <select
                value={currentManuscriptId}
                onChange={(e) => setCurrentManuscriptId(e.target.value)}
                className="bg-transparent font-medium text-stone-800 focus:outline-none cursor-pointer"
              >
                {MANUSCRIPTS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.title} ({m.date})
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-xl text-stone-400 hover:text-stone-800 hover:bg-stone-100 transition-colors"
              title="Close Oracle"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="px-6 border-b border-stone-200 bg-stone-50/80 flex items-center gap-2 pt-2">
          <button
            onClick={() => setActiveTab('dialogue')}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-t-xl transition-all border-t border-x cursor-pointer ${
              activeTab === 'dialogue'
                ? 'bg-[#fbfaf8] border-stone-200 text-stone-900 border-b-transparent font-bold'
                : 'border-transparent text-stone-600 hover:text-stone-900'
            }`}
          >
            <Bot className="w-4 h-4 text-amber-600" />
            <span>Scholar Dialogue</span>
          </button>
          <button
            onClick={() => {
              setActiveTab('paleography');
              if (!paleoData) handleRunPaleoAnalysis();
            }}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-t-xl transition-all border-t border-x cursor-pointer ${
              activeTab === 'paleography'
                ? 'bg-[#fbfaf8] border-stone-200 text-stone-900 border-b-transparent font-bold'
                : 'border-transparent text-stone-600 hover:text-stone-900'
            }`}
          >
            <Feather className="w-4 h-4 text-amber-600" />
            <span>Paleographical Morphology</span>
          </button>
          <button
            onClick={() => setActiveTab('crossref')}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-t-xl transition-all border-t border-x cursor-pointer ${
              activeTab === 'crossref'
                ? 'bg-[#fbfaf8] border-stone-200 text-stone-900 border-b-transparent font-bold'
                : 'border-transparent text-stone-600 hover:text-stone-900'
            }`}
          >
            <Layers className="w-4 h-4 text-amber-600" />
            <span>Active Codex Context</span>
          </button>
        </div>

        {/* Tab 1: Scholar Dialogue Chat */}
        {activeTab === 'dialogue' && (
          <div className="flex-1 flex flex-col min-h-0">
            {/* Context Banner */}
            <div className="px-6 py-2 bg-amber-500/5 border-b border-amber-900/10 flex items-center justify-between text-xs text-stone-600">
              <div className="flex items-center gap-2 truncate">
                <span className="font-mono font-bold text-amber-800">TARGET:</span>
                <span className="font-medium text-stone-800 truncate">{activeManuscript.title}</span>
                <span className="text-stone-400">•</span>
                <span className="font-mono text-stone-500">{activeManuscript.language}</span>
              </div>
              <button
                onClick={() => handleRunPaleoAnalysis()}
                className="text-[11px] font-semibold text-amber-700 hover:text-amber-900 hover:underline flex items-center gap-1 shrink-0"
              >
                <span>Deep Morphology</span>
                <ChevronRight className="w-3 h-3" />
              </button>
            </div>

            {/* Chat Messages Log */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex gap-3 sm:gap-4 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {msg.role === 'scholar' && (
                    <div className="w-8 h-8 rounded-xl bg-amber-100 border border-amber-300 text-amber-800 flex items-center justify-center shrink-0 mt-1 shadow-xs">
                      <Sparkles className="w-4 h-4" />
                    </div>
                  )}

                  <div
                    className={`max-w-2xl rounded-2xl p-4 sm:p-5 text-xs sm:text-sm leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-stone-900 text-white rounded-br-xs shadow-md'
                        : 'bg-white border border-stone-200/90 text-stone-800 rounded-bl-xs shadow-xs'
                    }`}
                  >
                    <div className="prose prose-sm prose-stone max-w-none space-y-2 whitespace-pre-wrap">
                      {msg.content}
                    </div>

                    {/* Scholar action tools */}
                    {msg.role === 'scholar' && (
                      <div className="mt-3 pt-2.5 border-t border-stone-100 flex items-center justify-between text-[11px] text-stone-400 font-mono">
                        <div className="flex items-center gap-2">
                          {msg.sources && msg.sources.length > 0 && (
                            <span className="text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200/60">
                              Ref: {msg.sources[0]}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => handleCopyText(msg.id, msg.content)}
                            className="p-1 text-stone-400 hover:text-stone-700 rounded transition-colors"
                            title="Copy response"
                          >
                            {copiedId === msg.id ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                          {onSaveToJournal && (
                            <button
                              onClick={() => handleSaveMessageToJournal(msg)}
                              className="p-1 text-stone-400 hover:text-stone-700 rounded transition-colors"
                              title="Save to Seeker Journal"
                            >
                              {savedJournalId === msg.id ? (
                                <span className="text-emerald-600 font-sans text-[10px] font-bold">Saved!</span>
                              ) : (
                                <Bookmark className="w-3.5 h-3.5" />
                              )}
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {msg.role === 'user' && (
                    <div className="w-8 h-8 rounded-xl bg-stone-800 border border-stone-700 text-stone-200 flex items-center justify-center shrink-0 mt-1 shadow-xs">
                      <User className="w-4 h-4" />
                    </div>
                  )}
                </div>
              ))}

              {isLoading && (
                <div className="flex gap-3 justify-start items-center text-xs text-stone-500 italic p-3">
                  <div className="w-7 h-7 rounded-lg bg-amber-100 border border-amber-200 flex items-center justify-center animate-pulse">
                    <Sparkles className="w-3.5 h-3.5 text-amber-700 animate-spin" />
                  </div>
                  <span>Archival Scholar is consulting ancient codices and manuscripts...</span>
                </div>
              )}

              <div ref={chatBottomRef} />
            </div>

            {/* Quick Prompt Suggestions */}
            <div className="px-5 py-2 bg-stone-100/70 border-t border-stone-200 flex items-center gap-2 overflow-x-auto no-scrollbar">
              <span className="text-[10px] uppercase font-mono font-bold text-stone-500 whitespace-nowrap">
                Scholarly Inquiries:
              </span>
              {PRESET_SCHOLARLY_PROMPTS.map((prompt, i) => (
                <button
                  key={i}
                  onClick={() => handleSendMessage(prompt)}
                  disabled={isLoading}
                  className="px-2.5 py-1 rounded-lg bg-white hover:bg-amber-50 border border-stone-200 text-[11px] text-stone-700 whitespace-nowrap transition-colors cursor-pointer disabled:opacity-50"
                >
                  {prompt}
                </button>
              ))}
            </div>

            {/* Input Box */}
            <div className="p-4 bg-white border-t border-stone-200">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendMessage();
                }}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  value={inputQuery}
                  onChange={(e) => setInputQuery(e.target.value)}
                  placeholder={`Ask the Vatican Archival Scholar about ${activeManuscript.title}, linguistic roots, or Enochian cosmology...`}
                  className="flex-1 px-4 py-3 bg-stone-50 border border-stone-300 rounded-2xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500 transition-all font-sans"
                  disabled={isLoading}
                />
                <button
                  type="submit"
                  disabled={!inputQuery.trim() || isLoading}
                  className="px-5 py-3 bg-stone-900 hover:bg-stone-800 disabled:opacity-40 text-white rounded-2xl text-xs font-bold flex items-center gap-2 shadow-sm transition-all cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Query</span>
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Tab 2: Deep Paleographical & Morphological Breakdown */}
        {activeTab === 'paleography' && (
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-serif font-bold text-lg text-stone-900 flex items-center gap-2">
                  <Feather className="w-5 h-5 text-amber-600" />
                  <span>Morphological &amp; Paleographical Analysis</span>
                </h3>
                <p className="text-xs text-stone-500 font-sans">
                  Linguistic decomposition of ancient scripts, scribal ductus, and codicological structure
                </p>
              </div>
              <button
                onClick={handleRunPaleoAnalysis}
                disabled={isAnalyzingPaleo}
                className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-xs transition-colors cursor-pointer disabled:opacity-50"
              >
                <RotateCcw className={`w-3.5 h-3.5 ${isAnalyzingPaleo ? 'animate-spin' : ''}`} />
                <span>{isAnalyzingPaleo ? 'Analyzing...' : 'Re-Run Morphological Engine'}</span>
              </button>
            </div>

            {/* Selected Passage Preview */}
            <div className="p-4 rounded-2xl bg-white border border-stone-200 shadow-xs space-y-2">
              <div className="text-[10px] uppercase font-mono font-bold text-stone-500">
                Target Transcription &amp; Translation:
              </div>
              <div className="p-3 bg-amber-50/50 rounded-xl border border-amber-200/60 font-serif text-sm md:text-base text-stone-900 leading-relaxed">
                "{selectedLineText}"
              </div>
              <div className="text-xs text-stone-600 italic">
                Translation: "{selectedTranslationText}"
              </div>
            </div>

            {isAnalyzingPaleo ? (
              <div className="py-12 flex flex-col items-center justify-center space-y-3 text-stone-500">
                <Sparkles className="w-8 h-8 text-amber-600 animate-spin" />
                <span className="text-xs font-mono">Synthesizing triconsonantal roots and scribal ductus...</span>
              </div>
            ) : paleoData ? (
              <div className="space-y-6">
                {/* 1. Morphological Table */}
                {paleoData.morphologicalBreakdown && paleoData.morphologicalBreakdown.length > 0 && (
                  <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-xs">
                    <div className="px-5 py-3 bg-stone-50 border-b border-stone-200 font-serif font-bold text-xs text-stone-800 flex items-center gap-2">
                      <Layers className="w-4 h-4 text-amber-600" />
                      <span>Interlinear Morphological Decomposition</span>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="bg-stone-100/70 border-b border-stone-200 text-[11px] font-mono text-stone-600">
                            <th className="p-3">Script Token</th>
                            <th className="p-3">Transliteration</th>
                            <th className="p-3">Root (Shoresh / Lemma)</th>
                            <th className="p-3">Grammar</th>
                            <th className="p-3">Theological Significance</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100">
                          {paleoData.morphologicalBreakdown.map((item, idx) => (
                            <tr key={idx} className="hover:bg-amber-50/30 transition-colors">
                              <td className="p-3 font-serif font-bold text-stone-900 text-sm">
                                {item.originalWord}
                              </td>
                              <td className="p-3 font-mono text-amber-800">{item.transliteration}</td>
                              <td className="p-3 font-mono font-semibold text-stone-700">{item.rootEtymology}</td>
                              <td className="p-3 text-stone-600">{item.grammaticalFunction}</td>
                              <td className="p-3 text-stone-700 leading-snug">{item.theologicalMeaning}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* 2. Codicology & Paleography Assessment */}
                {paleoData.paleographicalAssessment && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 bg-white rounded-2xl border border-stone-200 space-y-2">
                      <span className="text-[10px] uppercase font-mono font-bold text-amber-700">Scribal Ductus &amp; Script</span>
                      <p className="text-xs text-stone-700 leading-relaxed">
                        {paleoData.paleographicalAssessment.scribalDuctus}
                      </p>
                      <div className="text-[11px] font-mono text-stone-500 pt-2 border-t border-stone-100">
                        Era: {paleoData.paleographicalAssessment.scriptEra}
                      </div>
                    </div>
                    <div className="p-4 bg-white rounded-2xl border border-stone-200 space-y-2">
                      <span className="text-[10px] uppercase font-mono font-bold text-amber-700">Ink &amp; Conservation</span>
                      <p className="text-xs text-stone-700 leading-relaxed">
                        {paleoData.paleographicalAssessment.inkComposition}
                      </p>
                      <div className="text-[11px] font-mono text-stone-500 pt-2 border-t border-stone-100">
                        Patina: {paleoData.paleographicalAssessment.conservationNotes}
                      </div>
                    </div>
                  </div>
                )}

                {/* 3. Theological Synthesis */}
                {paleoData.theologicalSynthesis && (
                  <div className="p-5 bg-stone-900 text-stone-200 rounded-2xl space-y-2 shadow-md">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-serif font-bold text-amber-400 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Sacred Hermeneutics &amp; Synthesis</span>
                      </span>
                      {onSaveToJournal && (
                        <button
                          onClick={() => {
                            onSaveToJournal(
                              `Paleographical Synthesis: ${activeManuscript.title}`,
                              'Paleography',
                              paleoData.theologicalSynthesis || ''
                            );
                            setSavedJournalId('synthesis');
                            setTimeout(() => setSavedJournalId(null), 2500);
                          }}
                          className="text-[11px] text-amber-300 hover:text-white flex items-center gap-1 cursor-pointer"
                        >
                          <Bookmark className="w-3 h-3" />
                          <span>{savedJournalId === 'synthesis' ? 'Saved to Journal!' : 'Save Synthesis'}</span>
                        </button>
                      )}
                    </div>
                    <p className="text-xs sm:text-sm text-stone-300 leading-relaxed font-sans">
                      {paleoData.theologicalSynthesis}
                    </p>
                  </div>
                )}

                {/* 4. Scholarly Cross References */}
                {paleoData.scholarlyCrossReferences && paleoData.scholarlyCrossReferences.length > 0 && (
                  <div className="bg-white rounded-2xl border border-stone-200 p-5 space-y-3">
                    <div className="text-xs font-serif font-bold text-stone-900 flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-amber-600" />
                      <span>Textual Parallels &amp; Cross-References</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {paleoData.scholarlyCrossReferences.map((ref, idx) => (
                        <div key={idx} className="p-3 bg-stone-50 rounded-xl border border-stone-200/80 text-xs space-y-1">
                          <div className="font-bold text-stone-900">{ref.document}</div>
                          <div className="text-amber-800 font-mono text-[11px]">{ref.relationship}</div>
                          <p className="text-stone-600 leading-snug">{ref.commentary}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="py-8 text-center text-xs text-stone-500">
                Click "Re-Run Morphological Engine" above to generate a full paleographical report.
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Active Codex Context */}
        {activeTab === 'crossref' && (
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            <div className="bg-white rounded-2xl border border-stone-200 p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                <h3 className="font-serif font-bold text-base text-stone-900">
                  {activeManuscript.title}
                </h3>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-amber-50 text-amber-900 border border-amber-200">
                  {activeManuscript.date}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-3 bg-stone-50 rounded-xl border border-stone-200/80">
                  <div className="text-stone-400 font-mono text-[10px]">LANGUAGE</div>
                  <div className="font-bold text-stone-800 mt-0.5">{activeManuscript.language}</div>
                </div>
                <div className="p-3 bg-stone-50 rounded-xl border border-stone-200/80">
                  <div className="text-stone-400 font-mono text-[10px]">SCRIPT TYPE</div>
                  <div className="font-bold text-stone-800 mt-0.5">{activeManuscript.scriptType}</div>
                </div>
                <div className="p-3 bg-stone-50 rounded-xl border border-stone-200/80">
                  <div className="text-stone-400 font-mono text-[10px]">ORIGIN</div>
                  <div className="font-bold text-stone-800 mt-0.5">{activeManuscript.origin}</div>
                </div>
                <div className="p-3 bg-stone-50 rounded-xl border border-stone-200/80">
                  <div className="text-stone-400 font-mono text-[10px]">REPOSITORY</div>
                  <div className="font-bold text-stone-800 mt-0.5 truncate">{activeManuscript.repository}</div>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-stone-700 leading-relaxed font-sans">
                {activeManuscript.description}
              </p>

              <div className="p-4 bg-amber-50/60 rounded-xl border border-amber-200/60 text-xs space-y-1">
                <div className="font-mono font-bold text-amber-900">BIBLIOGRAPHICAL CITATION:</div>
                <div className="text-stone-700 italic">{activeManuscript.bibCitation}</div>
              </div>
            </div>

            {/* All Manuscripts Selector Grid */}
            <div className="space-y-3">
              <div className="text-xs font-serif font-bold text-stone-900">
                Select Manuscript Codex to Focus AI Scholar:
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {MANUSCRIPTS.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setCurrentManuscriptId(m.id)}
                    className={`p-3 text-left rounded-xl border transition-all cursor-pointer ${
                      currentManuscriptId === m.id
                        ? 'bg-amber-50 border-amber-400 shadow-xs'
                        : 'bg-white border-stone-200 hover:border-stone-300'
                    }`}
                  >
                    <div className="font-serif font-bold text-xs text-stone-900">{m.title}</div>
                    <div className="text-[11px] text-stone-500 font-mono mt-1 flex items-center justify-between">
                      <span>{m.language}</span>
                      <span>{m.date}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
