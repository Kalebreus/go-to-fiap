# Mapa de autonomia — Clever Dolphin

## Escopo

- 20 rotas principais, 82 variações de rota verificadas por teste de renderização e 92 aulas verificadas separadamente.
- A identidade Ocean é compartilhada por todas as rotas. Menus e botões permitem navegação explícita; cada bloco tem contexto próprio.
- Rótulos e textos de interface são curtos. Enunciados, soluções, notas de privacidade e conteúdos didáticos ficam completos; duas linhas visuais não podem ser garantidas em qualquer tela, idioma ou tamanho de fonte.
- Valores variáveis são descritos abaixo, não simulados. A revisão não altera acervo, questões, criptografia ou registros reais.
- Verificação automatizada: ausência das expressões narrativas proibidas nas variantes testadas, marcação Ocean comum, testes de progresso, sessões e cofre. A apresentação visual em aparelho Android real requer validação.

## Blocos isolados

### Abertura e resumo — `#inicio`

- **Conteúdo anterior:** Saudação, experiência e recomendações.
- **Propósito:** Mostrar estado atual do estudante.
- **Título simplificado:** Seu espaço de estudos
- **Conteúdo autocontido:** Nome e XP calculados pelos registros reais.
- **Nota obrigatória:** A pontuação não mede domínio.
- **Autonomia:** ✅ Sem remissão narrativa a outra seção.

### Aula atual — `#inicio`

- **Conteúdo anterior:** Próxima aula, progresso e ação.
- **Propósito:** Permitir retomar a aula.
- **Título simplificado:** Continuar estudando
- **Conteúdo autocontido:** Nome da aula; aulas concluídas; continuar.
- **Nota obrigatória:** Nenhuma.
- **Autonomia:** ✅ Sem remissão narrativa a outra seção.

### Vitrine de fundamentos e exploração — `#inicio`

- **Conteúdo anterior:** Capas, matérias e cursos.
- **Propósito:** Encontrar uma matéria visualmente.
- **Título simplificado:** Fundamentos / Explore o mundo
- **Conteúdo autocontido:** Matéria, total de aulas, progresso e seleção.
- **Nota obrigatória:** Nenhuma.
- **Autonomia:** ✅ Sem remissão narrativa a outra seção.

### Treinos e ferramentas — `#inicio`

- **Conteúdo anterior:** Atalhos e recomendações.
- **Propósito:** Iniciar uma atividade diretamente.
- **Título simplificado:** Seu treino de hoje / Seu espaço de estudo
- **Conteúdo autocontido:** Ações com rótulos diretos e finalidade própria.
- **Nota obrigatória:** Nenhuma.
- **Autonomia:** ✅ Sem remissão narrativa a outra seção.

### Aula atual — `#continuar`

- **Conteúdo anterior:** Retomada e progresso.
- **Propósito:** Retomar estudo.
- **Título simplificado:** Retomar estudos
- **Conteúdo autocontido:** Aula atual, progresso e botão de ação.
- **Nota obrigatória:** Nenhuma.
- **Autonomia:** ✅ Sem remissão narrativa a outra seção.

### Recentes — `#continuar`

- **Conteúdo anterior:** Lista de aulas visitadas.
- **Propósito:** Reabrir uma aula visitada.
- **Título simplificado:** Aulas recentes
- **Conteúdo autocontido:** Nome, matéria e estado; vazio quando não há aulas.
- **Nota obrigatória:** Nenhuma.
- **Autonomia:** ✅ Sem remissão narrativa a outra seção.

### Favoritas — `#continuar`

- **Conteúdo anterior:** Lista de aulas marcadas.
- **Propósito:** Reabrir material salvo.
- **Título simplificado:** Aulas salvas
- **Conteúdo autocontido:** Nome, matéria, ação de abrir ou remover.
- **Nota obrigatória:** Dados locais; persistência depende do cofre.
- **Autonomia:** ✅ Sem remissão narrativa a outra seção.

### Identificação — `#perfil`

- **Conteúdo anterior:** Foto, nome, experiência e nível.
- **Propósito:** Identificar o estudante.
- **Título simplificado:** Quem é você
- **Conteúdo autocontido:** Nome, fase, nível e editar perfil.
- **Nota obrigatória:** Nenhuma.
- **Autonomia:** ✅ Sem remissão narrativa a outra seção.

### Espaço de aprendizagem — `#perfil`

- **Conteúdo anterior:** Primeiro registro, tempo, aulas, questões e dias.
- **Propósito:** Exibir uso e estudo.
- **Título simplificado:** Seu espaço de aprendizagem
- **Conteúdo autocontido:** Primeiro registro; experiência em aulas; tempo estimado; questões diferentes; dias.
- **Nota obrigatória:** Tempo estimado; não é formação acadêmica; registros neste navegador.
- **Autonomia:** ✅ Sem remissão narrativa a outra seção.

