import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  X,
  Send,
  BookOpen,
  GraduationCap,
  HelpCircle,
  Calendar,
  Search,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  ChevronRight,
  Globe,
  Bot,
  Lightbulb,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  AiMessage,
  AiStudyMode,
  LibraryResource,
} from '@/types/library';
import { processAiStudyQuery } from '@/services/libraryService';
import { StudyResponseContent } from './StudyResponseContent';

interface AiStudyAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: AiStudyMode;
  contextBook?: LibraryResource | null;
  initialQuery?: string;
}

export const AiStudyAssistantModal: React.FC<AiStudyAssistantModalProps> = ({
  isOpen,
  onClose,
  initialMode = 'explain_concept',
  contextBook = null,
  initialQuery = '',
}) => {
  const [selectedMode, setSelectedMode] = useState<AiStudyMode>(initialMode);
  const [language, setLanguage] = useState<'English' | 'Kinyarwanda' | 'French'>('English');
  const [inputQuery, setInputQuery] = useState(initialQuery);
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<AiMessage[]>([]);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize initial welcome message
  useEffect(() => {
    if (isOpen) {
      if (initialMode) setSelectedMode(initialMode);
      if (initialQuery) {
        setInputQuery(initialQuery);
        handleSendQuery(initialQuery, initialMode);
      } else if (messages.length === 0) {
        setMessages([
          {
            id: 'welcome',
            sender: 'assistant',
            content: contextBook
              ? `Hello! I am your NSS AI Study Companion for **${contextBook.title}**. Ask me to explain any difficult formula, test your understanding with practice questions, or highlight exam focal points!`
              : `Hello! I am the **NSS Socratic AI Study Companion**. I help you explore textbooks, prepare for NESA national examinations, break down complex scientific concepts, and generate structured revision schedules.\n\n*How can I support your studies today?*`,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            suggestedFollowUps: [
              'Explain Newton’s 2nd Law in differential form',
              'Generate 3-question Physics quiz',
              'Create 5-day S5 PCM study plan',
              'How to integrate using partial fractions?',
            ],
          },
        ]);
      }
    }
  }, [isOpen, initialQuery, contextBook]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  if (!isOpen) return null;

  const modeTabs: { id: AiStudyMode; label: string; icon: any }[] = [
    { id: 'explain_concept', label: 'Explain Concept', icon: Lightbulb },
    { id: 'practice_quiz', label: 'Practice Quiz', icon: HelpCircle },
    { id: 'study_planner', label: 'Study Planner', icon: Calendar },
    { id: 'library_search', label: 'Catalog Search', icon: Search },
    { id: 'ask_book', label: 'Ask This Book', icon: BookOpen },
    { id: 'research_companion', label: 'STEM Research', icon: GraduationCap },
  ];

  const handleSendQuery = async (queryText?: string, targetMode?: AiStudyMode) => {
    const textToSend = queryText || inputQuery;
    const modeToUse = targetMode || selectedMode;

    if (!textToSend.trim() || isLoading) return;

    const userMessage: AiMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      content: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      mode: modeToUse,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputQuery('');
    setIsLoading(true);

    try {
      const response = await processAiStudyQuery(textToSend, modeToUse, {
        language,
        bookId: contextBook?.id,
        subject: contextBook?.subject,
      });
      setMessages((prev) => [...prev, response]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          sender: 'assistant',
          content: 'Unable to connect to study engine. Please check your query or try again.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuizSelect = (questionIdx: number, optionIdx: number) => {
    setQuizAnswers((prev) => ({
      ...prev,
      [questionIdx]: optionIdx,
    }));
  };

  const handlePromptChipClick = (prompt: string) => {
    if (prompt.toLowerCase().includes('quiz')) {
      setSelectedMode('practice_quiz');
      handleSendQuery(prompt, 'practice_quiz');
    } else if (prompt.toLowerCase().includes('study plan') || prompt.toLowerCase().includes('revision plan')) {
      setSelectedMode('study_planner');
      handleSendQuery(prompt, 'study_planner');
    } else {
      handleSendQuery(prompt, selectedMode);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl h-[90vh] max-h-[820px] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden text-slate-900">
        
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 bg-slate-900 text-white border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#009d83]/20 text-[#009d83] border border-[#009d83]/30">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm sm:text-base">NSS Socratic Study Assistant</span>
                <Badge variant="outline" className="bg-[#009d83]/20 text-white border-[#009d83]/40 text-[10px] py-0 px-2">
                  CBC Aligned
                </Badge>
              </div>
              <p className="text-[11px] sm:text-xs text-slate-400">
                Grounding answers in verified Nyagatare Secondary School textbooks & past papers
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Language Switcher */}
            <div className="hidden sm:flex items-center gap-1 bg-slate-800 rounded-lg p-1 text-xs">
              <Globe className="h-3.5 w-3.5 text-slate-400 ml-1" />
              {(['English', 'Kinyarwanda', 'French'] as const).map((l) => (
                <button
                  key={l}
                  onClick={() => setLanguage(l)}
                  className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
                    language === l ? 'bg-[#009d83] text-white' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {l === 'English' ? 'EN' : l === 'Kinyarwanda' ? 'RW' : 'FR'}
                </button>
              ))}
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              aria-label="Close modal"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Mode Selector Tabs */}
        <div className="flex items-center gap-1.5 px-3 sm:px-6 py-2 bg-slate-50 border-b border-slate-200 overflow-x-auto scrollbar-none">
          {modeTabs.map((tab) => {
            const Icon = tab.icon;
            const isSelected = selectedMode === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setSelectedMode(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                  isSelected
                    ? 'bg-white text-slate-900 shadow-xs border border-slate-200/90 font-bold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                }`}
              >
                <Icon className={`h-3.5 w-3.5 ${isSelected ? 'text-[#009d83]' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Context Book Banner (if active) */}
        {contextBook && (
          <div className="flex items-center justify-between px-4 sm:px-6 py-2 bg-[#009d83]/10 border-b border-[#009d83]/20 text-xs text-slate-900">
            <div className="flex items-center gap-2 truncate">
              <BookOpen className="h-3.5 w-3.5 text-[#009d83] shrink-0" />
              <span className="font-semibold truncate">Active Context: {contextBook.title}</span>
              <span className="text-slate-500">({contextBook.physicalLocation})</span>
            </div>
            <Badge variant="outline" className="bg-[#009d83]/15 text-[#009d83] border-[#009d83]/30 text-[10px] shrink-0">
              {contextBook.subject}
            </Badge>
          </div>
        )}

        {/* Chat Messages Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-[#f8fafc]">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'} space-y-1`}
            >
              <div className="flex items-center gap-2 text-[11px] text-slate-400 px-1">
                {msg.sender === 'assistant' ? (
                  <span className="font-bold text-[#009d83] flex items-center gap-1">
                    <Bot className="h-3 w-3" /> NSS Study Companion
                  </span>
                ) : (
                  <span className="font-medium text-slate-500">You (Student)</span>
                )}
                <span>• {msg.timestamp}</span>
              </div>

              <div
                className={`max-w-[90%] sm:max-w-[80%] rounded-2xl p-4 text-sm ${
                  msg.sender === 'user'
                    ? 'bg-slate-900 text-white shadow-xs rounded-tr-xs'
                    : 'bg-white border border-slate-200 text-slate-800 shadow-xs rounded-tl-xs space-y-3'
                }`}
              >
                {/* Message Body Content */}
                {msg.sender === 'assistant'
                  ? <StudyResponseContent content={msg.content} />
                  : <div className="whitespace-pre-wrap leading-relaxed text-xs sm:text-sm">{msg.content}</div>}

                {/* Verified NSS Resource Citations */}
                {msg.citations && msg.citations.length > 0 && (
                  <div className="pt-3 border-t border-slate-100 space-y-2">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#009d83] flex items-center gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#009d83]" />
                      Verified NSS Curriculum References
                    </div>
                    <div className="grid grid-cols-1 gap-1.5">
                      {msg.citations.map((c, i) => (
                        <div
                          key={i}
                          className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-200 text-xs"
                        >
                          <div className="truncate pr-2">
                            <span className="font-bold text-slate-800">{c.title}</span>
                            {c.chapter && <span className="text-slate-500"> • {c.chapter}</span>}
                            {c.page && <span className="text-[#009d83] font-medium"> (p. {c.page})</span>}
                          </div>
                          <Link
                            to={`/library/books/${c.resourceId}`}
                            onClick={onClose}
                            className="text-[#009d83] hover:underline font-semibold inline-flex items-center gap-0.5 shrink-0 text-[11px]"
                          >
                            <span>Open</span>
                            <ChevronRight className="h-3 w-3" />
                          </Link>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Interactive Diagnostic Quiz Renderer */}
                {msg.quizQuestions && msg.quizQuestions.length > 0 && (
                  <div className="pt-3 border-t border-slate-100 space-y-4">
                    <div className="text-xs font-bold text-slate-900 flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-[#009d83]">
                        <HelpCircle className="h-4 w-4 text-[#009d83]" />
                        Diagnostic Practice Questions
                      </span>
                      <span className="text-[11px] font-medium text-slate-500">
                        Select answers to reveal detailed explanations
                      </span>
                    </div>

                    <div className="space-y-3">
                      {msg.quizQuestions.map((q, qIdx) => {
                        const selectedOption = quizAnswers[qIdx];
                        const isAnswered = selectedOption !== undefined;

                        let btnStyle = 'bg-white border-slate-200 text-slate-700 hover:border-[#009d83] hover:bg-[#009d83]/5';
                        if (isAnswered) {
                          if (q.correctIndex === selectedOption) {
                            btnStyle = 'bg-[#009d83]/15 border-[#009d83] text-[#009d83] font-bold';
                          } else if (selectedOption === qIdx) {
                            btnStyle = 'bg-slate-200 border-slate-400 text-slate-900 font-bold';
                          } else {
                            btnStyle = 'bg-slate-100 border-slate-200 text-slate-400 opacity-60';
                          }
                        }

                        return (
                          <div
                            key={qIdx}
                            className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5 text-xs"
                          >
                            <div className="font-semibold text-slate-900 leading-snug">
                              <span className="text-[#009d83] font-bold mr-1">Q{qIdx + 1}.</span>
                              {q.question}
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {q.options.map((opt, oIdx) => {
                                return (
                                  <button
                                    key={oIdx}
                                    disabled={isAnswered}
                                    onClick={() => handleQuizSelect(qIdx, oIdx)}
                                    className={`w-full p-2.5 rounded-lg border text-left text-xs transition-all flex items-start gap-2 ${btnStyle}`}
                                  >
                                    <span className="h-4 w-4 rounded-full border border-current flex items-center justify-center text-[10px] shrink-0 font-bold">
                                      {String.fromCharCode(65 + oIdx)}
                                    </span>
                                    <span className="leading-snug">{opt}</span>
                                  </button>
                                );
                              })}
                            </div>

                            {isAnswered && (
                              <div
                                className={`p-2.5 rounded-lg text-xs leading-relaxed ${
                                  selectedOption === q.correctIndex
                                    ? 'bg-[#009d83]/10 text-slate-900 border border-[#009d83]/30'
                                    : 'bg-slate-100 text-slate-900 border border-slate-300'
                                }`}
                              >
                                <div className="font-bold flex items-center gap-1 mb-1">
                                  {selectedOption === q.correctIndex ? (
                                    <>
                                      <CheckCircle2 className="h-3.5 w-3.5 text-[#009d83]" />
                                      <span className="text-[#009d83]">Correct!</span>
                                    </>
                                  ) : (
                                    <>
                                      <AlertCircle className="h-3.5 w-3.5 text-slate-700" />
                                      <span className="text-slate-900">Incorrect.</span>
                                    </>
                                  )}
                                </div>
                                <p className="text-[11px] text-slate-700">{q.explanation}</p>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Interactive Study Plan Renderer */}
                {msg.studyPlanDays && msg.studyPlanDays.length > 0 && (
                  <div className="pt-3 border-t border-slate-100 space-y-3">
                    <div className="text-xs font-bold text-slate-900 flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-[#009d83]">
                        <Calendar className="h-4 w-4 text-[#009d83]" />
                        5-Day Curriculum Revision Schedule
                      </span>
                    </div>

                    <div className="space-y-2">
                      {msg.studyPlanDays.map((day, idx) => (
                        <div
                          key={idx}
                          className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                        >
                          <div className="space-y-0.5">
                            <div className="flex items-center gap-2">
                              <Badge className="bg-slate-900 text-white text-[10px] font-bold">
                                {day.day}
                              </Badge>
                              <span className="font-bold text-slate-900">{day.topic}</span>
                              <span className="text-[11px] text-slate-500 font-medium">({day.duration})</span>
                            </div>
                            <p className="text-[11px] text-slate-600 pl-0.5">{day.action}</p>
                            <div className="text-[10px] text-[#009d83] font-semibold">
                              Target: {day.targetResourceTitle}
                            </div>
                          </div>

                          <Link
                            to={`/library/books/${day.targetResourceId}`}
                            onClick={onClose}
                            className="self-start sm:self-center px-2.5 py-1 bg-white hover:bg-[#009d83]/10 text-[#009d83] border border-slate-200 hover:border-[#009d83]/40 rounded-lg text-xs font-semibold inline-flex items-center gap-1 shrink-0"
                          >
                            <span>Open Textbook</span>
                            <ExternalLink className="h-3 w-3" />
                          </Link>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Follow-up Prompt Chips */}
                {msg.suggestedFollowUps && msg.suggestedFollowUps.length > 0 && (
                  <div className="pt-2 border-t border-slate-100 flex flex-wrap gap-1.5">
                    {msg.suggestedFollowUps.map((chip, idx) => (
                      <button
                        key={idx}
                        onClick={() => handlePromptChipClick(chip)}
                        className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-[#009d83]/10 hover:text-[#009d83] text-slate-700 border border-slate-200 text-[11px] font-medium transition-colors text-left"
                      >
                        ⚡ {chip}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex items-center gap-2 text-xs text-slate-500 bg-white p-3 rounded-2xl border border-slate-200 w-fit" role="status">
              <span aria-hidden="true" className="inline-flex gap-1"><i className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#009d83]" /><i className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#009d83] [animation-delay:150ms]" /><i className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#009d83] [animation-delay:300ms]" /></span>
              <span>Analyzing Rwandan CBC curriculum and drafting Socratic guidance...</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <div className="p-3 sm:p-4 bg-white border-t border-slate-200">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendQuery();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={inputQuery}
              onChange={(e) => setInputQuery(e.target.value)}
              placeholder={
                selectedMode === 'practice_quiz'
                  ? 'Ask for a quiz on any subject or topic (e.g. S5 Organic Chemistry)...'
                  : selectedMode === 'study_planner'
                  ? 'Request a revision plan (e.g. 5-day PCM mock exam preparation)...'
                  : 'Ask a question, formula derivation, or concept to explain...'
              }
              className="flex-1 px-4 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#009d83] focus:bg-white transition-all text-slate-900"
            />

            <Button
              type="submit"
              disabled={!inputQuery.trim() || isLoading}
              className="bg-[#009d83] hover:bg-[#008972] text-white font-semibold px-4 sm:px-5 py-2.5 rounded-xl shrink-0 flex items-center gap-1.5"
            >
              <span>Send</span>
              <Send className="h-3.5 w-3.5" />
            </Button>
          </form>
          <div className="flex items-center justify-between mt-2 px-1 text-[10px] text-slate-400">
            <span>Powered by NSS Socratic Tutoring Engine</span>
            <span>Responses cite official NESA textbooks and syllabus chapters</span>
          </div>
        </div>

      </div>
    </div>
  );
};

export default AiStudyAssistantModal;
