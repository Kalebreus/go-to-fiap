/* Curriculum autoral de matemática, sem dependências externas.
   Os identificadores antigos permanecem intactos; novos tópicos são anexados. */
const mathGuide = {};
function mathExplain(id,goal,steps,example,trap,hint,extra=""){
  mathGuide[id]={goal,steps,example,trap,hint,extra};
}
function mathLesson(id,title,n,goal,steps,example,trap,hint,questions,extra=""){
  if(lessons.some(l=>l.id===id))throw Error("ID matemático duplicado: "+id);
  const qs=questions.map(q=>({q:q[0],a:q[1],c:q[2],e:q[3],hint:q[4],mentor:{trap,transfer:"Tente refazer o exemplo de cabeça: "+example.join(" → ")}}));
  const enrichment=Number(id.split("-")[1])>=36;
  lessons.push({id,s:"mat",t:title,n,body:steps.join(" "),ex:example.join(" → "),qs,enrichment});
  mathExplain(id,goal,steps,example,trap,hint,extra);
}
mathExplain("mat-18","Somar números mentalmente sem decorar uma conta inteira.",
 ["Observe o primeiro número: 49 está perto de 50.","Divida o segundo número em uma parte que complete a dezena e outra que reste.","Some a parte que falta; depois some o restante. É a mesma soma, apenas organizada."],
 ["49 + 13","13 = 1 + 12","49 + 1 = 50","50 + 12 = 62"],"Usar o 13 inteiro depois de já somar 1.","Quanto falta para a próxima dezena? Separe o segundo número.");
mathExplain("mat-19","Subtrair mentalmente e entender a distância entre números.",
 ["Subtrair pode significar retirar ou descobrir quanto falta.","Se o número retirado estiver perto de uma dezena, arredonde-o temporariamente.","Se tirou a mais, devolva essa diferença."],
 ["64 − 19","19 = 20 − 1","64 − 20 = 44","44 + 1 = 45"],"Retirar 20 e esquecer de devolver 1.","Compare o número a retirar com uma dezena próxima.");
mathExplain("mat-1","Ler uma expressão de cálculo na ordem certa.",
 ["Parênteses agrupam uma parte da conta: resolva-os primeiro.","Potências e raízes vêm antes de multiplicação e divisão.","Multiplicação e divisão têm a mesma prioridade; faça da esquerda para a direita. Depois faça adição e subtração, também da esquerda para a direita."],
 ["8 + 2 × (3 + 1)","8 + 2 × 4","8 + 8","16"],"Somar tudo da esquerda para a direita sem respeitar as operações.","Marque mentalmente os parênteses e as operações de maior prioridade.");
mathExplain("mat-2","Operar frações e converter resultados para decimais.",
 ["Uma fração a/b indica a partes de tamanho 1/b, com b diferente de zero.","Para somar ou subtrair, transforme as frações em partes do mesmo tamanho (denominador comum).","Para multiplicar, multiplique os numeradores e os denominadores. Para dividir, multiplique pelo inverso da segunda fração, que não pode ser zero."],
 ["1/3 + 1/6","1/3 = 2/6","2/6 + 1/6 = 3/6","3/6 = 1/2 = 0,5"],"Somar os denominadores junto com os numeradores.","As partes têm o mesmo tamanho? Se for divisão, qual é o inverso da segunda fração?");
mathExplain("mat-3","Reconhecer potências, raízes e múltiplos ou divisores comuns.",
 ["Uma potência com expoente inteiro positivo é multiplicação repetida: 2³ = 2 × 2 × 2.","A raiz quadrada de 25 é 5 porque 5² = 25. A raiz principal é não negativa.","MMC é o menor número positivo que é múltiplo dos dois; MDC é o maior divisor positivo comum. Liste múltiplos e divisores antes de usar fatoração."],
 ["Múltiplos de 6: 6, 12, 18, 24…","Múltiplos de 8: 8, 16, 24…","Primeiro encontro: MMC = 24"],"Multiplicar expoentes ao multiplicar potências de mesma base.","Expanda a potência ou liste os múltiplos até encontrar o primeiro comum.");
mathExplain("mat-4","Relacionar duas grandezas e descobrir um valor desconhecido.",
 ["Encontre o preço ou a quantidade por unidade quando a relação é direta.","Multiplique o valor unitário pela quantidade pedida.","Se mais trabalhadores fazem o mesmo trabalho em menos tempo, a relação é inversa (mesmo ritmo); mantenha constante trabalhadores × tempo."],
 ["3 cadernos custam R$ 18","18 ÷ 3 = R$ 6 por caderno","7 × 6 = R$ 42"],"Tratar grandezas inversas como se crescessem juntas.","Pergunte: quando uma grandeza dobra, a outra dobra ou cai pela metade?");
mathExplain("mat-5","Interpretar porcentagens em preços, aumentos e descontos.",
 ["Por cento quer dizer por 100: 25% = 25/100 = 0,25.","Calcule a parte percentual multiplicando o total pela taxa decimal.","No desconto, retire a parte; no aumento, acrescente. Variações sucessivas usam o novo valor como base."],
 ["R$ 120 com desconto de 25%","120 × 0,25 = 30","120 − 30 = R$ 90"],"Confundir o valor do desconto com o preço final.","Identifique sempre o valor inicial sobre o qual a porcentagem é calculada.");
mathExplain("mat-6","Resolver uma igualdade como se fosse uma balança.",
 ["A letra x representa o número que procuramos.","Faça a mesma operação nos dois lados da igualdade, mantendo a balança equilibrada.","Retire a constante, divida pelo coeficiente e confira substituindo o resultado."],
 ["2x + 6 = 20","2x = 14 (subtraia 6)","x = 7 (divida por 2)","2 × 7 + 6 = 20"],"Alterar apenas um lado da igualdade.","Qual operação desfaz primeiro o que foi somado a x?");
mathExplain("mat-7","Descobrir dois números que satisfazem duas condições ao mesmo tempo.",
 ["Nomeie as incógnitas x e y.","Some ou subtraia as equações para cancelar uma delas; também pode substituir uma expressão pela outra.","Resolva a incógnita restante, substitua e confira nas duas equações."],
 ["x + y = 10; x − y = 2","Somando: 2x = 12","x = 6","6 + y = 10, logo y = 4"],"Verificar a solução em apenas uma das equações.","Procure termos opostos que desaparecem ao somar as igualdades.");
mathExplain("mat-8","Resolver equações com x ao quadrado.",
 ["Coloque a equação na forma ax² + bx + c = 0, com a diferente de zero.","Quando é possível, fatorar torna o problema mais curto. Se um produto é zero, ao menos um fator é zero.","Se não for fácil fatorar, calcule Δ = b² − 4ac. Com Δ ≥ 0, use x = (−b ± √Δ)/(2a); com Δ < 0 não há raiz real."],
 ["x² − 7x + 12 = 0","(x − 3)(x − 4) = 0","x − 3 = 0 ou x − 4 = 0","x = 3 ou x = 4"],"Esquecer a segunda raiz ou os parênteses do denominador.","Procure dois fatores ou calcule o discriminante com atenção aos sinais.");