### Pontos fortes — `#perfil`

- **Conteúdo anterior:** Matérias com evidências de acertos.
- **Propósito:** Identificar áreas de destaque.
- **Título simplificado:** Seus pontos fortes
- **Conteúdo autocontido:** Estado atual ou matérias com percentual e quantidade de questões.
- **Nota obrigatória:** 5 questões diferentes, 80% de acertos recentes, 2 tópicos e 2 dias de acertos. Não garante domínio.
- **Autonomia:** ✅ Sem remissão narrativa a outra seção.

### Progresso por matéria — `#perfil`

- **Conteúdo anterior:** Percentual por matéria.
- **Propósito:** Visualizar aulas concluídas.
- **Título simplificado:** Progresso por matéria
- **Conteúdo autocontido:** Matéria, número de aulas, percentual de conclusão.
- **Nota obrigatória:** Percentual de aulas não mede domínio.
- **Autonomia:** ✅ Sem remissão narrativa a outra seção.

### Contatos — `#perfil/dados`

- **Conteúdo anterior:** E-mail, telefone e edição.
- **Propósito:** Gerenciar contatos privados.
- **Título simplificado:** Dados pessoais
- **Conteúdo autocontido:** E-mail e telefone: informado ou não informado. Editar dados.
- **Nota obrigatória:** Cofre local, contatos não enviados nem verificados, sem conta online; visíveis na edição; acessíveis a quem usar o cofre aberto.
- **Autonomia:** ✅ Sem remissão narrativa a outra seção.

### Comunidade — `#perfil/dados`

- **Conteúdo anterior:** Interesses e situação das salas.
- **Propósito:** Gerenciar interesses de estudo.
- **Título simplificado:** Minha comunidade
- **Conteúdo autocontido:** Comunidade indisponível; nenhum chat conectado; interesses; editar.
- **Nota obrigatória:** Interesses privados, não criam contatos.
- **Autonomia:** ✅ Sem remissão narrativa a outra seção.

### Nível — `#perfil/recompensas`

- **Conteúdo anterior:** Experiência, nível e próxima meta.
- **Propósito:** Mostrar recompensa por estudo real.
- **Título simplificado:** Nível
- **Conteúdo autocontido:** Nível atual, XP e meta quando disponível.
- **Nota obrigatória:** 50 XP por aula concluída; 10 XP por questão autoral diferente correta. Repetir não soma.
- **Autonomia:** ✅ Sem remissão narrativa a outra seção.

### Conquistas — `#perfil/recompensas`

- **Conteúdo anterior:** Marcos alcançados.
- **Propósito:** Mostrar resultados de atividade.
- **Título simplificado:** Conquistas
- **Conteúdo autocontido:** Nome e estado de cada conquista.
- **Nota obrigatória:** Nenhuma.
- **Autonomia:** ✅ Sem remissão narrativa a outra seção.

### Histórico — `#perfil/recompensas`

- **Conteúdo anterior:** Eventos de pontuação.
- **Propósito:** Explicar a origem dos pontos.
- **Título simplificado:** Histórico de pontuação
- **Conteúdo autocontido:** Aula ou questão, data quando existente, XP.
- **Nota obrigatória:** Últimos 30 registros.
- **Autonomia:** ✅ Sem remissão narrativa a outra seção.

### Cofre — `#perfil/privacidade`

- **Conteúdo anterior:** Proteção, estado e exportação.
- **Propósito:** Gerenciar segurança local.
- **Título simplificado:** Segurança dos dados
- **Conteúdo autocontido:** Estado do cofre, proteger dados ou exportar backup criptografado.
- **Nota obrigatória:** Senha exclusiva e bloqueio em dispositivo compartilhado.
- **Autonomia:** ✅ Sem remissão narrativa a outra seção.

### Privacidade — `#perfil/privacidade`

- **Conteúdo anterior:** Armazenamento local.
- **Propósito:** Explicar tratamento de dados.
- **Título simplificado:** Privacidade e uso
- **Conteúdo autocontido:** Registros pessoais neste navegador; não publicados.
- **Nota obrigatória:** Materiais externos têm créditos; evite dados pessoais nas anotações.
- **Autonomia:** ✅ Sem remissão narrativa a outra seção.

### Formulário — `#perfil/editar`

