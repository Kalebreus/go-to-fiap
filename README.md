# Foco FIAP — Vestibular 2027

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