mathExplain("mat-9","Resolver desigualdades e interpretar conjuntos de soluções.",
 ["Uma inequação pergunta quais números tornam uma comparação verdadeira.","Some ou subtraia a mesma quantidade dos dois lados.","Multiplicar ou dividir por um número negativo inverte a desigualdade."],
 ["−3x ≥ 12","Divida por −3","x ≤ −4","Teste x = −5: 15 ≥ 12"],"Dividir por um número negativo sem inverter o sinal.","O número pelo qual você divide é positivo ou negativo?");
mathExplain("mat-10","Entender uma função afim como uma regra entre duas grandezas.",
 ["Uma função associa cada entrada x a uma saída f(x).","Na função f(x)=ax+b, b é a saída em x=0 e a mede a variação por unidade.","Para encontrar o zero, resolva f(x)=0. Para desenhar a reta, bastam dois pontos distintos."],
 ["f(x)=2x+3","f(0)=3","f(2)=7","Pontos (0,3) e (2,7)"],"Confundir o coeficiente a com o valor inicial b.","Substitua x pelo valor pedido, ou iguale a expressão a zero.");
mathExplain("mat-11","Ler a parábola e localizar seu máximo ou mínimo.",
 ["Uma função quadrática tem a forma ax²+bx+c e gráfico em parábola.","Se a>0, abre para cima e o vértice é mínimo. Se a<0, abre para baixo e o vértice é máximo.","O x do vértice é −b/(2a); substitua na função para obter y."],
 ["f(x)=x²−6x+5","x do vértice = 6/2 = 3","f(3)=9−18+5=−4","Vértice (3,−4), mínimo"],"Esquecer que o vértice tem coordenadas x e y.","Identifique a e b com seus sinais antes de aplicar a fórmula.");
mathExplain("mat-12","Distinguir área, perímetro e o Teorema de Pitágoras.",
 ["Perímetro é o comprimento do contorno; área é o tamanho da superfície.","Retângulo: base × altura; triângulo: base × altura ÷ 2.","Num triângulo retângulo, a hipotenusa é o lado oposto ao ângulo reto. Seu quadrado é a soma dos quadrados dos dois catetos."],
 ["Catetos 3 e 4","h² = 3²+4²","h² = 25","h = 5"],"Usar unidades lineares para medir área ou somar diretamente os catetos.","Veja se pedem contorno, superfície ou comprimento de um lado.");
mathExplain("mat-13","Medir volumes e converter unidades.",
 ["Volume representa o espaço ocupado, por isso usa unidades cúbicas.","Caixa retangular: comprimento × largura × altura. Cubo: aresta³.","1 dm³ = 1 L; 1 m³ = 1.000 L. Converta as medidas para a mesma unidade antes de multiplicar."],
 ["Caixa de 20 cm × 20 cm × 25 cm","20 × 20 × 25 = 10.000 cm³","10.000 ÷ 1.000 = 10 L"],"Usar conversão de comprimento para unidades cúbicas.","Calcule o volume na unidade dada e só depois converta.");
mathExplain("mat-14","Resumir e interpretar dados sem confundir medidas.",
 ["Média: soma dos valores dividida pela quantidade.","Mediana: ordene os valores; pegue o central ou a média dos dois centrais.","Moda: valor mais frequente. Em gráficos, observe a unidade e o intervalo da escala."],
 ["Dados: 8, 2, 2, 4","Ordene: 2, 2, 4, 8","Média = 16/4 = 4","Mediana = (2+4)/2 = 3; moda = 2"],"Calcular mediana sem ordenar os dados.","Leia se a questão pede média, posição central ou frequência.");
mathExplain("mat-15","Contar possibilidades e calcular chances.",
 ["Em resultados igualmente prováveis, probabilidade = casos favoráveis ÷ casos possíveis.","Escolhas sucessivas independentes podem ser contadas por multiplicação.","Para duplas sem ordem, cada par foi contado duas vezes; divida por 2."],
 ["Quatro pessoas formam duplas","4 escolhas para a primeira, 3 para a segunda","4 × 3 = 12 pares ordenados","12 ÷ 2 = 6 duplas"],"Contar Ana–Bia e Bia–Ana como duplas diferentes.","A ordem importa? Os resultados têm a mesma chance?");
mathExplain("mat-16","Identificar progressões e crescimento financeiro.",
 ["Em uma PA, cada termo muda pela mesma diferença r.","Em uma PG, cada termo é multiplicado pela mesma razão q.","Para juros simples, calcule sobre o capital inicial. Para compostos, use o saldo de cada período: M=C(1+i)^t."],
 ["R$ 100 a 10% por período, dois períodos","100 × 1,10 = 110","110 × 1,10 = 121"],"Somar percentuais sucessivos quando há juros compostos.","Compare diferenças ou razões entre termos consecutivos.");
mathExplain("mat-17","Resolver exponenciais e compreender logaritmos.",
 ["Uma exponencial a^x tem base positiva diferente de 1.","Logaritmo pergunta: a que expoente devo elevar a base para obter determinado número positivo?","Converta logₐb=x em a^x=b. Use potências conhecidas antes de memorizar propriedades."],
 ["log₂ 16 = x","2^x = 16","2 × 2 × 2 × 2 = 16","x = 4"],"Trocar base e argumento ou tentar logaritmo de zero nos reais.","Reescreva a expressão como uma potência.");

mathLesson("mat-20","Números, unidades, dezenas e centenas",1,"Ler números e entender quanto vale cada algarismo.",
 ["Cada posição de um número possui um valor. Unidades são grupos de um, dezenas de dez, centenas de cem.","Em 347, o 3 representa 300, o 4 representa 40 e o 7 representa 7.","Decompor números facilita as quatro operações."],
 ["347","3 centenas + 4 dezenas + 7 unidades","300 + 40 + 7"],"Achar que o algarismo 4 vale sempre 4.","Olhe para a posição do algarismo a partir da direita.",[
 ["No número 583, quanto vale o algarismo 8?",["8","80","800","58"],1,"O 8 está na posição das dezenas. 8 × 10 = 80.","A segunda posição da direita é a das dezenas."],
 ["Qual número é 200 + 30 + 6?",["236","263","206","326"],0,"Junte as centenas, as dezenas e as unidades: 236.","Organize os algarismos 2, 3 e 6 em suas posições."],
 ["Quanto falta de 98 para 100?",["1","2","8","12"],1,"98 + 2 = 100.","Conte de 98 até 100."]]);
mathLesson("mat-21","Multiplicação: grupos iguais",1,"Entender a tabuada pelo significado, não só pela memorização.",
 ["Multiplicar é contar grupos de mesmo tamanho.","4 × 3 pode representar 4 grupos de 3: 3+3+3+3.","Você pode decompor um fator: 7 × 6 = 5 × 6 + 2 × 6."],
 ["6 mesas com 4 pessoas cada","4 + 4 + 4 + 4 + 4 + 4","6 × 4 = 24 pessoas"],"Somar a quantidade de grupos com a quantidade em cada grupo.","Quantos grupos existem? Quantos elementos em cada grupo?",[
 ["3 sacolas têm 5 maçãs cada. Quantas maçãs?",["8","15","5","20"],1,"3 grupos de 5: 5+5+5=15.","Repita o 5 três vezes."],
 ["Quanto é 7 × 8?",["15","48","54","56"],3,"5 × 8 = 40 e 2 × 8 = 16; total 56.","Separe 7 em 5+2."],
 ["4 × 12 = ?",["16","42","48","36"],2,"4 × 10 + 4 × 2 = 40+8=48.","Separe 12 em 10+2."]]);