- **Conteúdo anterior:** Nome, foto, contatos e interesses.
- **Propósito:** Editar dados próprios.
- **Título simplificado:** Editar perfil
- **Conteúdo autocontido:** Campos rotulados; escolher/remover foto; salvar ou cancelar.
- **Nota obrigatória:** Cofre aberto obrigatório; contatos opcionais; imagens JPEG, PNG, WebP ou GIF até 10 MB.
- **Autonomia:** ✅ Sem remissão narrativa a outra seção.

### Vitrine de cursos — `#trilhas[/matéria]`

- **Conteúdo anterior:** Matérias e quantidades.
- **Propósito:** Escolher área de estudo.
- **Título simplificado:** Catálogo de aulas
- **Conteúdo autocontido:** Capas, matérias e progresso.
- **Nota obrigatória:** Nenhuma.
- **Autonomia:** ✅ Sem remissão narrativa a outra seção.

### Filtros e pesquisa — `#trilhas[/matéria]`

- **Conteúdo anterior:** Busca, matéria e nível.
- **Propósito:** Localizar uma aula.
- **Título simplificado:** Matérias / Nível
- **Conteúdo autocontido:** Busca e seleção; filtros aplicados nesta rota.
- **Nota obrigatória:** Nenhuma.
- **Autonomia:** ✅ Sem remissão narrativa a outra seção.

### Lista de aulas — `#trilhas[/matéria]`

- **Conteúdo anterior:** Aulas por nível, estado e quantidade.
- **Propósito:** Abrir uma aula.
- **Título simplificado:** Aulas disponíveis
- **Conteúdo autocontido:** Nome, nível, estado e seleção.
- **Nota obrigatória:** Nenhuma.
- **Autonomia:** ✅ Sem remissão narrativa a outra seção.

### Identificação — `#aula/id`

- **Conteúdo anterior:** Matéria, capa, nível, status.
- **Propósito:** Identificar a aula.
- **Título simplificado:** Título da aula
- **Conteúdo autocontido:** Matéria, título e progresso de aulas.
- **Nota obrigatória:** Nenhuma.
- **Autonomia:** ✅ Sem remissão narrativa a outra seção.

### Leitura — `#aula/id`

- **Conteúdo anterior:** Conceito, exemplo e técnica.
- **Propósito:** Ensinar conteúdo.
- **Título simplificado:** Conceito
- **Conteúdo autocontido:** Explicação, exemplo resolvido e técnica opcional.
- **Nota obrigatória:** Texto didático integral.
- **Autonomia:** ✅ Sem remissão narrativa a outra seção.

### Exercícios — `#aula/id`

- **Conteúdo anterior:** Questões e controle de conclusão.
- **Propósito:** Praticar conteúdo da própria aula.
- **Título simplificado:** Exercícios
- **Conteúdo autocontido:** Resolver, retomar ou revisar exercícios; marcar leitura.
- **Nota obrigatória:** Leitura não garante domínio.
- **Autonomia:** ✅ Sem remissão narrativa a outra seção.

### Lista de módulos — `#aula/id/modulos`

- **Conteúdo anterior:** Aulas agrupadas por nível.
- **Propósito:** Localizar aulas da matéria.
- **Título simplificado:** Módulos
- **Conteúdo autocontido:** Nível, quantidade concluída e estado por aula.
- **Nota obrigatória:** Nenhuma.
- **Autonomia:** ✅ Sem remissão narrativa a outra seção.

### Nota privada — `#aula/id/anotacoes`

- **Conteúdo anterior:** Campo e salvamento.
- **Propósito:** Registrar ideias pessoais.
- **Título simplificado:** Minhas anotações
- **Conteúdo autocontido:** Anote ideias, dúvidas e exemplos. Salvar registro.
- **Nota obrigatória:** Privada, não publicada; cofre aberto necessário.
- **Autonomia:** ✅ Sem remissão narrativa a outra seção.

### Reflexão — `#aula/id/reflexoes`

- **Conteúdo anterior:** Campo e salvamento.
- **Propósito:** Fazer autoavaliação pessoal.
- **Título simplificado:** Reflexões de aprendizagem
- **Conteúdo autocontido:** O que aprendeu? O que precisa praticar? Salvar registro.
- **Nota obrigatória:** Privada, não publicada; cofre aberto necessário.
- **Autonomia:** ✅ Sem remissão narrativa a outra seção.

### Materiais externos — `#aula/id/materiais`

- **Conteúdo anterior:** Links por matéria.
- **Propósito:** Encontrar recurso complementar.
- **Título simplificado:** Materiais desta aula
- **Conteúdo autocontido:** Nome e fonte de cada material.
- **Nota obrigatória:** Links externos exigem internet.
- **Autonomia:** ✅ Sem remissão narrativa a outra seção.

