import { forwardRef, useEffect, useMemo, useRef, useState, type ButtonHTMLAttributes, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { CircleNotch, DownloadSimple, Printer, PaperPlaneRight, Trash, X, Warning, ArrowDown } from "@phosphor-icons/react";
import { AnimatePresence, motion } from 'motion/react';
import ReactMarkdown from 'react-markdown';
import rehypeSanitize from 'rehype-sanitize';

import { ClaraMonogram } from '@/components/ClaraMonogram';
import { ChatStructuredMessage } from '@/components/chat/ChatStructuredMessage';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useChat } from '@/hooks/useChatStore';
import {
  CHAT_RESPONSE_MODES,
  getChatResponseModePresentation,
  type ChatResponseMode,
} from '@/lib/chat-response-mode';
import { useIsMobile } from '@/hooks/use-mobile';
import { useModalAccessibility } from '@/hooks/useModalAccessibility';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import { toast } from 'sonner';

const STARTER_PROMPTS = [
  { text: 'Como incluir um documento externo no SEI-Rio?' },
  { text: 'Como montar um bloco de assinatura para outra unidade?' },
  { text: 'Como enviar um processo para mais de uma unidade?' },
  { text: 'Quais etapas devo conferir antes de encaminhar um processo?' },
];

type ChatPanelMode = 'compact' | 'medium' | 'wide' | 'fullscreen';

const CHAT_PANEL_PRESETS: Array<{
  mode: Exclude<ChatPanelMode, 'fullscreen'>;
  label: string;
  shortLabel: string;
  ratio: number;
  width: string;
}> = [
  { mode: 'compact', label: '25%', shortLabel: '25', ratio: 0.25, width: 'clamp(420px, 25vw, 520px)' },
  { mode: 'medium', label: '50%', shortLabel: '50', ratio: 0.5, width: 'clamp(620px, 50vw, 980px)' },
  { mode: 'wide', label: '75%', shortLabel: '75', ratio: 0.75, width: 'clamp(860px, 75vw, 1480px)' },
];

const MIN_PANEL_WIDTH = 420;
const PANEL_VIEWPORT_MARGIN = 20;
const PANEL_RESIZE_STEP = 72;
const CHAT_PANEL_STORAGE_KEY = 'clara-chat-panel-preference';
const CHAT_PANEL_STORAGE_VERSION = 1;
const CHAT_TEXTAREA_MIN_HEIGHT = 92;
const CHAT_TEXTAREA_MAX_HEIGHT = 248;

const LOADING_PHASES = [
  {
    title: 'Entendendo sua dúvida',
    description: 'Estou identificando com cuidado o que você quer fazer no SEI-Rio.',
  },
  {
    title: 'Localizando orientações úteis',
    description: 'Estou reunindo as orientações mais próximas do seu caso.',
  },
  {
    title: 'Conferindo pontos sensíveis',
    description: 'Se houver diferenças entre orientações, vou destacar o caminho mais seguro para você.',
  },
  {
    title: 'Montando sua resposta',
    description: 'Já estou organizando a orientação em um formato claro, com alertas e referências quando fizer sentido.',
  },
];

interface PersistedChatPanelPreference {
  version: number;
  mode: ChatPanelMode;
  customWidth: number | null;
}

function isChatPanelMode(value: unknown): value is ChatPanelMode {
  return value === 'compact' || value === 'medium' || value === 'wide' || value === 'fullscreen';
}

function formatSessionTitle(question: string) {
  const trimmed = question.trim();
  if (trimmed.length <= 76) {
    return trimmed;
  }

  return `${trimmed.slice(0, 73).trimEnd()}...`;
}

function clampPanelWidth(width: number) {
  if (typeof window === 'undefined') {
    return width;
  }

  return Math.max(MIN_PANEL_WIDTH, Math.min(width, window.innerWidth - PANEL_VIEWPORT_MARGIN));
}