mathLesson("mat-22","Divisão: repartir e agrupar",1,"Dividir quantidades e interpretar o resto.",
 ["Dividir pode repartir igualmente ou descobrir quantos grupos cabem.","A divisão é inversa da multiplicação: 24 ÷ 6 = 4 porque 6 × 4 = 24.","Se a divisão inteira não for exata, escreva dividendo = divisor × quociente + resto, com resto menor que o divisor."],
 ["23 balas em grupos de 5","5 × 4 = 20","23 − 20 = 3","4 grupos completos, sobram 3"],"Esquecer o resto ou aceitar resto maior que o divisor.","Use a multiplicação para conferir.",[
 ["24 balas para 6 pessoas igualmente: cada uma recebe",["3","4","6","18"],1,"6 × 4 = 24, então 24 ÷ 6 = 4.","Que número multiplicado por 6 dá 24?"],
 ["29 itens em pacotes de 4. Quantos pacotes completos?",["6","7","8","9"],1,"4 × 7 = 28 e sobra 1. São 7 completos.","Procure o maior múltiplo de 4 que não passe de 29."],
 ["Qual é o resto de 37 ÷ 6?",["0","1","5","6"],1,"6 × 6 = 36; 37−36=1.","Compare 37 com o múltiplo de 6 imediatamente abaixo."]]);
mathLesson("mat-23","Reta numérica e números negativos",1,"Interpretar números abaixo de zero e operar com sinais.",
 ["Na reta numérica, números à direita são maiores. Zero separa positivos e negativos.","Somar um positivo desloca para a direita; somar um negativo desloca para a esquerda.","Subtrair um negativo equivale a somar seu oposto: a−(−b)=a+b. No produto, sinais iguais dão positivo e diferentes dão negativo."],
 ["Temperatura de −3 °C","Aumenta 5 °C","−3 + 5 = 2 °C"],"Achar que −8 é maior que −2 por causa do 8.","Imagine uma reta ou uma temperatura subindo e descendo.",[
 ["Qual é maior: −7 ou −2?",["−7","−2","São iguais","Não é possível"],1,"−2 está mais à direita na reta numérica.","Qual número está mais perto de zero?"],
 ["−4 + 9 = ?",["−13","13","5","−5"],2,"De −4, avance 9 unidades: chega a 5.","Avance primeiro 4 até zero; faltam quantas?"],
 ["6 − (−3) = ?",["3","−3","9","−9"],2,"Subtrair −3 é somar 3: 6+3=9.","Troque a subtração de um negativo por soma."]]);
mathLesson("mat-24","Frações: partes de um todo",1,"Interpretar numerador, denominador e equivalência visual.",
 ["Divida um todo em partes iguais. O denominador indica quantas partes existem.","O numerador indica quantas dessas partes foram escolhidas.","Multiplicar ambos pelo mesmo número não nulo preserva a fração. Simplificar é dividir ambos pelo mesmo divisor."],
 ["Uma barra dividida em 8 pedaços iguais","Pegamos 4 pedaços: 4/8","Divida ambos por 4","1/2, metade da barra"],"Comparar frações apenas pelo denominador.","Imagine partes do mesmo tamanho ou transforme-as em frações equivalentes.",[
 ["Uma pizza com 8 fatias iguais; você pega 3. Qual fração?",["8/3","3/8","5/8","3/5"],1,"São 3 partes escolhidas de 8 iguais.","Escolhidas em cima, total de partes embaixo."],
 ["Qual fração equivale a 1/2?",["1/4","2/3","3/6","2/5"],2,"3/6 simplifica por 3 para 1/2.","Multiplique numerador e denominador de 1/2 por 3."],
 ["Simplifique 6/9.",["3/4","2/3","6/3","1/9"],1,"Divida 6 e 9 por 3: 2/3.","Encontre um divisor comum de 6 e 9."]]);
mathLesson("mat-25","Decimais, dinheiro e arredondamento",1,"Ler a vírgula decimal e calcular valores de dinheiro.",
 ["Depois da vírgula vêm décimos, centésimos e milésimos.","Na soma e subtração, alinhe as vírgulas; zeros à direita não alteram o decimal.","Para arredondar, olhe o algarismo seguinte: 5 ou mais aumenta a última casa mantida em 1."],
 ["R$ 12,50 + R$ 3,75","12 + 3 = 15","0,50 + 0,75 = 1,25","Total = R$ 16,25"],"Alinhar os números pelo último algarismo em vez da vírgula.","Escreva ambos com duas casas decimais quando houver dinheiro.",[
 ["0,7 equivale a qual número?",["0,07","0,70","7,0","0,007"],1,"7 décimos = 70 centésimos. 0,7=0,70.","Acrescentar zero à direita da parte decimal não muda o valor."],
 ["R$ 6,80 + R$ 2,45 = ?",["R$ 8,25","R$ 9,25","R$ 9,05","R$ 8,35"],1,"6,80+2,45=9,25.","Some reais e centavos, lembrando que 100 centavos valem R$ 1."],
 ["Arredonde 3,746 para duas casas decimais.",["3,74","3,75","3,70","3,80"],1,"O terceiro decimal é 6, então aumente o segundo: 3,75.","Olhe o terceiro algarismo depois da vírgula."]]);
mathLesson("mat-26","Múltiplos, divisores e números primos",1,"Reconhecer divisibilidade e preparar o cálculo de MMC e MDC.",
 ["Múltiplos de 4 são 0, 4, 8, 12…; divisores de 12 são números que dividem 12 sem resto.","Um número primo é um inteiro maior que 1 com exatamente dois divisores positivos: 1 e ele próprio.","Fatorar é decompor um número em produto de fatores primos, útil para comparar denominadores."],
 ["18 = 2 × 9","9 = 3 × 3","18 = 2 × 3²"],"Considerar 1 um número primo.","Teste se a divisão deixa resto zero.",[
 ["Qual é múltiplo de 6?",["14","18","22","26"],1,"18 = 6 × 3.","Verifique a tabuada de 6."],
 ["Qual é primo?",["1","9","13","21"],2,"13 tem apenas dois divisores positivos: 1 e 13.","Teste 2 e 3; observe também os demais candidatos."],
 ["Qual é a fatoração prima de 24?",["2 × 12","2³ × 3","3² × 2","4 × 6"],1,"24 = 2×2×2×3; todos os fatores são primos.","Divida sucessivamente por 2 enquanto for possível."]]);
