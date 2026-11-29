import { render, screen } from '@testing-library/react';
import { TooltipProvider } from '@/components/ui/tooltip';
import ChatSheet from '@/components/ChatSheet';
import { getChatResponseModePresentation, type ChatResponseMode } from '@/lib/chat-response-mode';

const state = vi.hoisted(() => ({
  isOpen: true,
  messages: [{ role: 'user', content: 'Como tramitar um processo?' }],
  pendingQuestion: null,
  isLoading: true,
  isStreaming: false,
  responseMode: 'didatico' as ChatResponseMode,
  runtimeMode: 'online',
  closeChat: vi.fn(),
  sendMessage: vi.fn(),
  clearMessages: vi.fn(),
  setResponseMode: vi.fn(),
}));

vi.mock('@/hooks/useChatStore', () => ({ useChat: () => state }));
vi.mock('@/hooks/use-mobile', () => ({ useIsMobile: () => false }));
vi.mock('@/hooks/useModalAccessibility', () => ({ useModalAccessibility: () => undefined }));

describe('ChatSheet loading state', () => {
  beforeEach(() => {
    HTMLElement.prototype.scrollIntoView = vi.fn();
    HTMLElement.prototype.scrollTo = vi.fn();
  });

  it.each(['direto', 'didatico'] as const)('shows the loading hint for %s without throwing', (mode) => {
    state.responseMode = mode;
    render(<TooltipProvider><ChatSheet /></TooltipProvider>);
    expect(screen.getByText(new RegExp(getChatResponseModePresentation(mode).loadingHint))).toBeInTheDocument();
  });
});