function loadPersistedPanelPreference(): PersistedChatPanelPreference {
  if (typeof window === 'undefined') {
    return {
      version: CHAT_PANEL_STORAGE_VERSION,
      mode: 'wide',
      customWidth: null,
    };
  }

  try {
    const raw = window.localStorage.getItem(CHAT_PANEL_STORAGE_KEY);
    if (!raw) {
      return {
        version: CHAT_PANEL_STORAGE_VERSION,
        mode: 'wide',
        customWidth: null,
      };
    }

    const parsed = JSON.parse(raw) as Partial<PersistedChatPanelPreference>;
    const mode = isChatPanelMode(parsed.mode) ? parsed.mode : 'wide';
    const customWidth = typeof parsed.customWidth === 'number' && Number.isFinite(parsed.customWidth)
      ? clampPanelWidth(parsed.customWidth)
      : null;

    return {
      version: CHAT_PANEL_STORAGE_VERSION,
      mode,
      customWidth,
    };
  } catch {
    return {
      version: CHAT_PANEL_STORAGE_VERSION,
      mode: 'wide',
      customWidth: null,
    };
  }
}

function persistPanelPreference(preference: PersistedChatPanelPreference) {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    window.localStorage.setItem(CHAT_PANEL_STORAGE_KEY, JSON.stringify(preference));
  } catch {
    // Storage unavailable — silently ignore
  }
}

function resolveStructuredMessageMode(messageResponseMode: ChatResponseMode | undefined, structuredMode?: string | null): ChatResponseMode {
  if (messageResponseMode === 'direto' || messageResponseMode === 'didatico') {
    return messageResponseMode;
  }

  if (structuredMode === 'checklist' || structuredMode === 'explicacao') {
    return 'direto';
  }

  return 'didatico';
}

const ChatHeaderActionButton = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement> & {
  label: string;
  visibleLabel?: string;
  children: ReactNode;
  showLabel?: boolean;
}>(function ChatHeaderActionButton({
  label,
  visibleLabel,
  children,
  className = '',
  showLabel = false,
  ...buttonProps
}, ref) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          ref={ref}
          type="button"
          aria-label={label}
          title={label}
          className={`chat-header-action ${showLabel ? 'has-label' : ''} ${className}`.trim()}
          {...buttonProps}
        >
          {children}
          {showLabel && <span className="chat-header-action-label">{visibleLabel ?? label}</span>}
        </button>
      </TooltipTrigger>
      <TooltipContent side="bottom">{label}</TooltipContent>
    </Tooltip>
  );
});