mathLesson("mat-27","Porcentagem inversa e orçamento",2,"Recuperar o preço inicial e interpretar percentuais sucessivos.",
 ["Depois de um desconto de p%, o preço final é (1−p/100) vezes o preço inicial.","Para recuperar o valor inicial, divida pelo fator, não some a taxa ao valor descontado.","Em um orçamento, primeiro identifique o total disponível; calcule cada gasto como parte desse total."],
 ["Preço final R$ 240 após 20% de desconto","240 corresponde a 80%","240 ÷ 0,8 = R$ 300"],"Acrescentar 20% a R$ 240 para desfazer o desconto.","Descubra qual fração do preço original restou.",[
 ["R$ 180 após desconto de 10%. Qual era o preço inicial?",["R$ 198","R$ 200","R$ 190","R$ 162"],1,"180 = 0,9 × inicial. 180 ÷ 0,9 = 200.","90% do preço inicial corresponde a 180."],
 ["Você gasta R$ 150 de um total de R$ 600. Qual percentual?",["15%","30%","25%","40%"],2,"150 ÷ 600 = 0,25 = 25%.","Divida a parte pelo total."],
 ["R$ 100 aumenta 10% e depois 10%. Valor final?",["R$ 120","R$ 110","R$ 121","R$ 122"],2,"100 × 1,1 × 1,1 = 121.","O segundo aumento usa o valor já aumentado."]]);
mathLesson("mat-28","Letras, expressões e distributiva",1,"Compreender a linguagem da álgebra antes das equações.",
 ["Uma variável é uma letra que representa um número. Um coeficiente multiplica essa letra.","Termos semelhantes têm a mesma parte literal: 3x + 2x = 5x.","A distributiva diz que a(b+c)=ab+ac. Use parênteses para organizar o cálculo."],
 ["3(x+4)+2x","3x+12+2x","5x+12"],"Distribuir o 3 apenas para o x e esquecer o 4.","Multiplique o fator de fora por cada termo de dentro.",[
 ["Simplifique 4x + 3x.",["7x","12x","7x²","x"],0,"São sete grupos de x.","Some apenas os coeficientes."],
 ["Expanda 2(x+5).",["2x+5","2x+10","x+10","7x"],1,"2×x+2×5=2x+10.","Multiplique tanto x quanto 5 por 2."],
 ["Se x=3, quanto vale 2x+4?",["6","9","10","14"],2,"2×3+4=10.","Substitua x por 3 e respeite a ordem."]]);
mathLesson("mat-29","Funções: domínio, composição e inversa",3,"Encadear regras e descobrir quais entradas são válidas.",
 ["O domínio reúne entradas permitidas. Uma fração não pode ter denominador zero; raiz quadrada real exige radicando não negativo.","A composição f(g(x)) aplica g primeiro e depois f.","A inversa desfaz uma função quando ela é bijetiva entre domínio e contradomínio escolhidos. Para uma reta com inclinação não nula, isole x."],
 ["f(x)=2x+1; g(x)=x+3","g(4)=7","f(g(4))=f(7)=15"],"Aplicar f primeiro ao calcular f(g(x)).","Resolva primeiro a função de dentro.",[
 ["Domínio real de f(x)=1/(x−2): qual valor é excluído?",["0","1","2","−2"],2,"x=2 zera o denominador.","Iguale o denominador a zero."],
 ["f(x)=x², g(x)=x+1. Quanto vale f(g(2))?",["5","6","8","9"],3,"g(2)=3; f(3)=9.","Calcule a saída de g antes de aplicar f."],
 ["Qual é a inversa de f(x)=2x+6 nos reais?",["(x−6)/2","2x−6","(x+6)/2","x/2+6"],0,"y=2x+6; x=(y−6)/2. Renomeie a entrada.","Desfaça primeiro a soma de 6 e depois a multiplicação."]]);
mathLesson("mat-30","Medidas, unidades e ângulos",1,"Converter comprimentos e reconhecer ângulos comuns.",
 ["Converta grandezas da mesma espécie: 1 m = 100 cm, 1 km = 1.000 m.","Ângulo reto mede 90°, raso mede 180° e volta completa mede 360°.","A soma dos ângulos internos de um triângulo plano é 180°."],
 ["Triângulo com ângulos 50° e 60°","50+60=110","180−110=70°"],"Converter metros para centímetros dividindo por 100.","Anote a unidade final ou o total de graus.",[
 ["2,5 m equivalem a",["25 cm","250 cm","2.500 cm","0,25 cm"],1,"2,5 × 100 = 250 cm.","Cada metro tem cem centímetros."],
 ["Um quarto de volta mede",["45°","90°","180°","360°"],1,"360 ÷ 4 = 90°.","Divida a volta inteira por quatro."],
 ["Triângulo com 35° e 85°. Terceiro ângulo?",["60°","70°","120°","95°"],0,"180−35−85=60°.","A soma total é 180°."]]);
mathLesson("mat-31","Trigonometria no triângulo retângulo",3,"Relacionar ângulos e lados com seno, cosseno e tangente.",
 ["Escolha um ângulo agudo de referência. O cateto oposto fica à sua frente; o adjacente toca o ângulo. A hipotenusa fica oposta ao ângulo reto.","sen θ = oposto/hipotenusa; cos θ = adjacente/hipotenusa; tg θ = oposto/adjacente.","Use a razão que envolve os dados e a incógnita. Em 30°, sen 30°=1/2."],
 ["Escada de 10 m faz 30° com o chão","sen 30° = altura/10","1/2 = altura/10","altura = 5 m"],"Trocar cateto oposto pelo adjacente.","Desenhe o triângulo e marque o ângulo de referência.",[
 ["Oposto=3, hipotenusa=5. sen θ=?",["3/4","4/5","3/5","5/3"],2,"Seno é oposto dividido pela hipotenusa.","Qual lado aparece no denominador do seno?"],
 ["Adjacente=4 e hipotenusa=5. cos θ=?",["4/5","3/5","5/4","3/4"],0,"Cosseno = adjacente/hipotenusa = 4/5.","Use o lado que toca o ângulo."],
 ["Oposto=6, adjacente=8. tg θ=?",["4/3","3/4","6/10","8/10"],1,"Tangente = 6/8 = 3/4.","Não use a hipotenusa na tangente."]]);
mathLesson("mat-32","Geometria analítica: pontos e distância",2,"Interpretar o plano cartesiano e a distância entre coordenadas.",
 ["Um ponto (x,y) indica deslocamento horizontal x e vertical y.","A distância entre A(x₁,y₁) e B(x₂,y₂) usa Pitágoras: d=√((x₂−x₁)²+(y₂−y₁)²).","O ponto médio tem cada coordenada igual à média das coordenadas correspondentes."],
 ["A=(1,2), B=(4,6)","Diferenças: 3 e 4","d=√(9+16)=5"],"Trocar x com y ou somar diferenças diretamente.","Calcule as duas diferenças antes de elevar ao quadrado.",[
 ["Distância entre (0,0) e (6,8)?",["10","14","100","2"],0,"√(36+64)=10.","Use os deslocamentos como catetos."],
 ["Ponto médio entre (2,4) e (6,8)?",["(8,12)","(3,4)","(4,6)","(2,2)"],2,"((2+6)/2,(4+8)/2)=(4,6).","Calcule a média de x e a média de y separadamente."],
 ["De (2,1) para (7,1) a distância é",["3","5","6","9"],1,"As ordenadas são iguais; deslocamento horizontal = |7−2|=5.","Não houve deslocamento vertical."]]);
