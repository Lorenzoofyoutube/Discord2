import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { AlertTriangle } from 'lucide-react';

interface ChatMessageProps {
  id: number;
  userName: string;
  content: string;
  createdAt: Date;
  isModerated: number;
  flaggedReason?: string | null;
}

export function ChatMessage({
  id,
  userName,
  content,
  createdAt,
  isModerated,
  flaggedReason,
}: ChatMessageProps) {
  const timeAgo = formatDistanceToNow(new Date(createdAt), {
    addSuffix: true,
    locale: ptBR,
  });

  return (
    <div className="mb-4 p-4 card-neon relative">
      {/* Moderation Alert */}
      {isModerated === 1 && (
        <div className="mb-2 flex items-center gap-2 text-destructive">
          <AlertTriangle size={16} />
          <span className="text-xs font-bold">
            FLAGGED: {flaggedReason || 'Conteúdo suspeito'}
          </span>
        </div>
      )}

      {/* Message Header */}
      <div className="mb-2 flex items-center justify-between">
        <span className="font-bold neon-cyan text-sm">{userName}</span>
        <span className="text-xs neon-pink opacity-70">{timeAgo}</span>
      </div>

      {/* Message Content */}
      <p className="break-words text-foreground">{content}</p>

      {/* Decorative Corner */}
      <div className="absolute top-1 right-1 w-3 h-3 border-t-2 border-r-2 border-accent"></div>
      <div className="absolute bottom-1 left-1 w-3 h-3 border-b-2 border-l-2 border-accent"></div>
    </div>
  );
}