### Ações e navegação — `#aula/id`

- **Conteúdo anterior:** Salvar, compartilhar, perguntar e anterior/próxima.
- **Propósito:** Permitir ações diretas.
- **Título simplificado:** Salvar aula / Compartilhar aula / Perguntar à Marina
- **Conteúdo autocontido:** Botões individuais e identificação da próxima aula.
- **Nota obrigatória:** Nenhuma.
- **Autonomia:** ✅ Sem remissão narrativa a outra seção.

### Treino recomendado — `#pratica[/matéria]`

- **Conteúdo anterior:** Sugestões adaptativas.
- **Propósito:** Iniciar prática sugerida.
- **Título simplificado:** Treino recomendado
- **Conteúdo autocontido:** Matéria, quantidade e iniciar.
- **Nota obrigatória:** Nenhuma.
- **Autonomia:** ✅ Sem remissão narrativa a outra seção.

### Personalização — `#pratica[/matéria]`

- **Conteúdo anterior:** Matéria, nível e tamanho.
- **Propósito:** Montar exercício.
- **Título simplificado:** Personalizar treino
- **Conteúdo autocontido:** Seleções locais e botão de iniciar.
- **Nota obrigatória:** Nenhuma.
- **Autonomia:** ✅ Sem remissão narrativa a outra seção.

### Questão e retorno — `#pratica/ativa`

- **Conteúdo anterior:** Perguntas, alternativas e feedback.
- **Propósito:** Praticar e aprender pelo retorno.
- **Título simplificado:** Resolva a questão
- **Conteúdo autocontido:** Questão, opções, correção, explicação e estado de sessão.
- **Nota obrigatória:** Enunciado e explicação integrais.
- **Autonomia:** ✅ Sem remissão narrativa a outra seção.

### Resultado — `#pratica/ativa`

- **Conteúdo anterior:** Acertos, comentários e ações.
- **Propósito:** Revisar desempenho do treino.
- **Título simplificado:** Resultado do treino
- **Conteúdo autocontido:** Acertos, percentual e questões respondidas.
- **Nota obrigatória:** Acertos não garantem domínio.
- **Autonomia:** ✅ Sem remissão narrativa a outra seção.

### Opções — `#simulados`

- **Conteúdo anterior:** Três tamanhos, histórico.
- **Propósito:** Escolher uma avaliação.
- **Título simplificado:** Simulados
- **Conteúdo autocontido:** Prática rápida, intermediária e desafio completo; resultados anteriores.
- **Nota obrigatória:** Treinos autorais; não são prova oficial.
- **Autonomia:** ✅ Sem remissão narrativa a outra seção.

### Avaliação e resultado — `#simulados/ativo`

- **Conteúdo anterior:** Cronômetro, respostas e resultado.
- **Propósito:** Realizar avaliação independente.
- **Título simplificado:** Sua avaliação
- **Conteúdo autocontido:** Questão, alternativas, tempo restante e resultado ao finalizar.
- **Nota obrigatória:** Sem correção durante avaliação; material autoral.
- **Autonomia:** ✅ Sem remissão narrativa a outra seção.

### Tema — `#desafio`

- **Conteúdo anterior:** Enunciado da proposta.
- **Propósito:** Apresentar tema de escrita.
- **Título simplificado:** Escrita e desafios
- **Conteúdo autocontido:** Tema, situação e tarefa.
- **Nota obrigatória:** Preserva enunciado autoral completo.
- **Autonomia:** ✅ Sem remissão narrativa a outra seção.

### Resposta — `#desafio`

- **Conteúdo anterior:** Rascunho de escrita.
- **Propósito:** Produzir texto próprio.
- **Título simplificado:** Sua resposta
- **Conteúdo autocontido:** Campo de resposta e estado de salvamento.
- **Nota obrigatória:** Persistência depende do cofre.
- **Autonomia:** ✅ Sem remissão narrativa a outra seção.

### Autoavaliação — `#desafio`

- **Conteúdo anterior:** Checklist.
- **Propósito:** Avaliar a própria produção.
- **Título simplificado:** Checklist de autoavaliação
- **Conteúdo autocontido:** Critérios individuais de conferência.
- **Nota obrigatória:** Não é nota oficial.
- **Autonomia:** ✅ Sem remissão narrativa a outra seção.

### Pesquisa — `#biblioteca[/matéria]`

- **Conteúdo anterior:** Filtro, favoritos e materiais.
- **Propósito:** Encontrar recursos.
- **Título simplificado:** Biblioteca Viva / Pesquisar materiais
- **Conteúdo autocontido:** Pesquisa, matéria, tipo, favoritos, nome e fonte.
- **Nota obrigatória:** Links externos exigem internet; catálogo local não baixa sites de terceiros.
- **Autonomia:** ✅ Sem remissão narrativa a outra seção.

