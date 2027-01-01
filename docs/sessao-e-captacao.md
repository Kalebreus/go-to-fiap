# Sessão temporária e captação local — Clever Dolphin

## Diagnóstico
- O cofre guardava a chave derivada apenas em memória. Recarregar a aba exigia derivá-la novamente com a senha.
- Um evento de visibilidade bloqueava o cofre ao retornar depois de cinco minutos em segundo plano.
- Rotas por hash não precisavam de autenticação independente. No entanto, suspensão/reinicialização pelo navegador dava a impressão de pedidos repetidos.
- Visitantes novos encontravam a configuração de cofre antes de conhecer a plataforma.

## Sessão
1. Inicialização: carregar a cópia criptografada, validar a sessão temporária e autenticar o conteúdo atual. Se faltar sessão válida, apresentar a senha.
2. Senha correta: gerar token aleatório de 256 bits, com identificador e data, exclusivamente em `sessionStorage`. O token não é um indicador booleano de confiança.
3. Cofre: a chave é importada como não extraível. O IndexedDB recebe somente uma cópia criptografada da chave, vinculada ao identificador e ao salt do cofre. O token não entra no IndexedDB, localStorage nem em cookies. O espelho preexistente continua exclusivamente criptografado.
4. Navegação: nenhuma autenticação adicional ao trocar de rota, interagir ou voltar do segundo plano.
5. Recarga na mesma aba: autenticar e decifrar a cópia do cofre com a chave recuperada pela sessão temporária; falhar fechado diante de token inválido, registro alterado ou incompatibilidade.
6. Bloquear dados (saída): salvar alterações, remover o token e o invólucro da sessão, limpar referências às chaves e recarregar.
7. Storage indisponível: senha na inicialização, aviso local e desbloqueio em memória quando o cofre estiver acessível.
8. Não limpar o token em `beforeunload` ou `pagehide`: esses eventos também ocorrem no F5. O navegador controla o encerramento efetivo da sessão.

Limites: há um invólucro de sessão por navegador; outra aba que desbloquear o cofre pode invalidar a retomada da primeira. A sessão normalmente termina ao fechar sua aba. Android/Chrome pode preservar abas em segundo plano ou restaurar uma sessão encerrada; não é possível distinguir todos esses casos de um reload com sessionStorage. “Bloquear dados” encerra explicitamente a sessão. O cofre não protege dados já desbloqueados de scripts maliciosos executados na própria origem, extensões comprometidas ou alguém com acesso ao dispositivo desbloqueado.

## Funil
### 1 — Entrada (#inicio, visitante novo)
- **Estude no seu ritmo**
- Aprenda com aulas, questões inéditas e progresso real.
- [Começar agora]
- Gratuito. Funciona offline após a instalação.

### 2 — Interesse e cadastro (#cadastro)
- **Crie seu perfil gratuito**
- Salve seu progresso com proteção por senha.
- E-mail (obrigatório)
- Senha de proteção (12–256 caracteres, obrigatória)
- [Criar perfil]
- Continuar sem cadastro (não salva progresso).
- Tenho um backup criptografado (restauração existente).
- Nota local: e-mail não verificado nem enviado. Sem recuperação de senha.

### 3 — Ativação (#inicio, após cadastro)
- **Seu perfil está pronto!**
- Checklist: perfil protegido; nome opcional; primeira aula.
- [Começar primeira aula] (ou continuar estudando se já houver avanço).
- A sugestão exclui aulas concluídas.

### 4 — Retenção (#inicio e progresso existente)
- **Seu avanço:** aulas concluídas / total.
- Dica de estudo local, retomada do progresso e perfil existente.
- Não há disparo de e-mail: cadastro local não é conta online; nenhum serviço externo recebe dados.

## Eventos de medição
Somente nome e horário, uma ocorrência por evento e sessão; lista limitada a 100. sessionStorage, com fallback em memória. Nenhuma informação de contato, senha ou identificador de usuário.

| Evento | Registro |
|---|---|
| funnel_view | Entrada de visitante exibida |
| funnel_cta_click | Começar agora |
| funnel_signup_start | Formulário exibido |
| funnel_signup_complete | Cofre criado e cadastro persistido |
| funnel_guest_continue | Modo visitante escolhido |
| funnel_activation_view | Checklist exibido |
| funnel_activation_start | Início da primeira aula / continuidade |
| funnel_first_lesson | Primeira aula concluída no perfil registrado |
| funnel_return | Entrada em perfil previamente cadastrado |

Registros consultáveis no painel de privacidade. Não são métricas agregadas de todos os visitantes; não existe servidor de analytics.

## Aceite
- [x] Autenticação com token validado criptograficamente; sem revalidação por rota.
- [x] Renovação da execução JS na mesma sessão com dados criptografados preservados.
- [x] Nova sessão sem token e token adulterado exigem senha.
- [x] Bloqueio explícito remove token e invólucro.
- [x] Fallback para armazenamento temporário restrito.
- [x] Sem senha em texto puro, cookies ou autenticação em localStorage.
- [x] Funil com duas entradas obrigatórias, validação, CTA principal, visitante opcional e ativação.
- [x] Eventos locais sem informações pessoais, estilo Ocean, rótulos e foco visível.
- [x] Testes automatizados em Node com Web Crypto real, simulando storage e reinicialização: `node --test tests/*.cjs`.
- [ ] Teste físico do ciclo de vida do PWA no Android do proprietário: exige validação nesse aparelho.

Esta mudança não altera o banco de aulas/questões nem a seleção de conteúdo inédito.