const ChatSheet = () => {
  const {
    isOpen,
    messages,
    pendingQuestion,
    isLoading,
    isStreaming,
    responseMode,
    closeChat,
    sendMessage,
    clearMessages,
    setResponseMode,
  } = useChat();
  const isMobile = useIsMobile();
  const isOnline = useOnlineStatus();
  const [input, setInput] = useState('');
  const [panelPreferenceSeed] = useState(loadPersistedPanelPreference);
  const [panelMode, setPanelMode] = useState<ChatPanelMode>(panelPreferenceSeed.mode);
  const [customWidth, setCustomWidth] = useState<number | null>(panelPreferenceSeed.customWidth);
  const isDraggingRef = useRef(false);
  const sheetRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollViewportRef = useRef<HTMLDivElement>(null);

  const resolvedPanelWidth = useMemo(() => {
    if (typeof window === 'undefined') {
      return 540;
    }

    if (isMobile || panelMode === 'fullscreen') {
      return window.innerWidth;
    }

    if (customWidth) {
      return clampPanelWidth(customWidth);
    }

    return clampPanelWidth(540);
  }, [customWidth, isMobile, panelMode]);

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      if (!isDraggingRef.current) return;
      const newWidth = window.innerWidth - e.clientX;
      setCustomWidth(clampPanelWidth(newWidth));
    };
    const handlePointerUp = () => {
      isDraggingRef.current = false;
      document.body.style.cursor = '';
    };

    if (isOpen) {
      document.addEventListener('pointermove', handlePointerMove);
      document.addEventListener('pointerup', handlePointerUp);
    }
    return () => {
      document.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerup', handlePointerUp);
    };
  }, [isOpen]);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [isPrintingPdf, setIsPrintingPdf] = useState(false);
  const [loadingPhaseIndex, setLoadingPhaseIndex] = useState(0);
  const [isPulsing, setIsPulsing] = useState(false);
  const [showNewMessageIndicator, setShowNewMessageIndicator] = useState(false);

  const exportableMessages = useMemo(
    () => messages.filter((message) => message.content.trim().length > 0 || message.structuredResponse),
    [messages],
  );

  const sessionTitle = useMemo(() => {
    const firstQuestion = exportableMessages.find((message) => message.role === 'user')?.content;
    return firstQuestion ? formatSessionTitle(firstQuestion) : 'Sessao atual da CLARA';
  }, [exportableMessages]);

  useEffect(() => {
    if (isMobile) {
      if (panelMode !== 'fullscreen') queueMicrotask(() => setPanelMode('fullscreen'));
    } else {
      if (panelMode === 'fullscreen') queueMicrotask(() => setPanelMode('wide'));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isMobile]);

  useEffect(() => {
    if (isMobile) {
      return;
    }

    persistPanelPreference({
      version: CHAT_PANEL_STORAGE_VERSION,
      mode: panelMode,
      customWidth: customWidth ? clampPanelWidth(customWidth) : null,
    });
  }, [customWidth, isMobile, panelMode]);

  useEffect(() => {
    if (isOpen && pendingQuestion) {
      sendMessage(pendingQuestion);
    }
  }, [isOpen, pendingQuestion, sendMessage]);

  useEffect(() => {
    if (messages.length === 0) return;

    const viewport = scrollViewportRef.current;
    const isNearBottom = viewport ? (viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight < 250) : true;
    const lastMessage = messages[messages.length - 1];

    if (isNearBottom || lastMessage.role === 'user') {
      if (lastMessage.role === 'assistant') {
        setTimeout(() => {
          const el = document.getElementById(`msg-${messages.length - 1}`);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          } else {
            messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
          }
        }, 50);
      } else {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }
      setShowNewMessageIndicator(false);
    } else {
      setShowNewMessageIndicator(true);
    }
  }, [messages, isStreaming]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [isOpen]);

  useEffect(() => {
    const textarea = inputRef.current;
    if (!textarea) return;

    textarea.style.height = '0px';
    const nextHeight = Math.min(textarea.scrollHeight, CHAT_TEXTAREA_MAX_HEIGHT);
    textarea.style.height = `${Math.max(CHAT_TEXTAREA_MIN_HEIGHT, nextHeight)}px`;
  }, [input, isOpen]);

  useEffect(() => {
    if (!isLoading || isStreaming) {
      queueMicrotask(() => setLoadingPhaseIndex(0));
      return;
    }

    const interval = window.setInterval(() => {
      setLoadingPhaseIndex((current) => (current + 1) % LOADING_PHASES.length);
    }, 1900);

    return () => window.clearInterval(interval);
  }, [isLoading, isStreaming]);

  useModalAccessibility({
    active: isOpen,
    containerRef: sheetRef,
    initialFocusRef: closeButtonRef,
    onClose: closeChat,
  });

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!input.trim()) return;

    setIsPulsing(true);
    sendMessage(input);
    setInput('');
    setTimeout(() => setIsPulsing(false), 400);
  };

  const handleResizeKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (isMobile || panelMode === 'fullscreen') {
      return;
    }

    if (typeof window === 'undefined') {
      return;
    }

    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      setCustomWidth(clampPanelWidth(resolvedPanelWidth + PANEL_RESIZE_STEP));
      return;
    }

    if (event.key === 'ArrowRight') {
      event.preventDefault();
      setCustomWidth(clampPanelWidth(resolvedPanelWidth - PANEL_RESIZE_STEP));
      return;
    }

    if (event.key === 'Home') {
      event.preventDefault();
      setCustomWidth(MIN_PANEL_WIDTH);
      return;
    }

    if (event.key === 'End') {
      event.preventDefault();
      setCustomWidth(window.innerWidth - PANEL_VIEWPORT_MARGIN);
    }
  };

  const handleInputKeyDown = (event: ReactKeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      if (!input.trim() || isLoading || !isOnline) {
        return;
      }

      setIsPulsing(true);
      sendMessage(input);
      setInput('');
      setTimeout(() => setIsPulsing(false), 400);
    }
  };

  const handlePanelWheelCapture = (event: React.WheelEvent<HTMLElement>) => {
    event.stopPropagation();

    const viewport = scrollViewportRef.current;
    if (!viewport) {
      return;
    }

    const target = event.target as Node | null;
    const targetInsideViewport = !!target && viewport.contains(target);

    if (targetInsideViewport) {
      return;
    }

    if (Math.abs(event.deltaY) < Math.abs(event.deltaX)) {
      return;
    }

    event.preventDefault();
    viewport.scrollBy({ top: event.deltaY, behavior: 'auto' });
  };

  const handleExportPdf = async () => {
    if (exportableMessages.length === 0 || isExportingPdf) {
      return;
    }

    setIsExportingPdf(true);
    try {
      const { exportChatSessionPdf } = await import('@/components/chat/chat-session-pdf-export');

      await exportChatSessionPdf({
        messages: exportableMessages,
        sessionTitle,
        logoSrc: typeof window !== 'undefined' ? `${window.location.origin}/icon-192.png` : null,
      });

      toast.success('PDF gerado', {
        description: 'A conversa atual foi exportada em PDF para consulta posterior.',
      });
    } catch (error) {
      console.error('PDF export error:', error);
      toast.error('Nao foi possivel gerar o PDF', {
        description: 'Tente exportar novamente em alguns instantes.',
      });
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handlePrintPdf = async () => {
    if (exportableMessages.length === 0 || isPrintingPdf) {
      return;
    }

    setIsPrintingPdf(true);
    try {
      const { printChatSessionPdf } = await import('@/components/chat/chat-session-pdf-export');

      await printChatSessionPdf({
        messages: exportableMessages,
        sessionTitle,
        logoSrc: typeof window !== 'undefined' ? `${window.location.origin}/icon-192.png` : null,
      });
    } catch (error) {
      console.error('PDF print error:', error);
      toast.error('Nao foi possivel abrir a impressao', {
        description: 'Verifique se o navegador bloqueou a janela de impressao e tente novamente.',
      });
    } finally {
      setIsPrintingPdf(false);
    }
  };

  const sheetWidth = isMobile
    ? '100vw'
    : panelMode === 'fullscreen'
      ? '100vw'
      : customWidth
        ? `${customWidth}px`
        : '540px';

  const assistantMessageMaxWidth = isMobile ? 'max-w-[96%]' : 'max-w-[94%]';
  const activeLoadingPhase = LOADING_PHASES[loadingPhaseIndex];
  const inputPlaceholder = "Como posso te ajudar no SEI-Rio?";
  const hasMessages = messages.length > 0;
  const headerContextLabel = hasMessages ? 'Sessão ativa' : 'Consulta institucional ao SEI-Rio';
  const showHeaderActionLabels = !isMobile && resolvedPanelWidth >= 1180;
  const showPanelSizeControl = false;
  const showSizeControlLabel = !isMobile && resolvedPanelWidth >= 1280;
  const responseModePresentation = getChatResponseModePresentation(responseMode);
  const isDenseDesktopHeader = !isMobile && hasMessages && resolvedPanelWidth < 1120;

  if (typeof document === 'undefined') {
    return null;
  }

  return createPortal(
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="fixed inset-0 z-[90] bg-black/72 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeChat}
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isOpen && (
          <motion.aside
            ref={sheetRef}
            className={`chat-shell fixed top-0 right-0 z-[100] h-full flex flex-col border-l border-[hsl(var(--border-subtle))] ${panelMode === 'fullscreen' ? 'left-0 border-l-0' : ''}`}
            style={{ width: sheetWidth }}
            data-chat-stage={hasMessages ? 'active' : 'empty'}
            data-lenis-prevent
            data-lenis-prevent-wheel
            data-lenis-prevent-touch
            onWheelCapture={handlePanelWheelCapture}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 340, damping: 34 }}
            role="dialog"
            aria-labelledby="clara-chat-title"
            aria-modal="true"
            tabIndex={-1}
          >
            {/* Drag Handle para resize nativo pelo usuário */}
            {!isMobile && panelMode !== 'fullscreen' && (
              <div
                className="chat-resize-handle absolute top-0 bottom-0 left-0 z-50 flex items-center justify-center"
                onPointerDown={(e) => {
                  isDraggingRef.current = true;
                  document.body.style.cursor = 'col-resize';
                  e.preventDefault();
                }}
                onKeyDown={handleResizeKeyDown}
                title="Arraste para redimensionar"
                role="separator"
                aria-label="Redimensionar painel da CLARA"
                aria-orientation="vertical"
                aria-valuemin={MIN_PANEL_WIDTH}
                aria-valuemax={Math.max(MIN_PANEL_WIDTH, typeof window === 'undefined' ? MIN_PANEL_WIDTH : window.innerWidth - PANEL_VIEWPORT_MARGIN)}
                aria-valuenow={resolvedPanelWidth}
                aria-describedby="clara-chat-resize-hint"
                tabIndex={0}
              >
                <div className="chat-resize-grip" />
                <span id="clara-chat-resize-hint" className="sr-only">
                  Arraste para redimensionar ou use as setas esquerda e direita para ajustar a largura do painel.
                </span>
              </div>
            )}

            <div className={`chat-header-surface flex items-center justify-between gap-3 px-4 py-4 border-b border-[hsl(var(--border-subtle))] md:px-5 ${hasMessages ? 'is-compact' : ''} ${isDenseDesktopHeader ? 'is-condensed' : ''}`.trim()}>
              <div className="flex items-center gap-3 min-w-0">
                <span className="chat-brand-mark inline-flex items-center justify-center w-10 h-10 rounded-full shrink-0">
                  <ClaraMonogram className="h-6 w-6" title="" />
                </span>
                <div className="min-w-0">
                  <div className="chat-header-title-row flex items-center gap-2">
                    <p id="clara-chat-title" className="text-sm font-semibold text-foreground">CLARA</p>
                    <span className="flex h-2 w-2 relative">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[hsl(var(--clara-emerald))] opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-[hsl(var(--clara-emerald))] shadow-[0_0_8px_hsl(var(--clara-emerald))]"></span>
                    </span>
                  </div>
                  <p className="chat-header-context-label">{headerContextLabel}</p>
                </div>
              </div>

              <div className={`chat-header-actions ${isDenseDesktopHeader ? 'is-condensed' : ''}`.trim()}>
                {showPanelSizeControl && (
                  <div className={`chat-size-control ${showSizeControlLabel ? '' : 'is-condensed'}`.trim()} aria-label="Tamanho da janela">
                    {showSizeControlLabel && <span className="chat-size-control-label">Tamanho</span>}
                    <div className="chat-size-control-options" role="group" aria-label="Selecionar tamanho da janela">
                      {CHAT_PANEL_PRESETS.map((preset) => {
                        const isActive = panelMode === preset.mode && customWidth === null;

                        return (
                          <button
                            key={preset.mode}
                            type="button"
                            className={`chat-size-control-option ${isActive ? 'is-active' : ''}`}
                            onClick={() => {
                              setCustomWidth(null);
                              setPanelMode(preset.mode);
                            }}
                            aria-pressed={isActive}
                          >
                            {preset.shortLabel}
                          </button>
                        );
                      })}
                      <button
                        type="button"
                        className={`chat-size-control-option ${panelMode === 'fullscreen' ? 'is-active' : ''}`}
                        onClick={() => {
                          setCustomWidth(null);
                          setPanelMode('fullscreen');
                        }}
                        aria-pressed={panelMode === 'fullscreen'}
                      >
                        100
                      </button>
                    </div>
                  </div>
                )}

                {exportableMessages.length > 0 && (
                  <>
                    <ChatHeaderActionButton
                      onClick={handleExportPdf}
                      disabled={isExportingPdf}
                      className="is-prominent"
                      label="Exportar conversa em PDF"
                      visibleLabel="PDF"
                      showLabel={showHeaderActionLabels}
                    >
                      {isExportingPdf ? <CircleNotch size={16} className="animate-spin" /> : <DownloadSimple size={16} weight="light" />}
                    </ChatHeaderActionButton>

                    <ChatHeaderActionButton
                      onClick={handlePrintPdf}
                      disabled={isPrintingPdf}
                      className="is-secondary"
                      label="Imprimir conversa"
                      visibleLabel="Imprimir"
                      showLabel={showHeaderActionLabels}
                    >
                      {isPrintingPdf ? <CircleNotch size={16} className="animate-spin" /> : <Printer size={16} weight="light" />}
                    </ChatHeaderActionButton>
                  </>
                )}

                {messages.length > 0 && (
                  <ChatHeaderActionButton
                    onClick={clearMessages}
                    className="is-quiet"
                    label="Limpar conversa"
                    visibleLabel="Limpar"
                    showLabel={showHeaderActionLabels}
                  >
                    <Trash size={16} weight="light" />
                  </ChatHeaderActionButton>
                )}

                <ChatHeaderActionButton
                  ref={closeButtonRef}
                  onClick={closeChat}
                  className="is-quiet"
                  label="Fechar chat"
                >
                  <X size={18} weight="light" />
                </ChatHeaderActionButton>
              </div>
            </div>

            <ScrollArea
              className="chat-scroll-region flex-1 min-h-0"
              viewportClassName="chat-scroll-viewport"
              viewportRef={scrollViewportRef}
              data-lenis-prevent
              data-lenis-prevent-wheel
              data-lenis-prevent-touch
              onScrollCapture={(e) => {
                const target = e.target as HTMLDivElement;
                if (target.scrollHeight - target.scrollTop - target.clientHeight < 100) {
                  setShowNewMessageIndicator(false);
                }
              }}
              onWheelCapture={(event) => event.stopPropagation()}
            >
              <div className={`px-4 py-4 md:px-5 ${hasMessages ? 'space-y-3' : 'space-y-5'}`}>


                {messages.length === 0 && !isLoading && (
                  <div className="chat-empty-state max-w-md mx-auto text-center py-12">
                    <div className="chat-empty-avatar mx-auto mb-6">
                      <ClaraMonogram className="w-6 h-6" title="" />
                    </div>
                    <p className="chat-empty-title">
                      Como posso apoiar sua tarefa no SEI-Rio hoje?
                    </p>

                    <div className="flex flex-col gap-2 mt-4 text-left">
                      {STARTER_PROMPTS.map((prompt) => (
                        <button
                          key={prompt.text}
                          type="button"
                          className="chat-starter-chip text-left text-xs text-foreground/90 bg-[hsl(var(--surface-2)/0.5)] border border-[hsl(var(--border-subtle))] hover:border-primary/30 hover:bg-[hsl(var(--surface-2)/0.8)] px-4 py-3 rounded-xl transition-all duration-200 cursor-pointer"
                          onClick={() => sendMessage(prompt.text)}
                        >
                          {prompt.text}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <AnimatePresence mode="popLayout">
                {messages.map((message, index) => (
                  <motion.div
                    id={message.role === 'assistant' ? `msg-${index}` : undefined}
                    key={`${message.role}-${index}`}
                    className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    initial={{ opacity: 0, y: 12, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95, y: -10 }}
                    transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <div
                      className={`rounded-2xl text-sm leading-relaxed ${
                        message.role === 'user'
                          ? 'chat-message-user text-primary-foreground rounded-br-md max-w-[85%] px-4 py-3'
                          : `chat-message-assistant text-foreground rounded-bl-md px-4 pt-5 pb-3 ${message.structuredResponse ? assistantMessageMaxWidth : 'max-w-[90%]'}`
                      }`}
                      data-response-kind={message.role === 'assistant' ? (message.structuredResponse ? 'structured' : 'plain') : undefined}
                      data-chat-mode={message.role === 'assistant'
                        ? resolveStructuredMessageMode(message.responseMode, message.structuredResponse?.modoResposta)
                        : undefined}
                    >
                      {message.role === 'assistant' ? (
                        message.structuredResponse ? (
                          <ChatStructuredMessage
                            response={message.structuredResponse}
                            responseMode={resolveStructuredMessageMode(message.responseMode, message.structuredResponse.modoResposta)}
                            requestId={message.requestId}
                          />
                        ) : (
                          <div className="chat-plain-response">
                            <p className="chat-message-eyebrow">Resposta da CLARA</p>
                            <div className="clara-prose">
                              <ReactMarkdown rehypePlugins={[rehypeSanitize]}>{message.content}</ReactMarkdown>
                            </div>
                          </div>
                        )
                      ) : (
                        <div className="chat-user-message-shell">
                          <p className="chat-message-eyebrow">Sua pergunta</p>
                          <p className="chat-user-message-copy">{message.content}</p>
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}
                </AnimatePresence>

                {isLoading && !isStreaming && (
                  <motion.div
                    className="flex justify-start"
                    role="status"
                    aria-live="polite"
                    aria-busy="true"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="chat-loading-card">
                      <div className="chat-loading-head">
                        <span className="chat-loading-avatar" aria-hidden="true">
                          <span className="chat-loading-avatar-halo" />
                          <img
                            src="/brand/clara-avatar-chat-64.png"
                            alt=""
                            className="chat-loading-avatar-mark"
                            decoding="async"
                            loading="eager"
                            draggable={false}
                          />
                        </span>
                        <span>{activeLoadingPhase.title}</span>
                      </div>
                      <p className="chat-loading-copy">{activeLoadingPhase.description}</p>
                      <p className="chat-loading-hint">
                        {responseModePresentation.loadingHint} Se aparecer alguma ambiguidade, eu vou te avisar com clareza e pedir só o complemento necessário para seguir com segurança.
                      </p>
                    </div>
                  </motion.div>
                )}

                <div ref={messagesEndRef} />
              </div>
            </ScrollArea>

            {!isOnline && (
              <div className="flex items-center justify-center gap-2 px-4 py-2.5 bg-yellow-950/80 border-t border-yellow-600/50 text-center shadow-[0_-4px_12px_rgba(0,0,0,0.1)] relative z-20" role="alert">
                <Warning size={16} className="text-yellow-500" />
                <p className="text-xs text-yellow-500 font-medium tracking-wide">Sem conexão. Aguardando internet para continuar.</p>
              </div>
            )}
            
            {showNewMessageIndicator && (
              <div className="absolute bottom-full mb-3 left-0 right-0 flex justify-center z-50 pointer-events-none">
                <button
                  type="button"
                  className="bg-primary text-primary-foreground px-4 py-2 rounded-full shadow-lg text-xs font-medium animate-bounce pointer-events-auto flex items-center gap-1.5 hover:bg-primary/90 transition-colors"
                  onClick={() => {
                    const lastIndex = messages.length - 1;
                    const el = document.getElementById(`msg-${lastIndex}`);
                    if (el && messages[lastIndex].role === 'assistant') {
                      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    } else {
                      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
                    }
                    setShowNewMessageIndicator(false);
                  }}
                >
                  <ArrowDown size={14} weight="light" />
                  <span>Nova resposta</span>
                </button>
              </div>
            )}
            
            <form
              onSubmit={handleSubmit}
              className="chat-composer-form px-4 py-3 border-t border-[hsl(var(--border-subtle))] bg-[hsl(var(--surface-1))]"
            >
              <div className="flex items-center justify-between gap-4 mb-3.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground/60">
                  Modo de resposta
                </span>
                <div className="flex items-center bg-[hsl(var(--surface-3)/0.8)] border border-[hsl(var(--border-subtle))] p-0.5 rounded-full" role="group" aria-label="Selecionar modo de resposta">
                  {CHAT_RESPONSE_MODES.map((modeOption) => {
                    const optionPresentation = getChatResponseModePresentation(modeOption);
                    const isActive = responseMode === modeOption;

                    return (
                      <button
                        key={modeOption}
                        type="button"
                        onClick={() => setResponseMode(modeOption)}
                        disabled={isLoading || isStreaming}
                        className={`px-3.5 py-1 rounded-full text-xs font-semibold transition-all duration-200 cursor-pointer ${
                          isActive
                            ? 'bg-primary text-primary-foreground shadow-sm'
                            : 'text-muted-foreground hover:text-foreground'
                        }`}
                        aria-pressed={isActive}
                      >
                        {optionPresentation.label}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="chat-composer-box flex items-end gap-2 rounded-2xl border border-[hsl(var(--border-subtle))] bg-[hsl(var(--surface-2)/0.85)] px-4 py-2.5 focus-within:border-primary/45 focus-within:ring-1 focus-within:ring-primary/20 transition-all duration-200 shadow-sm">
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  onKeyDown={handleInputKeyDown}
                  placeholder={inputPlaceholder}
                  maxLength={2000}
                  aria-label="Sua pergunta para a CLARA"
                  rows={2}
                  className="chat-composer-textarea flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground/60 outline-none resize-none leading-relaxed h-[44px] min-h-[44px]"
                  disabled={isLoading || !isOnline}
                />
                <button
                  type="submit"
                  disabled={(!input.trim() && !isPulsing) || isLoading || !isOnline}
                  className="chat-composer-submit p-2 bg-primary text-primary-foreground rounded-xl disabled:opacity-20 disabled:bg-transparent disabled:text-muted-foreground hover:scale-105 active:scale-95 transition-all duration-200 shrink-0 cursor-pointer"
                  aria-label="Enviar mensagem"
                >
                  <PaperPlaneRight size={16} weight="light" />
                </button>
              </div>
            </form>
          </motion.aside>
        )}
      </AnimatePresence>
    </>,
    document.body,
  );
};

export default ChatSheet;