### Erros — `#revisao[/matéria]`

- **Conteúdo anterior:** Questões erradas e ações.
- **Propósito:** Praticar pontos em que errou.
- **Título simplificado:** Revisão de erros
- **Conteúdo autocontido:** Estado vazio ou questões pendentes; iniciar revisão.
- **Nota obrigatória:** Nenhuma.
- **Autonomia:** ✅ Sem remissão narrativa a outra seção.

### Progresso — `#progresso[/matéria]`

- **Conteúdo anterior:** Métricas e evidências recentes.
- **Propósito:** Entender os resultados.
- **Título simplificado:** Desempenho geral / Seu desempenho em [matéria]
- **Conteúdo autocontido:** Aulas, prática, acertos, evidências e filtros.
- **Nota obrigatória:** Acertos e aulas não garantem domínio.
- **Autonomia:** ✅ Sem remissão narrativa a outra seção.

### Gráfico e histórico — `#progresso[/matéria]`

- **Conteúdo anterior:** Dias, acertos, aulas e atividades.
- **Propósito:** Acompanhar tendências.
- **Título simplificado:** Últimos 7 dias / Acertos por matéria / Aulas concluídas / Histórico de atividades
- **Conteúdo autocontido:** Medidas com unidade e período explícitos.
- **Nota obrigatória:** Histórico local; não é certificação.
- **Autonomia:** ✅ Sem remissão narrativa a outra seção.

### Meta — `#agenda`

- **Conteúdo anterior:** Objetivo diário e data.
- **Propósito:** Definir rotina.
- **Título simplificado:** Meta diária
- **Conteúdo autocontido:** Meta em minutos; ajustar e salvar.
- **Nota obrigatória:** Nenhuma.
- **Autonomia:** ✅ Sem remissão narrativa a outra seção.

### Foco — `#agenda`

- **Conteúdo anterior:** Cronômetro.
- **Propósito:** Medir sessão de foco.
- **Título simplificado:** Tempo de foco
- **Conteúdo autocontido:** Iniciar, pausar e concluir.
- **Nota obrigatória:** Tempo estimado.
- **Autonomia:** ✅ Sem remissão narrativa a outra seção.

### Calendário — `#agenda`

- **Conteúdo anterior:** Dias da semana e atividades.
- **Propósito:** Acompanhar rotina semanal.
- **Título simplificado:** Calendário semanal
- **Conteúdo autocontido:** Datas e progresso diário.
- **Nota obrigatória:** Nenhuma.
- **Autonomia:** ✅ Sem remissão narrativa a outra seção.

### Curadoria — `#radar`

- **Conteúdo anterior:** Data, estado e notícias.
- **Propósito:** Acessar novos materiais.
- **Título simplificado:** Radar de estudos
- **Conteúdo autocontido:** Última curadoria; sincronizar; itens com fontes.
- **Nota obrigatória:** Sincronização exige internet; offline usa cópia local.
- **Autonomia:** ✅ Sem remissão narrativa a outra seção.

### Matérias — `#primeiros-passos`

- **Conteúdo anterior:** Mapa de sete trilhas.
- **Propósito:** Escolher uma trilha guiada.
- **Título simplificado:** Trilhas para iniciantes
- **Conteúdo autocontido:** Matéria, estado e progresso.
- **Nota obrigatória:** Nenhuma.
- **Autonomia:** ✅ Sem remissão narrativa a outra seção.

### Missões — `#primeiros-passos/matéria`

- **Conteúdo anterior:** Etapas, cadeados e lições.
- **Propósito:** Entender a sequência de estudo.
- **Título simplificado:** Trilha de [matéria] / Missões da matéria
- **Conteúdo autocontido:** Etapa, aula e estado; ações diretas.
- **Nota obrigatória:** Missões têm sequência, mas aulas do catálogo são livres.
- **Autonomia:** ✅ Sem remissão narrativa a outra seção.

### Missão — `#primeiros-passos/id`

- **Conteúdo anterior:** Ensino, exercícios, correção e finalização.
- **Propósito:** Resolver atividade guiada.
- **Título simplificado:** Título da missão
- **Conteúdo autocontido:** Conceito, questões, resultado e recompensa real.
- **Nota obrigatória:** Enunciados e explicações mantidos; não mede domínio.
- **Autonomia:** ✅ Sem remissão narrativa a outra seção.

### Registro de alterações — `#novidades`