mathLesson("mat-33","Média ponderada e dispersão",3,"Analisar dados com pesos e entender quanto eles variam.",
 ["Quando valores têm pesos diferentes, calcule a soma dos produtos valor×peso e divida pela soma dos pesos.","Amplitude é máximo menos mínimo. Ela indica o alcance dos dados, sem descrever toda a distribuição.","A variância populacional é a média dos quadrados das distâncias até a média; o desvio padrão é sua raiz."],
 ["Notas 6 (peso 1) e 9 (peso 2)","6×1+9×2=24","Pesos somam 3","Média ponderada = 8"],"Dividir pelo número de notas em vez da soma dos pesos.","Anote pares valor/peso e calcule os produtos.",[
 ["Notas 4 (peso 1) e 8 (peso 3). Média ponderada?",["6","7","8","7,5"],1,"(4×1+8×3)/(1+3)=28/4=7.","A nota 8 conta três vezes."],
 ["Amplitude de 2,5,6,10?",["5","8","10","23"],1,"10−2=8.","Encontre o maior e o menor valor."],
 ["Para 2 e 4, qual é a variância populacional?",["0","1","2","4"],1,"Média=3. Desvios ao quadrado: 1 e 1; média=1.","Primeiro calcule a média e os desvios."]]);
mathLesson("mat-34","Probabilidade condicional e Bayes básico",3,"Atualizar uma chance quando recebemos uma informação.",
 ["P(A|B) é a chance de A sabendo que B ocorreu: restringimos o universo a B.","P(A|B)=P(A∩B)/P(B), quando P(B)>0.","Bayes inverte uma condição: P(A|B)=P(B|A)P(A)/P(B). P(B|A) e P(A|B) geralmente são diferentes."],
 ["10 pessoas: 6 estudam, 4 não; 3 das 6 estudam lógica","Sabemos que a pessoa estuda","Universo: 6 pessoas","P(lógica|estuda)=3/6=1/2"],"Continuar usando o total original quando a condição reduz o universo.","Restrinja o denominador ao grupo informado.",[
 ["Em 20 pessoas, 8 falam inglês e, dessas, 3 falam francês. Entre quem fala inglês, chance de falar francês?",["3/20","8/20","3/8","8/3"],2,"A condição é falar inglês, portanto o universo é 8; 3/8.","O grupo informado é o das 8 pessoas."],
 ["P(A∩B)=0,2 e P(B)=0,5. P(A|B)?",["0,1","0,3","0,4","0,7"],2,"0,2 ÷ 0,5 = 0,4.","Use interseção dividida pela chance da condição."],
 ["P(A)=0,4, P(B|A)=0,5 e P(B)=0,5. P(A|B)?",["0,2","0,4","0,5","0,8"],1,"Bayes: 0,5×0,4/0,5=0,4.","Multiplique a condicional pela chance de A e divida por P(B)."]]);
mathLesson("mat-35","Números complexos",3,"Entender o que muda quando ampliamos os números reais.",
 ["Definimos i por i²=−1, para representar raízes de números negativos.","Um complexo tem forma a+bi; a é parte real e b é parte imaginária.","Some partes reais e imaginárias separadamente. Para multiplicar, aplique a distributiva e substitua i² por −1."],
 ["(2+i)(3−i)","6−2i+3i−i²","6+i+1","7+i"],"Tratar i² como 1.","Distribua e substitua cada i² por −1.",[
 ["Quanto vale i²?",["1","−1","0","i"],1,"Por definição, i²=−1.","Use a definição da unidade imaginária."],
 ["(3+2i)+(1−5i)=?",["4+7i","2−3i","4−3i","3i"],2,"3+1=4 e 2i−5i=−3i.","Some partes reais separadas das imaginárias."],
 ["(1+i)²=?",["2","0","2i","1+i"],2,"1+2i+i²=1+2i−1=2i.","Expanda o quadrado de um binômio."]]);
mathLesson("mat-36","Demonstrações: como provar uma afirmação",3,"Sair de exemplos isolados e justificar uma regra para todos os casos.",
 ["Uma hipótese é o que assumimos; a conclusão é o que demonstramos.","Na prova direta, partimos das hipóteses e usamos definições e operações válidas.","Um contraexemplo basta para refutar uma afirmação universal. Na indução, provamos um caso inicial e o passo n→n+1."],
 ["Prove: soma de dois inteiros pares é par","Escreva a=2m e b=2n, com m,n inteiros","a+b=2(m+n)","m+n é inteiro, logo a+b é par"],"Achar que três exemplos positivos constituem uma prova universal.","Transforme palavras como 'par' em suas definições matemáticas.",[
 ["Qual refuta 'todo número primo é ímpar'?",["3","5","2","11"],2,"2 é primo e par, portanto é um contraexemplo.","Existe um primo que não é ímpar?"],
 ["Qual expressão representa qualquer inteiro ímpar?",["2k","2k+1","k²","4k"],1,"Para inteiro k, 2k+1 deixa resto 1 ao dividir por 2.","Use a definição de par e adicione 1."],
 ["Em uma prova por indução para n≥1, além do caso n=1 é necessário",["Testar n=2 e parar","Assumir a conclusão sem justificar","Provar que P(n) implica P(n+1)","Verificar somente números pares"],2,"A base e o passo indutivo garantem a propriedade para todos os inteiros n≥1.","Pense numa sequência de dominós."]],"A demonstração rigorosa é a base de cursos superiores de matemática.");
mathLesson("mat-37","Matrizes e sistemas lineares",3,"Representar dados e transformar sistemas em operações organizadas.",
 ["Uma matriz é uma tabela retangular com linhas e colunas. A dimensão indica linhas × colunas.","Some matrizes de mesma dimensão elemento a elemento. No produto AB, multiplique cada linha de A por cada coluna de B e some os produtos.","Para matriz 2×2 [a b; c d], det=ad−bc. Determinante não nulo garante inversa."],
 ["A=[2 1; 3 4]","det(A)=2×4−1×3","det(A)=8−3=5","Como não é zero, A é invertível"],"Multiplicar matrizes elemento a elemento como se fosse a soma.","Marque linha e coluna; confira as dimensões.",[
 ["Uma matriz com 3 linhas e 2 colunas tem dimensão",["2×3","3×2","6×1","3×3"],1,"Dimensão = número de linhas × número de colunas.","Conte linhas antes das colunas."],
 ["det de [3 1; 2 4]?",["14","10","13","−10"],1,"3×4−1×2=12−2=10.","Multiplique as diagonais e subtraia na ordem correta."],
 ["Produto da linha [2 3] pela coluna [4; 1]?",["8","10","11","15"],2,"2×4+3×1=8+3=11.","Multiplique os pares correspondentes e some."]]);
mathLesson("mat-38","Vetores, produto escalar e direção",3,"Representar deslocamentos e medir alinhamento de direções.",
 ["Um vetor possui componentes; no plano, v=(a,b) representa deslocamento horizontal e vertical.","A norma (comprimento) é ||v||=√(a²+b²). Some vetores componente a componente.","O produto escalar u·v=a₁b₁+a₂b₂. Para vetores não nulos, produto zero indica perpendicularidade."],
 ["u=(3,4), v=(1,2)","u+v=(4,6)","||u||=√(9+16)=5","u·v=3×1+4×2=11"],"Confundir o produto escalar (número) com soma de vetores (vetor).","Multiplique componentes correspondentes e some.",[
 ["Norma de v=(5,12)?",["7","13","17","169"],1,"√(25+144)=13.","Use Pitágoras."],
 ["(2,−1)+(3,4)=?",["(5,3)","(6,−4)","(−1,−5)","(5,5)"],0,"Some x e y separadamente.","2+3 e −1+4."],
 ["(2,1)·(1,−2)=?",["4","−4","0","2"],2,"2×1+1×(−2)=0. Os vetores são perpendiculares.","Multiplique e some."]]);
