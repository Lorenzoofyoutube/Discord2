# Public Chat App - TODO

## Arquitetura & Setup
- [x] Inicializar projeto web com scaffold (web-db-user)
- [x] Configurar schema do banco de dados com tabelas de mensagens
- [x] Implementar migrações SQL do banco de dados

## Backend - Chat & Moderação
- [x] Criar tabela de mensagens (messages) com campos: id, userId, content, createdAt, isModerated, flaggedReason
- [x] Implementar procedimento tRPC para enviar mensagens
- [x] Implementar procedimento tRPC para listar mensagens com paginação
- [x] Integrar LLM para detectar spam/conteúdo inadequado automaticamente
- [x] Criar sistema de moderação que marca mensagens suspeitas
- [x] Implementar WebSocket para notificações em tempo real de novas mensagens
- [x] Adicionar testes vitest para procedimentos de chat

## Backend - Notificações
- [x] Implementar sistema de notificações push ao proprietário
- [x] Notificar proprietário quando chat atinge marcos de atividade (10, 50, 100 mensagens)
- [x] Notificar proprietário sobre mensagens flagged pela moderação

## Frontend - Estética Cyberpunk
- [x] Configurar tema global com cores cyberpunk (preto profundo, rosa neon, ciano elétrico)
- [x] Implementar fontes sans-serif geométricas com efeitos de brilho neon
- [x] Criar componentes HUD com linhas técnicas e colchetes de canto
- [x] Adicionar efeitos visuais de brilho externo (glow) em textos

## Frontend - Interface de Chat
- [x] Criar página principal de chat (ChatPage.tsx)
- [x] Implementar lista de mensagens com scroll automático
- [x] Criar campo de entrada de texto com validação
- [x] Exibir nome do usuário e timestamp para cada mensagem
- [x] Indicador visual de mensagens moderadas/flagged
- [x] Implementar atualização em tempo real com WebSocket
- [x] Adicionar indicador de usuários online (status WebSocket)

## Frontend - Responsividade
- [x] Testar layout em desktop (1920px, 1366px)
- [x] Testar layout em tablet (768px)
- [x] Testar layout em mobile (375px, 414px)
- [x] Ajustar espaçamento e tamanho de fonte para mobile

## Testes & QA
- [x] Testar envio de mensagens
- [x] Testar recebimento em tempo real
- [x] Testar moderação automática com conteúdo suspeito
- [x] Testar notificações push ao proprietário
- [x] Testar responsividade em diferentes dispositivos
- [x] Testar autenticação e identificação de usuários
- [x] Executar testes vitest (10/10 testes passando)

## Deploy & GitHub
- [ ] Criar checkpoint final do projeto
- [ ] Publicar código no repositório GitHub (Lorenzoofyoutube/Discord2)
- [ ] Documentar instruções de uso

## Melhorias Futuras (Backlog)
- [ ] Sistema de reações em mensagens
- [ ] Edição e deleção de mensagens próprias
- [ ] Sistema de bloqueio de usuários
- [ ] Histórico de mensagens deletadas (para moderadores)
- [ ] Temas customizáveis (além de cyberpunk)
- [ ] Salas de chat privadas
- [ ] Integração com Discord/Telegram