- **Conteúdo anterior:** Novidades por data e tipo.
- **Propósito:** Consultar o que mudou.
- **Título simplificado:** O que foi atualizado
- **Conteúdo autocontido:** Categorias, datas, títulos, itens vistos e fontes.
- **Nota obrigatória:** Marcações neste navegador; atualização online.
- **Autonomia:** ✅ Sem remissão narrativa a outra seção.

### Objetivo e recomendações — `#meu-plano`

- **Conteúdo anterior:** Objetivo, conteúdos sugeridos e níveis.
- **Propósito:** Obter plano ajustado ao estudo.
- **Título simplificado:** Plano de estudos / Assuntos recomendados / Nível sugerido por matéria
- **Conteúdo autocontido:** Objetivo, recomendações e nível sugerido.
- **Nota obrigatória:** Estimativa baseada nos registros existentes, não certificação.
- **Autonomia:** ✅ Sem remissão narrativa a outra seção.

### Avaliação — `#diagnostico`

- **Conteúdo anterior:** Convite, questões e resultado.
- **Propósito:** Estimar nível inicial.
- **Título simplificado:** Diagnóstico de aprendizagem / Avalie seus conhecimentos
- **Conteúdo autocontido:** Iniciar, responder e ver resultado estimado.
- **Nota obrigatória:** Diagnóstico indicativo; não é prova oficial.
- **Autonomia:** ✅ Sem remissão narrativa a outra seção.

### Sala — `#professor`

- **Conteúdo anterior:** Avatar, áudio e tópicos.
- **Propósito:** Estudar com a professora virtual.
- **Título simplificado:** Professora Marina / Estude com Marina
- **Conteúdo autocontido:** Selecionar assunto, ouvir, conversar ou praticar.
- **Nota obrigatória:** Respostas locais preparadas; internet pode ser necessária para modelos de voz.
- **Autonomia:** ✅ Sem remissão narrativa a outra seção.

### Perguntas — `#professor (modo perguntas)`

- **Conteúdo anterior:** Chat e exemplos.
- **Propósito:** Esclarecer uma dúvida.
- **Título simplificado:** Perguntas
- **Conteúdo autocontido:** Campo, resposta, exemplo, atenção e áudio.
- **Nota obrigatória:** Nem toda dúvida terá resposta.
- **Autonomia:** ✅ Sem remissão narrativa a outra seção.

### Prática — `#professor (modo exercícios)`

- **Conteúdo anterior:** Questão, alternativas e explicação.
- **Propósito:** Praticar com feedback.
- **Título simplificado:** Exercícios
- **Conteúdo autocontido:** Questão, opções, correção e próxima questão.
- **Nota obrigatória:** Conteúdo integral.
- **Autonomia:** ✅ Sem remissão narrativa a outra seção.

### Visualizações — `#professor (modo lousa)`

- **Conteúdo anterior:** Demonstrações matemáticas.
- **Propósito:** Entender uma operação visualmente.
- **Título simplificado:** Lousa
- **Conteúdo autocontido:** Exemplo, etapas, valores e controles de avanço.
- **Nota obrigatória:** Nenhuma.
- **Autonomia:** ✅ Sem remissão narrativa a outra seção.

### Microfone — `#professor (modo voz)`

- **Conteúdo anterior:** Gravação/transcrição.
- **Propósito:** Fazer pergunta por voz.
- **Título simplificado:** Pergunta por voz
- **Conteúdo autocontido:** Gravar e enviar quando disponível.
- **Nota obrigatória:** Permissão, suporte do navegador e disponibilidade.
- **Autonomia:** ✅ Sem remissão narrativa a outra seção.

### Estatísticas — `#professor (modo perfil)`

- **Conteúdo anterior:** Questões, acertos e eventual conta.
- **Propósito:** Consultar atividade da Marina.
- **Título simplificado:** Seu estudo com Marina
- **Conteúdo autocontido:** Questões, acertos, estado do acesso.
- **Nota obrigatória:** Conta depende de integração configurada; não promete sincronização.
- **Autonomia:** ✅ Sem remissão narrativa a outra seção.

### Configurações — `#professor (modo ajustes)`

- **Conteúdo anterior:** Áudio e movimento.
- **Propósito:** Controlar preferências.
- **Título simplificado:** Áudio e movimento
- **Conteúdo autocontido:** Leitura automática; voz neural experimental; reduzir movimento; testar voz.
- **Nota obrigatória:** Modelo neural grande e experimental. Gravações em português; inglês depende do navegador.
- **Autonomia:** ✅ Sem remissão narrativa a outra seção.

### Revisões — `#revisao-espacada[/matéria]`