mathLesson("mat-39","Limites: aproximar sem substituir sempre",3,"Compreender o comportamento de uma função perto de um ponto.",
 ["Um limite descreve o valor para o qual f(x) se aproxima quando x se aproxima de a.","Para funções contínuas em a, podemos substituir x=a diretamente.","Se aparece 0/0, isso não é um resultado. Simplifique a expressão para x≠a e observe a aproximação pelos dois lados."],
 ["lim x→2 de (x²−4)/(x−2)","x²−4=(x−2)(x+2)","Para x≠2, a fração é x+2","Ao aproximar x de 2, limite=4"],"Confundir o valor da função no ponto com seu limite.","Fatore e cancele apenas fatores comuns quando x é diferente do ponto.",[
 ["lim x→3 de 2x+1?",["3","6","7","∞"],2,"A reta é contínua, substitua 3: 2×3+1=7.","Experimente substituir x=3."],
 ["lim x→1 de (x²−1)/(x−1)?",["0","1","2","Indefinido por ser 0/0"],2,"Para x≠1, simplifica para x+1; o limite é 2.","Use diferença de quadrados."],
 ["Se o limite pela esquerda é 2 e pela direita é 5, o limite bilateral",["É 2","É 5","É 3,5","Não existe"],3,"Um limite bilateral finito exige limites laterais iguais.","Compare os dois valores de aproximação."]],"Definição formal: para todo ε>0, existe δ>0 tal que 0<|x−a|<δ implica |f(x)−L|<ε. A ideia é tornar o erro da saída tão pequeno quanto quisermos.");
mathLesson("mat-40","Continuidade e descontinuidades",3,"Distinguir funções sem saltos de funções com falhas em um ponto.",
 ["Uma função é contínua em a quando f(a) existe, o limite em a existe e os dois são iguais.","Um buraco pode ocorrer quando o limite existe, mas o valor da função está ausente ou é diferente.","Um salto ocorre quando os limites laterais finitos são diferentes."],
 ["f(x)=(x²−1)/(x−1), se x≠1; f(1)=2","Para x≠1, f(x)=x+1","lim x→1 f(x)=2","Como f(1)=2, a função é contínua em 1"],"Achar que existir limite basta para continuidade.","Compare três coisas: domínio, limite e valor no ponto.",[
 ["f(x)=x² é contínua em x=2?",["Sim","Não","Só pela esquerda","Não há limite"],0,"Polinômios são contínuos em todos os reais; limite e valor são 4.","Substitua o valor e compare com o limite."],
 ["Limite=4, mas f(a)=7. A função é contínua em a?",["Sim","Não","Sempre diferenciável","Só se a=0"],1,"O limite precisa coincidir com f(a); 4≠7.","A definição exige igualdade."],
 ["Se os limites laterais finitos são diferentes, ocorre",["Continuidade","Um salto","Sempre uma raiz","Sempre um máximo"],1,"A aproximação tem dois valores distintos: não há limite bilateral.","Imagine uma função com degrau."]]);
mathLesson("mat-41","Derivadas: taxa de mudança instantânea",3,"Interpretar a inclinação instantânea e calcular derivadas de potências.",
 ["Uma taxa média mede variação da saída dividida pela variação da entrada.","A derivada f′(x) é o limite de [f(x+h)−f(x)]/h quando h→0, se esse limite existir.","A regra da potência diz: derivada de xⁿ é n xⁿ⁻¹ para n inteiro positivo. Derivada de constante é zero; some as derivadas termo a termo."],
 ["f(x)=x²+3x","Derivada de x²=2x; de 3x=3","f′(x)=2x+3","Em x=2, f′(2)=7"],"Esquecer de reduzir o expoente ou derivar constante como ela mesma.","Multiplique pelo expoente e diminua-o em 1.",[
 ["Derivada de x³?",["3x²","x²","3x³","x⁴/4"],0,"Pela regra da potência, 3x².","Passe o expoente para frente e reduza-o."],
 ["Se f(x)=5x+2, f′(x)=?",["5x","7","5","2"],2,"Derivada de 5x é 5; de 2 é zero.","Uma reta tem inclinação constante."],
 ["f(x)=x². Qual taxa instantânea em x=4?",["4","8","16","2"],1,"f′(x)=2x; f′(4)=8.","Derive primeiro, substitua depois."]]);
mathLesson("mat-42","Otimização: máximos e mínimos",3,"Usar derivadas para escolher o melhor valor possível.",
 ["Defina uma função que represente o objetivo, respeitando o domínio do problema.","Procure pontos onde f′(x)=0 ou não existe. Em intervalos fechados, inclua as extremidades.","Compare valores da função ou use a mudança de sinal de f′ para distinguir máximos e mínimos."],
 ["Receita líquida modelada por R(x)=−x²+8x","R′(x)=−2x+8","R′(x)=0 dá x=4","R(4)=16; a parábola abre para baixo, máximo"],"Achar que todo ponto com derivada zero é automaticamente máximo.","Encontre candidatos e compare sua natureza ou valores.",[
 ["f(x)=x²−6x. Onde f′(x)=0?",["0","2","3","6"],2,"f′(x)=2x−6; 2x=6 → x=3.","Iguale a derivada a zero."],
 ["O vértice de f(x)=−x²+10x representa",["Mínimo","Máximo","Raiz obrigatória","Ponto sem limite"],1,"A parábola abre para baixo, logo o vértice é máximo.","Observe o sinal do coeficiente de x²."],
 ["Para máximo absoluto em [0,4], quais pontos comparar?",["Só x=0","Só os zeros da função","Pontos críticos interiores e extremidades","Apenas onde f′=1"],2,"Pontos extremos do intervalo também podem maximizar a função.","Não esqueça os dois limites do intervalo."]]);
mathLesson("mat-43","Integrais: acumulação e área",3,"Compreender a integral como soma contínua e operação inversa da derivada.",
 ["Uma integral definida soma contribuições de pequenos intervalos; quando a função é não negativa, representa área sob o gráfico.","Uma antiderivada F tem F′=f. Para xⁿ com n inteiro não negativo, uma antiderivada é x^(n+1)/(n+1).","A integral indefinida inclui +C. Para funções contínuas, integral definida de a a b = F(b)−F(a)."],
 ["Área sob f(x)=2x de 0 a 3","Antiderivada F(x)=x²","F(3)−F(0)=9−0","Área = 9 unidades quadradas"],"Esquecer de subtrair o valor no limite inferior.","Aumente o expoente em 1, divida pelo novo expoente.",[
 ["Uma antiderivada de 3x² é",["6x","x³+C","3x³+C","x²+C"],1,"A derivada de x³+C é 3x².","Qual função deriva para 3x²?"],
 ["Integral definida de 2 em [0,5]?",["2","5","7","10"],3,"Área de retângulo: 5×2=10.","Use área ou F(x)=2x."],
 ["Integral definida de x de 0 a 4?",["4","8","16","2"],1,"F(x)=x²/2. F(4)−F(0)=8.","Calcule a antiderivada e avalie nos limites."]]);
