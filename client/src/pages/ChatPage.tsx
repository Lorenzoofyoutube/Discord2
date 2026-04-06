import { useEffect, useRef, useState } from 'react';
import { useAuth } from '@/_core/hooks/useAuth';
import { getLoginUrl } from '@/const';
import { trpc } from '@/lib/trpc';
import { ChatMessage } from '@/components/ChatMessage';
import { Button } from '@/components/ui/button';
import { Send, LogOut, Wifi, WifiOff } from 'lucide-react';
import { toast } from 'sonner';
import { useWebSocket } from '@/hooks/useWebSocket';

export default function ChatPage() {
  const { user, logout, isAuthenticated, loading } = useAuth();
  const [messageText, setMessageText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [wsConnected, setWsConnected] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Fetch messages
  const { data: messages = [], refetch: refetchMessages } = trpc.chat.getMessages.useQuery();
  const { data: messageCount = 0 } = trpc.chat.getMessageCount.useQuery();

  // Send message mutation
  const sendMessageMutation = trpc.chat.sendMessage.useMutation({
    onSuccess: () => {
      setMessageText('');
      refetchMessages();
      toast.success('Mensagem enviada!');
    },
    onError: (error) => {
      toast.error(`Erro ao enviar: ${error.message}`);
    },
  });

  // WebSocket integration
  const { isConnected } = useWebSocket(
    (message) => {
      // Refresh messages when new message arrives
      refetchMessages();
    },
    (activity) => {
      // Handle activity updates (milestones, moderation)
      if (activity.eventType === 'milestone') {
        toast.success(`Marco atingido: ${activity.messageCount} mensagens!`);
      } else if (activity.eventType === 'moderation') {
        console.log('Moderation event:', activity.description);
      }
    }
  );

  // Update WebSocket connection status
  useEffect(() => {
    setWsConnected(isConnected());
  }, [isConnected]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!messageText.trim()) {
      toast.error('Mensagem não pode estar vazia');
      return;
    }

    if (!user) {
      toast.error('Você precisa estar autenticado');
      return;
    }

    setIsSubmitting(true);
    try {
      await sendMessageMutation.mutateAsync({ content: messageText });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="neon-cyan text-2xl font-bold animate-pulse">
          {'>'}  INICIALIZANDO SISTEMA...
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
        <div className="card-neon max-w-md w-full text-center">
          <h1 className="text-4xl font-bold mb-4 neon-cyan">
            [CHAT PÚBLICO]
          </h1>
          <p className="mb-6 neon-pink text-lg">
            {'>'}  ACESSO RESTRITO
          </p>
          <p className="mb-8 text-foreground">
            Você precisa estar autenticado para acessar o chat público. Faça login para continuar.
          </p>
          <a href={getLoginUrl()}>
            <Button className="btn-neon w-full">
              {'>'}  CONECTAR AGORA
            </Button>
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <div className="border-b-2 border-accent p-4 md:p-6 hud-bracket">
        <div className="container flex items-center justify-between">
          <div className="flex-1">
            <h1 className="text-2xl md:text-4xl font-bold neon-cyan">
              [CHAT PÚBLICO]
            </h1>
            <p className="text-sm md:text-base neon-pink mt-1">
              {'>'}  {messageCount} mensagens | Usuário: {user?.name}
            </p>
          </div>
          <div className="flex items-center gap-4">
            {/* WebSocket Status */}
            <div className="flex items-center gap-2 px-3 py-2 border-2 border-accent">
              {wsConnected ? (
                <>
                  <Wifi size={16} className="neon-cyan animate-pulse" />
                  <span className="text-xs font-bold neon-cyan hidden sm:inline">ONLINE</span>
                </>
              ) : (
                <>
                  <WifiOff size={16} className="neon-pink" />
                  <span className="text-xs font-bold neon-pink hidden sm:inline">OFFLINE</span>
                </>
              )}
            </div>
            {/* Logout Button */}
            <button
              onClick={logout}
              className="flex items-center gap-2 px-4 py-2 border-2 border-accent hover:bg-accent/10 transition-all"
              title="Desconectar"
            >
              <LogOut size={20} />
              <span className="hidden sm:inline text-sm font-bold">SAIR</span>
            </button>
          </div>
        </div>
      </div>

      {/* Neon divider line */}
      <div className="neon-line"></div>

      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6">
        <div className="container max-w-4xl">
          {messages.length === 0 ? (
            <div className="flex items-center justify-center h-64">
              <div className="text-center">
                <p className="neon-cyan text-xl font-bold mb-2">
                  {'>'}  NENHUMA MENSAGEM
                </p>
                <p className="neon-pink text-sm">
                  Seja o primeiro a enviar uma mensagem!
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              {messages.map((msg) => (
                <ChatMessage
                  key={msg.id}
                  id={msg.id}
                  userName={msg.userName || 'Anônimo'}
                  content={msg.content}
                  createdAt={msg.createdAt}
                  isModerated={msg.isModerated}
                  flaggedReason={msg.flaggedReason || undefined}
                />
              ))}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>
      </div>

      {/* Neon divider line */}
      <div className="neon-line"></div>

      {/* Input Area */}
      <div className="p-4 md:p-6 border-t-2 border-accent">
        <div className="container max-w-4xl">
          <form onSubmit={handleSendMessage} className="flex gap-2">
            <input
              type="text"
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              placeholder="> Digite sua mensagem aqui..."
              className="input-neon flex-1"
              disabled={isSubmitting}
              maxLength={1000}
            />
            <button
              type="submit"
              disabled={isSubmitting || !messageText.trim()}
              className="btn-neon flex items-center gap-2 px-6 py-3 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send size={20} />
              <span className="hidden sm:inline">ENVIAR</span>
            </button>
          </form>

          {/* Character counter */}
          <p className="text-xs neon-pink mt-2 opacity-70">
            {`${messageText.length}/1000`}
          </p>
        </div>
      </div>
    </div>
  );
}