- **Conteúdo anterior:** Tópicos devidos e datas.
- **Propósito:** Programar reforço em intervalos.
- **Título simplificado:** Revisão espaçada / Próximas revisões
- **Conteúdo autocontido:** Quantidade para hoje, tópicos, datas e ação de praticar.
- **Nota obrigatória:** Estimativa baseada na prática.
- **Autonomia:** ✅ Sem remissão narrativa a outra seção.

### Adição — `#laboratorio/soma`

- **Conteúdo anterior:** Demonstração e controles.
- **Propósito:** Visualizar soma por partes.
- **Título simplificado:** Aprenda a somar por partes
- **Conteúdo autocontido:** Valores, etapas e resultado.
- **Nota obrigatória:** Nenhuma.
- **Autonomia:** ✅ Sem remissão narrativa a outra seção.

### Quadrados — `#laboratorio/quadrados`

- **Conteúdo anterior:** Grade e controles.
- **Propósito:** Visualizar números ao quadrado.
- **Título simplificado:** Entenda os números ao quadrado
- **Conteúdo autocontido:** Lado, grade, cálculo e resultado.
- **Nota obrigatória:** Nenhuma.
- **Autonomia:** ✅ Sem remissão narrativa a outra seção.

### Frações — `#laboratorio/fracoes`

- **Conteúdo anterior:** Partes e representação.
- **Propósito:** Visualizar fração.
- **Título simplificado:** Entenda as frações
- **Conteúdo autocontido:** Numerador, denominador e representação.
- **Nota obrigatória:** Nenhuma.
- **Autonomia:** ✅ Sem remissão narrativa a outra seção.

### Porcentagem — `#laboratorio/porcentagem`

- **Conteúdo anterior:** Valor e percentual.
- **Propósito:** Calcular porcentagem visualmente.
- **Título simplificado:** Calcule porcentagens
- **Conteúdo autocontido:** Valor, percentual e resultado.
- **Nota obrigatória:** Nenhuma.
- **Autonomia:** ✅ Sem remissão narrativa a outra seção.

### Equações — `#laboratorio/equacao`

- **Conteúdo anterior:** Equação e etapas.
- **Propósito:** Resolver equação simples.
- **Título simplificado:** Descubra o valor de x
- **Conteúdo autocontido:** Coeficientes, valores, etapas e resultado.
- **Nota obrigatória:** Nenhuma.
- **Autonomia:** ✅ Sem remissão narrativa a outra seção.

### Navegação e busca — `#Global`

- **Conteúdo anterior:** Menu, busca, tema e idioma.
- **Propósito:** Acessar rotas independentes.
- **Título simplificado:** Menu / Pesquisar
- **Conteúdo autocontido:** Ações diretas; menu não impõe filtro anterior; tema e idioma comuns.
- **Nota obrigatória:** Navegação explícita é permitida; não é remissão narrativa.
- **Autonomia:** ✅ Sem remissão narrativa a outra seção.

### Instalação e conexão — `#Global`

- **Conteúdo anterior:** PWA, status offline e atualização.
- **Propósito:** Gerenciar versão instalada.
- **Título simplificado:** Instalar / Atualizar
- **Conteúdo autocontido:** Ações de instalação e atualização; estado da rede.
- **Nota obrigatória:** Conteúdo externo precisa de internet; não limpar dados para atualizar.
- **Autonomia:** ✅ Sem remissão narrativa a outra seção.

### Cofre — `#Global`

- **Conteúdo anterior:** Diálogo de acesso, backup e migração.
- **Propósito:** Proteger e restaurar registros.
- **Título simplificado:** Cofre de segurança
- **Conteúdo autocontido:** Bloquear, desbloquear, exportar ou importar.
- **Nota obrigatória:** Criptografia local; senha não recuperável; sem envio de dados pessoais.
- **Autonomia:** ✅ Sem remissão narrativa a outra seção.

## Tabela de verificação