mathLesson("mat-44","Sequências e séries infinitas",3,"Distinguir uma lista de termos da soma de infinitos termos.",
 ["Uma sequência é uma lista ordenada aₙ. Uma série é a soma de seus termos; estudamos o limite das somas parciais.","Na série geométrica a+aq+aq²+..., se |q|<1, a soma converge para a/(1−q).","Se os termos não tendem a zero, a série não converge. Termos tenderem a zero por si só não garante convergência."],
 ["1+1/2+1/4+1/8+...","a=1, q=1/2","|q|<1","Soma = 1/(1−1/2)=2"],"Achar que toda série de termos cada vez menores converge.","Identifique a razão entre termos e verifique o seu módulo.",[
 ["Soma 3+1,5+0,75+...?",["3","4,5","6","∞"],2,"A razão é 1/2; 3/(1−1/2)=6.","Use soma da série geométrica."],
 ["A série 1+2+4+8+... converge?",["Sim, para 15","Sim, para 2","Não","Só se somar muitos termos"],2,"Os termos crescem e nem tendem a zero.","A razão é 2, maior que 1."],
 ["Se os termos de uma série tendem a zero, isso",["Garante convergência","É necessário, mas não suficiente para convergir","Garante divergência","Implica soma zero"],1,"A série harmônica, por exemplo, diverge apesar de 1/n→0.","Distinga condição necessária de suficiente."]]);
mathLesson("mat-45","Equações diferenciais: modelos de mudança",3,"Ler uma equação que relaciona uma função à sua derivada.",
 ["Uma equação diferencial descreve como uma quantidade varia. y′=ky representa taxa proporcional ao próprio valor.","Para y′=ky com k constante, soluções têm forma y=C e^(kx); uma condição inicial determina C.","Se k>0 o modelo cresce; se k<0 decai. Modelos são aproximações e dependem das hipóteses."],
 ["y′=2y, y(0)=3","Forma y=C e^(2x)","y(0)=C=3","Solução y=3e^(2x)"],"Confundir a função desconhecida y com a variável independente x.","Confira derivando a solução sugerida.",[
 ["Qual solução satisfaz y′=y e y(0)=2?",["2x","2e^x","e^(2x)","2+x"],1,"A derivada de 2e^x é ela mesma; y(0)=2.","Procure a exponencial com condição inicial 2."],
 ["Em y′=−3y, para y positivo, a taxa indica",["Crescimento","Decaimento","Taxa zero","Oscilação obrigatória"],1,"Como −3y<0, y diminui.","Qual é o sinal da derivada?"],
 ["Se y′=4 e y(0)=1, qual y(x)?",["4x+1","x+4","4e^x","4x"],0,"Integre 4: y=4x+C; C=1.","Procure a função cuja derivada constante seja 4."]],"Esta é uma introdução universitária; cursos avançados estudam existência, unicidade, sistemas e métodos numéricos.");

mathLesson("mat-46","Polinômios de Taylor e aproximações",3,"Aproximar funções complicadas perto de um ponto por polinômios.",
 ["Uma aproximação linear em a usa f(a)+f′(a)(x−a). Ela coincide com o valor e a inclinação nesse ponto.","Uma aproximação de segunda ordem acrescenta f″(a)(x−a)²/2, usando também a curvatura.","A precisão depende da distância ao centro e do erro de truncamento. Mais termos não garantem precisão longe do centro."],
 ["f(x)=e^x perto de 0","f(0)=1, f′(0)=1, f″(0)=1","T₂(x)=1+x+x²/2","T₂(0,2)=1+0,2+0,02=1,22"],"Esquecer o 2 no denominador do termo quadrático.","Avalie as derivadas no ponto central, não em x.",[
 ["Aproximação linear de f(x)=x² em a=1?",["1+2(x−1)","x²+1","2x+1","1+(x−1)²"],0,"f(1)=1, f′(1)=2. Logo T₁=1+2(x−1).","Use o valor e a derivada no centro."],
 ["T₂(x)=1+x+x²/2; T₂(0,4)=?",["1,4","1,48","1,8","1,56"],1,"1+0,4+0,16/2=1,48.","Eleve 0,4 ao quadrado e divida por 2."],
 ["Em geral, a aproximação local é mais confiável",["Muito longe do centro","Perto do centro","Somente para x negativo","Sempre em todos os reais"],1,"O polinômio foi construído para aproximar o comportamento perto do centro.","Pense numa reta tangente tocando o gráfico localmente."]],"Em análise, o teorema de Taylor fornece condições e estimativas rigorosas do termo de erro.");
mathLesson("mat-47","Funções de várias variáveis e gradiente",3,"Estender a ideia de taxa de mudança para mais de uma entrada.",
 ["Uma função f(x,y) depende de duas coordenadas. Sua saída pode representar altura, temperatura ou custo.","A derivada parcial em x trata y como constante; a derivada parcial em y trata x como constante.","O gradiente é o vetor das derivadas parciais. Onde a função é diferenciável e o gradiente não é zero, sua direção aponta para o crescimento local mais rápido."],
 ["f(x,y)=x²+3y²","∂f/∂x=2x; ∂f/∂y=6y","∇f(x,y)=(2x,6y)","∇f(1,2)=(2,12)"],"Derivar y como se dependesse de x ao fazer derivada parcial.","Fixe uma das variáveis e derive em relação à outra.",[
 ["∂f/∂x de f(x,y)=x²+5y?",["2x","5","2x+5","x²"],0,"y é constante em relação a x; ∂f/∂x=2x.","Mantenha y fixo."],
 ["∂f/∂y de f(x,y)=3xy?",["3y","3x","3xy","0"],1,"3x é constante e multiplica y, então a derivada é 3x.","Trate 3x como coeficiente."],
 ["∇f(2,3) para f=x²+y²?",["(2,3)","(4,6)","(6,4)","10"],1,"∇f=(2x,2y). Em (2,3), (4,6).","Calcule as duas derivadas parciais antes de substituir."]]);
mathLesson("mat-48","Autovalores e autovetores",3,"Reconhecer direções que mantêm sua orientação em uma transformação linear.",
 ["Uma matriz A transforma um vetor v em Av.","Um autovetor é um vetor não nulo v que satisfaz Av=λv. A transformação pode aumentar, reduzir, inverter ou zerar esse vetor; λ é o autovalor.","Para matriz diagonal, os vetores dos eixos são autovetores e os valores da diagonal são seus autovalores."],
 ["A=[2 0; 0 3]; v=(1,0)","Av=(2,0)","Av=2v","Logo v é autovetor com autovalor 2"],"Aceitar o vetor zero como autovetor.","Multiplique A por v e compare com um múltiplo de v.",[
 ["Para A=[4 0; 0 2], qual autovalor corresponde a v=(0,1)?",["0","1","2","4"],2,"Av=(0,2)=2v.","Calcule o produto da matriz pelo vetor."],
 ["Se Av=−3v e v≠0, λ=?",["3","−3","0","v"],1,"Pela definição Av=λv, λ=−3.","Compare os fatores multiplicativos."],
 ["Por que v=(0,0) não é autovetor?",["Porque A nunca pode multiplicar zero","Porque o vetor deve ser não nulo","Porque zero é sempre primo","Porque não há matrizes quadradas"],1,"O zero serviria para qualquer λ, tornando a condição trivial.","Releia a definição."]],"Autovalores aparecem em estabilidade de sistemas, processamento de sinais e análise de dados.");
