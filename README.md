# Clever Dolphin — Vestibular 2027

Plataforma de estudo independente (não afiliada à FIAP). Site responsivo, com 42 aulas, 84 questões autorais, variações numéricas, simulados, estúdio de desafio, biblioteca, caderno de erros e painel de desempenho.

## Executar localmente

Não exige instalação de dependências. Use um servidor HTTP estático, por exemplo:

```bash
python -m http.server 8000
```

Acesse http://localhost:8000.

## Implantação no GitHub Pages

Em Settings → Pages → Build and deployment, selecione **Deploy from a branch**, branch `main`, pasta `/ (root)` e Save.

O progresso e os rascunhos permanecem no navegador (localStorage). Nenhum dado pessoal é enviado ao servidor.
A curadoria é carregada de `feed.json`. Atualize esse arquivo para publicar novas fontes e materiais sem mudar o código. Os exercícios são autorais e não representam a prova oficial.

O manual vigente está vinculado no site e deve prevalecer sobre qualquer informação complementar.

## Sala da Marina

Abra `#professor` para usar a tutoria local, a lousa de adição, números quadrados e porcentagem e os exercícios adaptativos. O progresso é salvo com as demais atividades. A voz e o ditado dependem das APIs de fala do navegador. O ditado pode ser processado pelo serviço de voz do navegador. A professora não usa um modelo generativo. A animação utiliza quatro quadros de uma arte original e CSS.

Teste de regressão: `node tests/marina.test.cjs`.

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