| Rota | Seção | Menciona outra seção como dependência? | Autocontida? |
|---|---|---|---|
| `#inicio` | Abertura e resumo | Não | ✅ Sim |
| `#inicio` | Aula atual | Não | ✅ Sim |
| `#inicio` | Vitrine de fundamentos e exploração | Não | ✅ Sim |
| `#inicio` | Treinos e ferramentas | Não | ✅ Sim |
| `#continuar` | Aula atual | Não | ✅ Sim |
| `#continuar` | Recentes | Não | ✅ Sim |
| `#continuar` | Favoritas | Não | ✅ Sim |
| `#perfil` | Identificação | Não | ✅ Sim |
| `#perfil` | Espaço de aprendizagem | Não | ✅ Sim |
| `#perfil` | Pontos fortes | Não | ✅ Sim |
| `#perfil` | Progresso por matéria | Não | ✅ Sim |
| `#perfil/dados` | Contatos | Não | ✅ Sim |
| `#perfil/dados` | Comunidade | Não | ✅ Sim |
| `#perfil/recompensas` | Nível | Não | ✅ Sim |
| `#perfil/recompensas` | Conquistas | Não | ✅ Sim |
| `#perfil/recompensas` | Histórico | Não | ✅ Sim |
| `#perfil/privacidade` | Cofre | Não | ✅ Sim |
| `#perfil/privacidade` | Privacidade | Não | ✅ Sim |
| `#perfil/editar` | Formulário | Não | ✅ Sim |
| `#trilhas[/matéria]` | Vitrine de cursos | Não | ✅ Sim |
| `#trilhas[/matéria]` | Filtros e pesquisa | Não | ✅ Sim |
| `#trilhas[/matéria]` | Lista de aulas | Não | ✅ Sim |
| `#aula/id` | Identificação | Não | ✅ Sim |
| `#aula/id` | Leitura | Não | ✅ Sim |
| `#aula/id` | Exercícios | Não | ✅ Sim |
| `#aula/id/modulos` | Lista de módulos | Não | ✅ Sim |
| `#aula/id/anotacoes` | Nota privada | Não | ✅ Sim |
| `#aula/id/reflexoes` | Reflexão | Não | ✅ Sim |
| `#aula/id/materiais` | Materiais externos | Não | ✅ Sim |
| `#aula/id` | Ações e navegação | Não | ✅ Sim |
| `#pratica[/matéria]` | Treino recomendado | Não | ✅ Sim |
| `#pratica[/matéria]` | Personalização | Não | ✅ Sim |
| `#pratica/ativa` | Questão e retorno | Não | ✅ Sim |
| `#pratica/ativa` | Resultado | Não | ✅ Sim |
| `#simulados` | Opções | Não | ✅ Sim |
| `#simulados/ativo` | Avaliação e resultado | Não | ✅ Sim |
| `#desafio` | Tema | Não | ✅ Sim |
| `#desafio` | Resposta | Não | ✅ Sim |
| `#desafio` | Autoavaliação | Não | ✅ Sim |
| `#biblioteca[/matéria]` | Pesquisa | Não | ✅ Sim |
| `#revisao[/matéria]` | Erros | Não | ✅ Sim |
| `#progresso[/matéria]` | Progresso | Não | ✅ Sim |
| `#progresso[/matéria]` | Gráfico e histórico | Não | ✅ Sim |
| `#agenda` | Meta | Não | ✅ Sim |
| `#agenda` | Foco | Não | ✅ Sim |
| `#agenda` | Calendário | Não | ✅ Sim |
| `#radar` | Curadoria | Não | ✅ Sim |
| `#primeiros-passos` | Matérias | Não | ✅ Sim |
| `#primeiros-passos/matéria` | Missões | Não | ✅ Sim |
| `#primeiros-passos/id` | Missão | Não | ✅ Sim |
| `#novidades` | Registro de alterações | Não | ✅ Sim |
| `#meu-plano` | Objetivo e recomendações | Não | ✅ Sim |
| `#diagnostico` | Avaliação | Não | ✅ Sim |
| `#professor` | Sala | Não | ✅ Sim |
| `#professor (modo perguntas)` | Perguntas | Não | ✅ Sim |
| `#professor (modo exercícios)` | Prática | Não | ✅ Sim |
| `#professor (modo lousa)` | Visualizações | Não | ✅ Sim |
| `#professor (modo voz)` | Microfone | Não | ✅ Sim |
| `#professor (modo perfil)` | Estatísticas | Não | ✅ Sim |
| `#professor (modo ajustes)` | Configurações | Não | ✅ Sim |
| `#revisao-espacada[/matéria]` | Revisões | Não | ✅ Sim |
| `#laboratorio/soma` | Adição | Não | ✅ Sim |
| `#laboratorio/quadrados` | Quadrados | Não | ✅ Sim |
| `#laboratorio/fracoes` | Frações | Não | ✅ Sim |
| `#laboratorio/porcentagem` | Porcentagem | Não | ✅ Sim |
| `#laboratorio/equacao` | Equações | Não | ✅ Sim |
| `#Global` | Navegação e busca | Não | ✅ Sim |
| `#Global` | Instalação e conexão | Não | ✅ Sim |
| `#Global` | Cofre | Não | ✅ Sim |

**Verificação de aceite:** 20 rotas mapeadas; 69 blocos documentados; 82 variações de rota verificadas. A navegação funcional e os dados compartilhados foram intencionalmente preservados.