mathLesson("mat-49","Métodos numéricos: busca de raízes",3,"Encontrar aproximadamente zeros de funções, com controle de intervalo.",
 ["Se f é contínua e f(a), f(b) têm sinais opostos, existe pelo menos um zero entre a e b.","No método da bisseção, calcule o ponto médio m=(a+b)/2. Se f(m)=0, achou a raiz; se não, mantenha a metade em que os sinais são opostos.","Repita até o intervalo ser suficientemente estreito. A largura cai pela metade a cada iteração."],
 ["f(x)=x²−2 em [1,2]","f(1)=−1, f(2)=2","m=1,5; f(1,5)=0,25","Novo intervalo [1; 1,5]"],"Descartar a metade que contém a mudança de sinal.","Calcule o ponto médio e os sinais, não apenas o valor absoluto.",[
 ["Ponto médio de [2,6]?",["3","4","5","8"],1,"(2+6)/2=4.","Some as extremidades e divida por 2."],
 ["f(a)<0, f(m)>0 e f(b)>0. Qual metade manter?",["[m,b]","[a,m]","Nenhuma","As duas obrigatoriamente"],1,"Os sinais opostos estão em a e m, portanto mantenha [a,m].","A mudança de sinal é a garantia de um zero."],
 ["Intervalo de largura 8 após três bisseções tem largura",["4","2","1","0,5"],2,"8/2³=1.","Divida a largura por 2 três vezes."]]);
mathLesson("mat-50","Grafos: redes, caminhos e conexões",3,"Representar relações com vértices e arestas.",
 ["Um grafo possui vértices (objetos) e arestas (ligações). Num grafo não direcionado simples, uma aresta conecta dois vértices distintos.","Grau é o número de arestas incidentes ao vértice. A soma dos graus é duas vezes o número de arestas.","Um caminho é uma sequência de vértices conectados. Com pesos nas arestas, o menor caminho minimiza a soma dos pesos, não necessariamente a quantidade de arestas."],
 ["Rede A—B com custo 2, B—C com custo 3, A—C com custo 9","Caminho direto A→C custa 9","Caminho A→B→C custa 2+3=5","O caminho via B é mais barato"],"Confundir menor número de arestas com menor custo total.","Liste caminhos e some os custos.",[
 ["Um grafo não direcionado simples com 5 arestas tem soma dos graus",["5","10","15","25"],1,"Cada aresta contribui com 1 em cada uma de suas extremidades: 2×5=10.","Conte as duas extremidades de cada aresta."],
 ["A→B custa 4, B→C custa 2 e A→C custa 8. Menor custo A a C?",["2","4","6","8"],2,"Via B: 4+2=6; direto: 8. O menor é 6.","Compare o custo total das duas opções."],
 ["Vértice isolado possui grau",["0","1","2","Indeterminado"],0,"Não tem arestas incidentes, então grau zero.","Conte quantas ligações chegam ao vértice."]]);
mathLesson("mat-51","Prova por contradição e rigor matemático",3,"Compreender por que uma demonstração precisa funcionar em todos os casos possíveis.",
 ["Para provar P por contradição, assuma que P é falsa e derive uma impossibilidade lógica.","Uma fração em termos mínimos tem numerador e denominador sem divisor comum maior que 1.","Para √2, supor √2=a/b em termos mínimos implica a²=2b². Então a é par; substituindo a=2k, b também é par. Isso contradiz a fração em termos mínimos."],
 ["Suponha √2=a/b em termos mínimos, b≠0","a²=2b², então a é par","a=2k → 4k²=2b² → b²=2k²; b também é par","a e b teriam divisor comum 2: contradição"],"Concluir a contradição sem indicar qual hipótese foi violada.","Identifique a suposição inicial e a definição que ela contradiz.",[
 ["Para provar P por contradição, começamos assumindo",["P","A negação de P","Que P e sua negação são verdadeiras","Um exemplo qualquer"],1,"Assumimos a negação e derivamos uma impossibilidade.","Qual hipótese deve provocar a contradição?"],
 ["Se a² é par para a inteiro, então a é",["Ímpar","Par","Sempre zero","Não inteiro"],1,"O quadrado de um ímpar é ímpar; logo se a² é par, a é par.","Pense nos dois tipos de inteiros: pares e ímpares."],
 ["Por que a e b pares contradizem a fração em termos mínimos?",["Porque frações não podem ser positivas","Porque 2 divide ambos","Porque os números são iguais","Porque a é zero"],1,"A fração poderia ser simplificada por 2, contrário à hipótese.","O que significa não ter divisor comum maior que 1?"]],"O rigor matemático em nível universitário exige hipóteses explícitas, linguagem precisa e justificativas verificáveis. Este é um ponto de partida para estudos posteriores de análise e álgebra.");

/* Sequência pedagógica explícita; separação entre base de vestibular e aprofundamento. */
const mathUnits=[
 {name:"Fundamentos dos números",subtitle:"Conte, calcule mentalmente e ganhe segurança nas quatro operações.",color:"mint",icon:"＋",ids:["mat-20","mat-18","mat-19","mat-21","mat-22","mat-23","mat-1"]},
 {name:"Frações, decimais e propriedades",subtitle:"Entenda partes de um todo e como os números se relacionam.",color:"mint",icon:"½",ids:["mat-24","mat-25","mat-26","mat-2","mat-3"]},
 {name:"Matemática do cotidiano",subtitle:"Resolva preços, proporções, descontos e medidas.",color:"amber",icon:"%",ids:["mat-4","mat-5","mat-27","mat-30"]},
 {name:"Álgebra e resolução de problemas",subtitle:"Use letras, equações e desigualdades com confiança.",color:"violet",icon:"x",ids:["mat-28","mat-6","mat-7","mat-9","mat-8"]},
 {name:"Funções, geometria e gráficos",subtitle:"Conecte equações ao mundo visual.",color:"blue",icon:"△",ids:["mat-10","mat-11","mat-29","mat-12","mat-13","mat-32","mat-31"]},
 {name:"Dados, probabilidades e crescimento",subtitle:"Interprete informação, sequências e modelos.",color:"amber",icon:"▥",ids:["mat-14","mat-33","mat-15","mat-34","mat-16","mat-17","mat-35"]},
 {name:"Introdução à matemática universitária",subtitle:"Aprenda a demonstrar, organizar sistemas e trabalhar com vetores.",color:"violet",icon:"∴",university:true,ids:["mat-36","mat-37","mat-38"]},
 {name:"Cálculo e análise introdutória",subtitle:"Explore limites, continuidade, derivadas, integrais e séries.",color:"blue",icon:"∫",university:true,ids:["mat-39","mat-40","mat-41","mat-42","mat-43","mat-44","mat-45"]},
 {name:"Matemática avançada aplicada",subtitle:"Aprofunde aproximações, funções de múltiplas variáveis, redes e rigor.",color:"violet",icon:"∇",university:true,ids:["mat-46","mat-47","mat-48","mat-49","mat-50","mat-51"]}
];
const mathJourneyIds=mathUnits.flatMap(g=>g.ids);
