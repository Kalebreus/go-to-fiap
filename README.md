# Clever Dolphin — Estúdio de Estudos

Plataforma educacional independente, sem vínculo com organizadores de provas. Site responsivo e bilíngue, com 92 aulas, 256 questões autorais, variações numéricas, simulados, estúdio de desafio, biblioteca, caderno de erros e painel de desempenho.

## Executar localmente

Não exige instalação de dependências. Use um servidor HTTP estático, por exemplo:

```bash
python -m http.server 8000
```

Acesse http://localhost:8000.

## Implantação no GitHub Pages

A publicação existente usa GitHub Actions em pushes para `main`. O workflow executa os testes, compila o estúdio e publica os arquivos estáticos pelo GitHub Pages. Não é necessário alterar a configuração de Pages.

O progresso e os rascunhos protegidos permanecem no cofre criptografado local; o visitante pode estudar sem salvar. O cadastro local não exige e-mail. Por padrão nenhum dado de perfil é enviado ao servidor; recursos opcionais de ditado têm avisos próprios.
A curadoria é carregada de `feed.json`. Atualize esse arquivo para publicar novas fontes e materiais sem mudar o código. Os exercícios são autorais, organizados por assunto e nível, e não representam provas oficiais. A biblioteca externa preserva créditos de autoria e não apresenta provas específicas como base da plataforma.

## Sala da Marina

Abra `#professor` para usar a tutoria local, a lousa de adição, números quadrados e porcentagem e os exercícios adaptativos. O progresso é salvo com as demais atividades. A voz e o ditado dependem das APIs de fala do navegador. O ditado pode ser processado pelo serviço de voz do navegador. A professora não usa um modelo generativo. A animação utiliza quatro quadros de uma arte original e CSS.

Teste de aprendizagem e regressão: `node tests/learning.test.cjs`.

## Estúdio Marina — aplicativo React

A rota `#professor` utiliza React, TypeScript, Vite e WebGL. O conteúdo e o avanço do estudante continuam integrados às funções didáticas existentes. A publicação usa GitHub Actions para compilar a interface antes do deploy estático.

```sh
npm ci --prefix studio
npm run build --prefix studio
python -m http.server 8000
# http://localhost:8000/#professor
```

As nove falas em `assets/studio/` são gravações de voz neural PT-BR, geradas especificamente para a Marina. O navegador não faz fallback para síntese de voz padrão. Para narrar respostas novas, existe um modo local experimental (Kokoro, voz portuguesa, download de modelo sob opção explícita), ou a API de nuvem preparada em `studio/server`.

### Configuração de produção (opcional)

1. Criar o projeto Firebase, habilitar Authentication (e-mail/senha e Google), autorizar o domínio do GitHub Pages. Inserir a configuração **pública** do app Web em `studio-config.js`. O progresso ainda fica local; autenticação não sincroniza automaticamente os estudos.
2. Hospedar `studio/server` em um serviço Node.js HTTPS. Configurar as variáveis da amostra `.env.example` de forma segura no ambiente do servidor. Usar credenciais Firebase Admin, uma voz ElevenLabs autorizada e uma chave de transcrição OpenAI. Nunca inserir segredos no frontend. Executar `npm install`, depois `node --env-file=.env server.mjs`. Definir `backendUrl` para a origem HTTPS.
3. Sem a configuração de nuvem, a tutora usa o currículo local e as gravações prontas; o microfone grava localmente, ou oferece ditado opcional do navegador. O modelo neural local não é garantido em todos os dispositivos.
4. O avatar utiliza texturas originais, WebGL, piscadas e movimento labial por amplitude do áudio. Não é um modelo Live2D Cubism. Para integração futura, providenciar um SDK licenciado e o arquivo de personagem rigado (`.moc3`, `.model3.json`, texturas e expressões).
5. Para preparar o aplicativo móvel, execute `npm run mobile:prepare --prefix studio`. Em seguida, dentro de `studio`, instale a plataforma correspondente (Android/iOS) da mesma versão de Capacitor instalada e use `npx cap add android`, `npx cap sync android`. O APK ainda não está gerado; configure permissões de microfone e teste em dispositivos reais.


## Aplicativo offline (PWA)

Abra https://kalebreus.github.io/go-to-fiap/ uma vez com internet, toque em **Offline** e aguarde a confirmação. No Chrome (Android) instale pelo botão ou menu; no Safari (iPhone), use Compartilhar → Adicionar à Tela de Início. Abra o app instalado e confirme novamente antes de desligar a conexão.

Aulas, questões, diagnóstico, plano adaptativo, revisão, laboratório, mentoria textual local e áudios gravados da Marina são salvos localmente. A última curadoria obtida fica disponível no cache; links externos, serviços em nuvem e downloads de voz neural experimental precisam de acesso à internet. O progresso é mantido no armazenamento do navegador/dispositivo; limpá-lo ou ter os dados removidos pelo sistema pode exigir um novo download. A atualização de conteúdo local é oferecida no painel Offline quando uma nova versão estiver pronta. Não há APK ou publicação em loja.

O build do estúdio gera `studio-dist/offline-version.js` com a versão e os caminhos necessários para o service worker. Nenhuma credencial ou dado pessoal é armazenado no cache do aplicativo.

### Local data protection

Clever Dolphin protects saved learning progress, session history, drafts, profile details and usage statistics in a password-protected local vault. It uses the browser's Web Crypto API: AES-256-GCM with a new random 96-bit nonce per write, a random 128-bit salt and PBKDF2-HMAC-SHA-256 with 600,000 iterations. The non-extractable key is held in memory while unlocked. An encrypted IndexedDB record is the canonical store; a best-effort encrypted localStorage mirror supports recovery. The initial migration checks the legacy copies and removes them only after a successful encrypted transaction. Concurrent writes use a revision check. Guest mode does not save study data or personal details.

The vault is not an online account or an automatic cloud backup. Keep the password and encrypted export separately. There is no password recovery. Clear browser storage only after saving and verifying a backup. Lock the vault on shared devices. The resume token lives in sessionStorage; some browsers can restore a previous tab/session after closing. Use the explicit lock action for reliable immediate locking. Browser settings, public lessons and static assets are not secret or encrypted. While unlocked, malicious scripts, compromised devices, browser extensions and people with device access may still access the data. The app uses HTTPS and a restrictive content security policy; these controls are not a substitute for a security audit or server-side authentication for a future online community.

Run `node tests/learning.test.cjs` for the learning and cryptographic regression tests.
