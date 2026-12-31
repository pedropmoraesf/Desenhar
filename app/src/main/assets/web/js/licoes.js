// Lições de desenho: trilhas (fundamentos, rostos, corpo humano, animais, plantas, objetos),
// cada uma com passos. Em cada passo: texto (dica), "a" = traços a desenhar, "g" = linhas-guia
// (mostradas tracejadas, não precisam ser desenhadas). Espaço 1000 × 1000.
import { L, P, E, C, S, Sf, B, cap, mov, esp, rot, esc } from './forma.js';

export const TRILHAS = [
  { id: 'fund', nome: 'Fundamentos', emoji: '✏️', cor: '#4361ee', desc: 'Linhas, curvas, círculos e volumes: a base de todo desenho' },
  { id: 'rosto', nome: 'Rostos', emoji: '🙂', cor: '#ff4d8d', desc: 'Proporções, olhos, nariz, boca, perfil e expressões' },
  { id: 'corpo', nome: 'Corpo humano', emoji: '🧍', cor: '#ff9f1c', desc: 'Proporções, manequim, poses e mãos' },
  { id: 'animal', nome: 'Animais', emoji: '🐱', cor: '#2bb673', desc: 'Bichos montados com formas simples' },
  { id: 'planta', nome: 'Plantas', emoji: '🌷', cor: '#80b918', desc: 'Folhas, flores, árvores e cactos' },
  { id: 'objeto', nome: 'Objetos', emoji: '☕', cor: '#9d4edd', desc: 'Objetos do dia a dia e perspectiva' },
];

const p = (t, a, g = [], o = {}) => ({ t, a, g, ...o });
const sim = (t, eixo = 500) => [t, esp(t, eixo)];          // traço e seu espelho
const ret = (x0, y0, x1, y1) => P(x0, y0, x1, y0, x1, y1, x0, y1, x0, y0);
const tri = (x1, y1, x2, y2, x3, y3) => P(x1, y1, x2, y2, x3, y3, x1, y1);
// ponto de uma elipse (para ligar linhas exatamente na borda)
const pe = (cx, cy, rx, ry, a) => [cx + Math.cos(a * Math.PI / 180) * rx, cy + Math.sin(a * Math.PI / 180) * ry];
const yEl = (cx, cy, rx, ry, x, baixo = true) => cy + (baixo ? 1 : -1) * ry * Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2));

export const LICOES = [];
function licao(trilha, id, nivel, titulo, desc, dica, passos) { LICOES.push({ trilha, id, nivel, titulo, desc, dica, passos }); }

// =========================================================================== FUNDAMENTOS
licao('fund', 'linhas', 1, 'Linhas retas', 'Um jogo da velha para treinar linhas firmes',
  'Desenhe com o braço, não só com o pulso. Olhe para onde a linha vai terminar, não para a ponta da caneta.', [
  p('Linha horizontal: um movimento só, da esquerda para a direita.', [L(250, 400, 750, 400)]),
  p('Outra horizontal, paralela à primeira.', [L(250, 600, 750, 600)]),
  p('Agora uma vertical, de cima para baixo.', [L(400, 250, 400, 750)]),
  p('A segunda vertical. Mantenha a mesma distância.', [L(600, 250, 600, 750)]),
  p('Diagonais: faça um X na primeira casa.', [L(270, 270, 380, 380), L(380, 270, 270, 380)]),
  p('Mais um X, na casa do meio.', [L(420, 420, 580, 580), L(580, 420, 420, 580)]),
  p('E uma diagonal longa atravessando a última casa.', [L(615, 615, 745, 745)]),
]);

licao('fund', 'curvas', 1, 'Curvas suaves', 'Um arco-íris sobre o mar',
  'Curvas boas saem de um movimento contínuo. Se tremer, faça mais rápido: a velocidade deixa a linha mais lisa.', [
  p('Arco grande: comece embaixo à esquerda e suba em um só movimento.', [C(500, 620, 280, 180, 360)]),
  p('Arco do meio, acompanhando o primeiro.', [C(500, 620, 220, 180, 360)]),
  p('Arco de dentro.', [C(500, 620, 160, 180, 360)]),
  p('Nuvem da esquerda: pequenas curvas encostadas.', [S(150, 640, 160, 590, 210, 570, 250, 590, 290, 575, 330, 610, 320, 645, 150, 640)]),
  p('Nuvem da direita.', [esp(S(150, 640, 160, 590, 210, 570, 250, 590, 290, 575, 330, 610, 320, 645, 150, 640))]),
  p('O mar: uma onda em S de ponta a ponta.', [S(120, 760, 245, 720, 370, 760, 495, 800, 620, 760, 745, 720, 880, 760)]),
  p('Mais uma onda, embaixo.', [S(160, 850, 285, 810, 410, 850, 535, 890, 660, 850, 785, 810, 860, 840)]),
]);

licao('fund', 'circulo', 1, 'O círculo', 'Círculos redondos com a ajuda de um quadrado',
  'Antes de encostar a caneta, faça o movimento no ar algumas vezes. Depois desenhe sem parar.', [
  p('Marque uma cruz: ela mostra o centro e o tamanho.', [L(500, 250, 500, 750), L(250, 500, 750, 500)]),
  p('Faça um quadrado em volta da cruz.', [ret(250, 250, 750, 750)]),
  p('Desenhe o círculo encostando no meio de cada lado do quadrado.', [C(500, 500, 250)]),
  p('Um círculo menor, no mesmo centro.', [C(500, 500, 150)]),
  p('E um pequenininho no centro.', [C(500, 500, 50)]),
]);

licao('fund', 'elipses', 2, 'Elipses', 'O círculo visto de lado vira elipse',
  'Uma elipse é simétrica: a metade de cima é igual à de baixo. As pontas são arredondadas, nunca em bico.', [
  p('Elipse bem achatada (círculo visto quase de lado).', [E(500, 250, 260, 50)], [L(220, 250, 780, 250), L(500, 180, 500, 320)]),
  p('Agora um pouco mais aberta.', [E(500, 480, 260, 110)], [L(220, 480, 780, 480), L(500, 350, 500, 610)]),
  p('E bem aberta, quase um círculo.', [E(500, 760, 260, 170)], [L(220, 760, 780, 760), L(500, 570, 500, 950)]),
]);

licao('fund', 'robo', 1, 'Formas básicas', 'Um robô feito de quadrados, círculos e triângulos',
  'Quase tudo pode começar com formas simples. Feche bem os cantos dos quadrados.', [
  p('A cabeça: um quadrado.', [ret(400, 140, 600, 320)]),
  p('Os olhos: dois círculos.', [C(455, 220, 28), C(545, 220, 28)]),
  p('A boca: uma linha reta.', [L(450, 280, 550, 280)]),
  p('A antena: um triângulo em cima da cabeça.', [P(475, 140, 500, 80, 525, 140)]),
  p('O corpo: um retângulo.', [ret(360, 350, 640, 640)]),
  p('Um botão redondo no peito.', [C(500, 440, 40)]),
  p('Os braços: retângulos dos lados.', [ret(295, 370, 345, 580), ret(655, 370, 705, 580)]),
  p('As pernas.', [ret(400, 655, 460, 860), ret(540, 655, 600, 860)]),
]);

{
  const VP = [760, 200], f = 0.32;
  const tr = (x, y) => [x + (VP[0] - x) * f, y + (VP[1] - y) * f];
  const [ax, ay] = tr(300, 450), [bx, by] = tr(620, 450), [cx2, cy2] = tr(620, 770);
  licao('fund', 'cubo', 2, 'Cubo em perspectiva', 'Perspectiva com um ponto de fuga',
    'Todas as linhas de profundidade vão para o mesmo ponto no horizonte: o ponto de fuga.', [
    p('A frente do cubo: um quadrado.', [ret(300, 450, 620, 770)], [L(80, 200, 920, 200)]),
    p('Três linhas de profundidade, indo na direção do ponto de fuga.', [L(300, 450, ax, ay), L(620, 450, bx, by), L(620, 770, cx2, cy2)],
      [L(80, 200, 920, 200), L(300, 450, VP[0], VP[1]), L(620, 450, VP[0], VP[1]), L(620, 770, VP[0], VP[1])]),
    p('Feche a parte de trás: uma horizontal e uma vertical.', [L(ax, ay, bx, by), L(bx, by, cx2, cy2)], [L(80, 200, 920, 200)]),
  ]);
}

{
  const sombras = [590, 625, 655].map(x => L(x, yEl(500, 250, 180, 60, x), x, yEl(500, 700, 180, 60, x)));
  licao('fund', 'cilindro', 2, 'Cilindro', 'Duas elipses ligadas por linhas retas',
    'A elipse de baixo é sempre um pouco mais "aberta" do que a de cima, porque a vemos mais de cima.', [
    p('A tampa: uma elipse.', [E(500, 250, 180, 60)]),
    p('Os lados: duas verticais saindo das pontas da elipse.', [L(320, 250, 320, 700), L(680, 250, 680, 700)]),
    p('A base: só a metade da frente da elipse.', [E(500, 700, 180, 64, 0, 180)]),
    p('Sombra: linhas verticais do lado direito.', sombras),
  ]);
}

{
  const hach = [20, 40, 60, 80, 100].map(a => {
    const [sx, sy] = pe(430, 380, 220, 220, a);
    const dx = sx - 500, dy = sy - 450, d = Math.hypot(dx, dy);
    return L(sx, sy, 500 + dx / d * 214, 450 + dy / d * 214);
  });
  licao('fund', 'esfera', 3, 'Esfera com sombra', 'Luz, sombra própria e sombra projetada',
    'Decida de onde vem a luz (aqui, de cima à esquerda). A sombra fica do lado oposto.', [
    p('A esfera: um círculo.', [C(500, 450, 220)]),
    p('A linha da sombra: uma curva por dentro, embaixo à direita.', [C(430, 380, 220, 15, 105)]),
    p('Preencha a sombra com traços curtos e paralelos (hachura).', hach),
    p('A sombra no chão: meia elipse saindo de baixo da esfera.', [E(560, 680, 200, 42, -12, 192)]),
  ]);
}

// =========================================================================== ROSTOS
licao('rosto', 'proporcoes', 1, 'Proporções do rosto', 'Onde ficam olhos, nariz, boca e orelhas',
  'Os olhos ficam na METADE da cabeça, não mais em cima como muita gente pensa.', [
  p('O formato da cabeça: um oval, mais alto que largo.', [E(500, 480, 190, 250)]),
  p('Linha do meio, de cima a baixo.', [L(500, 230, 500, 730)]),
  p('Linha dos olhos: exatamente na metade da altura.', [L(310, 480, 690, 480)]),
  p('Linha do nariz: na metade entre os olhos e o queixo.', [L(420, 605, 580, 605)]),
  p('Linha da boca: um terço abaixo do nariz.', [L(440, 647, 560, 647)]),
  p('Os olhos: entre eles cabe mais um olho.', [E(410, 480, 42, 18), E(590, 480, 42, 18)]),
  p('As orelhas: da linha dos olhos até a do nariz.', sim(S(312, 470, 290, 500, 295, 570, 318, 605))),
]);

licao('rosto', 'olho', 2, 'O olho', 'Pálpebras, íris, brilho e cílios',
  'O olho não é um losango: a pálpebra de cima é mais curva e sobe mais perto do nariz.', [
  p('Pálpebra de cima: um arco mais alto no meio.', [S(280, 520, 380, 440, 520, 418, 650, 455, 720, 520)], [L(240, 520, 760, 520)]),
  p('Pálpebra de baixo: uma curva mais suave.', [S(280, 520, 400, 575, 560, 580, 720, 520)]),
  p('Íris: um círculo cortado pela pálpebra de cima.', [C(505, 500, 82, -30, 210)]),
  p('Pupila e um pontinho de brilho.', [C(505, 500, 32), C(532, 476, 10)]),
  p('Cílios: traços curtos e curvos saindo da pálpebra.', [S(330, 476, 322, 452, 306, 440), S(400, 443, 396, 418, 386, 403), S(470, 425, 470, 399, 462, 383), S(540, 421, 545, 396, 551, 380), S(610, 436, 623, 413, 637, 401), S(668, 468, 690, 452, 706, 446)]),
  p('A sobrancelha, acompanhando o olho.', [S(270, 395, 400, 330, 560, 320, 700, 360)]),
]);

licao('rosto', 'nariz', 2, 'O nariz', 'Nariz de frente, com volumes simples',
  'Pense no nariz como uma bolinha (a ponta) com duas asas dos lados. Linhas leves na ponte.', [
  p('A ponta do nariz: uma bolinha.', [C(500, 590, 58)]),
  p('As asas do nariz, dos dois lados.', sim(S(447, 572, 410, 615, 428, 658, 470, 655))),
  p('A base com as narinas.', [S(470, 655, 486, 644, 500, 660, 514, 644, 530, 655)]),
  p('As laterais da ponte, bem suaves.', sim(S(468, 300, 462, 420, 448, 530))),
]);

licao('rosto', 'boca', 2, 'A boca', 'Linha do meio e os dois lábios',
  'A linha do meio da boca é a mais escura. O lábio de cima tem o formato de um M bem suave.', [
  p('A linha do meio da boca.', [S(330, 520, 420, 532, 500, 526, 580, 532, 670, 520)]),
  p('Lábio de cima: um M suave.', [S(330, 520, 410, 482, 470, 470, 500, 482, 530, 470, 590, 482, 670, 520)]),
  p('Lábio de baixo: uma curva cheia.', [S(350, 528, 420, 585, 500, 600, 580, 585, 650, 528)]),
  p('A sombrinha embaixo do lábio.', [S(445, 640, 500, 652, 555, 640)]),
  p('Os cantos da boca.', sim(S(320, 506, 332, 520, 322, 534))),
]);

licao('rosto', 'orelha', 2, 'A orelha', 'Um C com curvas por dentro',
  'A orelha parece um ponto de interrogação. Comece pelo contorno e depois as dobras de dentro.', [
  p('O contorno: um C grande.', [S(470, 300, 560, 280, 625, 360, 612, 480, 562, 565, 522, 650, 470, 662, 440, 630)]),
  p('A dobra de dentro, acompanhando a borda.', [S(500, 340, 562, 345, 582, 425, 552, 505, 532, 545)]),
  p('A segunda dobra, em Y.', [S(522, 382, 542, 442, 520, 522, 488, 562), S(530, 410, 500, 400)]),
  p('A abertura e o lóbulo.', [S(472, 450, 502, 470, 496, 525), S(470, 600, 495, 610)]),
]);

licao('rosto', 'rosto-frente', 3, 'Rosto de frente', 'Juntando tudo num rosto completo',
  'Use as linhas-guia bem leves. Desenhe primeiro os traços grandes, depois os detalhes.', [
  p('O oval da cabeça.', [E(500, 450, 180, 235)]),
  p('A cruz: linha do meio e linha dos olhos.', [L(500, 215, 500, 685), L(320, 450, 680, 450)]),
  p('Os olhos, sobre a linha.', [S(372, 452, 404, 432, 445, 430, 470, 452), S(372, 452, 420, 467, 470, 452), S(628, 452, 596, 432, 555, 430, 530, 452), S(628, 452, 580, 467, 530, 452)]),
  p('As íris.', [C(422, 448, 13), C(578, 448, 13)]),
  p('As sobrancelhas.', sim(S(368, 414, 415, 397, 470, 407))),
  p('O nariz: uma linha e a base.', [S(492, 470, 488, 538, 474, 562), S(462, 568, 481, 581, 500, 575, 519, 581, 538, 568)]),
  p('A boca.', [S(438, 620, 470, 612, 500, 616, 530, 612, 562, 620), S(455, 632, 500, 646, 545, 632)]),
  p('As orelhas.', sim(S(322, 440, 300, 465, 305, 525, 328, 556))),
  p('O cabelo: o contorno de cima e a franja.', [S(318, 440, 326, 310, 420, 228, 540, 222, 640, 285, 684, 440), S(352, 345, 445, 300, 545, 305, 640, 352)]),
  p('O pescoço.', [L(430, 660, 436, 770), L(570, 660, 564, 770)]),
]);

licao('rosto', 'perfil', 3, 'Rosto de perfil', 'O rosto visto de lado',
  'De perfil, a orelha fica no meio da cabeça, atrás da mandíbula. O olho vira um pequeno triângulo.', [
  p('O crânio: um círculo.', [C(552, 400, 166)]),
  p('A mandíbula, do círculo até o queixo.', [S(645, 520, 612, 600, 540, 662, 452, 682)]),
  p('O perfil: testa, nariz, boca e queixo.', [S(382, 320, 365, 410, 352, 452, 312, 500, 346, 516, 342, 545, 358, 560, 346, 585, 366, 610, 382, 650, 452, 682)]),
  p('O olho: um pequeno triângulo.', [P(378, 440, 406, 447, 380, 460)]),
  p('A orelha, atrás da mandíbula.', [S(565, 428, 602, 418, 618, 468, 602, 520, 572, 526)]),
  p('O pescoço.', [S(462, 678, 470, 770), S(655, 520, 665, 640, 676, 770)]),
  p('O cabelo.', [S(372, 345, 410, 250, 525, 222, 640, 270, 696, 380, 686, 480)]),
]);

licao('rosto', 'expressoes', 2, 'Expressões', 'Feliz, triste e surpreso',
  'Sobrancelhas e boca contam quase toda a emoção. Exagere um pouco!', [
  p('Três círculos para os rostos.', [C(200, 450, 130), C(500, 450, 130), C(800, 450, 130)]),
  p('Feliz: olhos em arco e um sorriso.', [C(160, 430, 22, 190, 350), C(240, 430, 22, 190, 350), C(200, 480, 60, 20, 160)]),
  p('Triste: sobrancelhas caídas, olhos e a boca para baixo.', [L(445, 400, 480, 385), L(555, 400, 520, 385), C(465, 430, 9), C(535, 430, 9), C(500, 540, 50, 200, 340)]),
  p('Surpreso: sobrancelhas altas, olhos redondos e a boca em O.', [C(760, 370, 26, 200, 340), C(840, 370, 26, 200, 340), C(760, 425, 16), C(840, 425, 16), E(800, 505, 26, 34)]),
]);

// =========================================================================== CORPO HUMANO
{
  const g8 = [100, 200, 300, 400, 500, 600, 700, 800, 900].map(y => L(300, y, 700, y));
  licao('corpo', 'proporcoes', 1, 'Proporções do corpo', 'O boneco de palitos com 8 cabeças de altura',
    'Um adulto tem cerca de 8 cabeças de altura. O quadril fica na metade do corpo.', [
    p('A cabeça: ocupa a primeira das 8 faixas.', [C(500, 150, 50)], g8),
    p('A coluna, do queixo até o quadril (metade do corpo).', [L(500, 200, 500, 500)], g8),
    p('Ombros (2 cabeças de largura) e quadril.', [L(405, 245, 595, 245), L(440, 500, 560, 500)], g8),
    p('Os braços: o cotovelo fica na altura da cintura.', [P(405, 245, 385, 390, 378, 540), P(595, 245, 615, 390, 622, 540)], g8),
    p('As pernas: o joelho fica na faixa 6.', [P(440, 500, 435, 700, 430, 900), P(560, 500, 565, 700, 570, 900)], g8),
    p('Marque as juntas: cotovelos e joelhos.', [C(385, 390, 11), C(615, 390, 11), C(435, 700, 12), C(565, 700, 12)], g8),
  ]);
}

licao('corpo', 'manequim', 2, 'O manequim', 'Volumes simples sobre o esqueleto',
  'Pense no corpo como peças: caixa do peito, bacia, e cilindros para braços e pernas.', [
  p('A cabeça (oval) e o pescoço.', [E(500, 145, 45, 56), L(485, 198, 485, 225), L(515, 198, 515, 225)]),
  p('A caixa do peito.', [P(418, 228, 582, 228, 560, 380, 440, 380, 418, 228)]),
  p('A bacia.', [P(446, 425, 554, 425, 578, 505, 422, 505, 446, 425)]),
  p('Ligue peito e bacia (a cintura).', [L(450, 380, 455, 425), L(550, 380, 545, 425)]),
  p('Braços: dois cilindros de cada lado.', [cap(410, 240, 392, 385, 40), cap(392, 395, 380, 535, 34), cap(590, 240, 608, 385, 40), cap(608, 395, 620, 535, 34)]),
  p('Pernas: coxas e canelas.', [cap(445, 510, 438, 700, 54), cap(438, 712, 432, 880, 44), cap(555, 510, 562, 700, 54), cap(562, 712, 568, 880, 44)]),
  p('Mãos e pés.', [E(376, 565, 18, 26), E(624, 565, 18, 26), E(418, 900, 32, 14), E(582, 900, 32, 14)]),
]);

licao('corpo', 'andando', 3, 'Pose: andando', 'Movimento com a linha de ação',
  'Quando uma perna vai para frente, o braço do mesmo lado vai para trás.', [
  p('A linha de ação: uma curva suave que dá o movimento.', [S(520, 160, 500, 350, 490, 520)]),
  p('A cabeça, inclinada para frente.', [C(525, 140, 48)]),
  p('Ombros e quadril, um pouco tortos.', [L(430, 245, 600, 235), L(450, 505, 560, 515)]),
  p('Perna da frente (para a esquerda) e perna de trás.', [P(470, 508, 410, 690, 360, 870), P(545, 513, 580, 700, 640, 860)]),
  p('Os pés.', [L(360, 870, 310, 875), L(640, 860, 690, 880)]),
  p('Braço da frente (para a direita) e braço de trás.', [P(600, 235, 640, 380, 690, 480), P(430, 245, 395, 385, 340, 470)]),
]);

licao('corpo', 'correndo', 4, 'Pose: correndo', 'Uma pose cheia de energia',
  'Na corrida o corpo inclina para frente e os braços dobram bem nos cotovelos.', [
  p('Linha de ação bem inclinada.', [S(420, 170, 470, 340, 540, 500)]),
  p('A cabeça, à frente do corpo.', [C(410, 150, 46)]),
  p('Ombros e quadril.', [L(380, 260, 520, 250), L(490, 500, 600, 510)]),
  p('Perna da frente dobrada para cima.', [P(510, 505, 400, 600, 430, 760)]),
  p('Perna de trás esticada.', [P(590, 510, 680, 680, 800, 760)]),
  p('Braços dobrados nos cotovelos.', [P(380, 260, 340, 380, 260, 330), P(520, 250, 600, 350, 660, 280)]),
]);

licao('corpo', 'sentado', 3, 'Pose: sentado', 'Uma pessoa sentada num banquinho',
  'Sentado, a coxa fica na horizontal e a canela na vertical: um ângulo reto no joelho.', [
  p('O banquinho: um retângulo e as pernas.', [ret(380, 560, 640, 590), L(400, 590, 400, 860), L(620, 590, 620, 860)]),
  p('A cabeça.', [C(470, 170, 50)]),
  p('O tronco, um pouco inclinado.', [L(475, 220, 500, 550), L(410, 260, 545, 255)]),
  p('As coxas, na horizontal.', [L(500, 550, 700, 545), L(480, 555, 690, 570)]),
  p('As canelas, na vertical.', [L(700, 545, 705, 840), L(690, 570, 670, 850)]),
  p('Pés e braços apoiados nos joelhos.', [L(705, 840, 760, 845), L(670, 850, 725, 858), P(410, 260, 450, 420, 640, 520), P(545, 255, 590, 400, 690, 520)]),
]);

licao('corpo', 'mao', 4, 'A mão', 'Palma quadrada e dedos em cilindros',
  'A palma é quase um quadrado. O dedo do meio é o mais comprido; o polegar sai do lado.', [
  p('A palma: um quadrado arredondado.', [S(420, 520, 425, 690, 500, 720, 585, 690, 592, 520)]),
  p('Os nós dos dedos: um arco.', [S(420, 520, 470, 500, 530, 498, 592, 515)]),
  p('O indicador e o dedo do meio.', [cap(440, 508, 425, 330, 44), cap(490, 498, 488, 290, 46)]),
  p('O anelar e o mínimo.', [cap(538, 500, 552, 310, 44), cap(582, 515, 612, 380, 38)]),
  p('O polegar, saindo do lado da palma.', [cap(430, 640, 320, 540, 50)]),
  p('As dobras dos dedos.', [L(410, 420, 450, 425), L(462, 390, 512, 392), L(527, 405, 572, 400), L(575, 450, 610, 455)]),
]);

// =========================================================================== ANIMAIS
licao('animal', 'peixe', 1, 'Peixe', 'Um peixinho com escamas',
  'Comece pelo corpo inteiro (o oval). Os detalhes vêm por último.', [
  p('O corpo: um oval deitado.', [E(470, 500, 220, 120)]),
  p('A cauda: um triângulo.', [P(685, 500, 800, 410, 800, 590, 685, 500)]),
  p('O olho e a boca.', [C(350, 470, 20), C(350, 470, 7), S(262, 500, 278, 512, 296, 508)]),
  p('A guelra: uma curva atrás do olho.', [S(410, 420, 390, 500, 410, 582)]),
  p('As nadadeiras de cima e de baixo.', [S(420, 385, 490, 315, 560, 388), S(450, 615, 492, 665, 535, 612)]),
  p('Escamas: pequenos arcos.', [C(480, 460, 26, -70, 70), C(540, 460, 26, -70, 70), C(480, 530, 26, -70, 70), C(540, 530, 26, -70, 70), C(600, 495, 26, -70, 70)]),
]);

licao('animal', 'gato', 2, 'Gato sentado', 'Um gato com círculos e triângulos',
  'Os olhos do gato ficam na metade da cabeça; as orelhas são triângulos largos.', [
  p('A cabeça: um círculo.', [C(500, 300, 110)]),
  p('As orelhas: triângulos.', [P(412, 240, 420, 155, 482, 196), P(588, 240, 580, 155, 518, 196)]),
  p('O corpo, como uma pera sentada.', [S(440, 398, 385, 500, 372, 640, 405, 720, 595, 720, 628, 640, 615, 500, 560, 398)]),
  p('Os olhos.', [E(455, 295, 18, 26), E(545, 295, 18, 26), L(455, 275, 455, 315), L(545, 275, 545, 315)]),
  p('Nariz e boca.', [P(488, 335, 512, 335, 500, 350, 488, 335), S(500, 350, 494, 368, 476, 372), S(500, 350, 506, 368, 524, 372)]),
  p('Os bigodes.', [L(380, 340, 455, 350), L(385, 370, 455, 362), L(620, 340, 545, 350), L(615, 370, 545, 362)]),
  p('As patas da frente e o rabo.', [L(460, 600, 455, 718), L(540, 600, 545, 718), S(595, 705, 690, 700, 740, 610, 700, 530)]),
]);

licao('animal', 'passaro', 2, 'Pássaro', 'Um passarinho num galho',
  'Corpo oval inclinado, cabeça redonda e uma asa que acompanha o corpo.', [
  p('O corpo: um oval inclinado.', [E(500, 500, 170, 108, 0, 360, -15)]),
  p('A cabeça: um círculo encostado.', [C(340, 395, 72)]),
  p('O bico e o olho.', [P(272, 385, 210, 405, 270, 422), C(328, 385, 10)]),
  p('A asa.', [S(440, 450, 560, 420, 665, 470, 600, 540, 480, 540)]),
  p('A cauda.', [P(645, 500, 790, 460, 780, 545, 650, 540)]),
  p('As perninhas e o galho.', [L(470, 598, 462, 700), L(540, 592, 550, 700), L(360, 705, 720, 705), L(440, 705, 462, 700), L(530, 705, 550, 700)]),
]);

licao('animal', 'cachorro', 3, 'Cachorro', 'Um cachorro de lado',
  'O corpo é um retângulo de cantos redondos. As patas têm "joelhos" para trás nas pernas de trás.', [
  p('O corpo.', [Sf(330, 420, 600, 410, 680, 470, 660, 560, 360, 570, 300, 500)]),
  p('A cabeça e o focinho.', [C(270, 350, 78), S(220, 380, 170, 392, 168, 430, 230, 435)]),
  p('A orelha caída e o nariz.', [S(285, 290, 335, 320, 330, 410, 300, 405), C(170, 400, 12)]),
  p('O olho e a boca.', [C(240, 345, 9), S(185, 432, 210, 445, 235, 432)]),
  p('As patas da frente.', [L(350, 560, 345, 720), L(395, 568, 395, 720)]),
  p('As patas de trás.', [P(600, 560, 625, 640, 605, 720), P(650, 545, 680, 640, 660, 720)]),
  p('O rabo, para cima.', [S(675, 470, 730, 420, 750, 340)]),
]);

licao('animal', 'coelho', 2, 'Coelho', 'Orelhas compridas e rabinho de algodão',
  'As orelhas do coelho são quase do tamanho da cabeça e do corpo juntos.', [
  p('A cabeça.', [C(450, 380, 80)]),
  p('As orelhas.', [E(420, 220, 26, 95, 0, 360, -8), E(490, 215, 26, 95, 0, 360, 10)]),
  p('O corpo, grande e redondo.', [E(560, 560, 160, 130)]),
  p('O olho, o nariz e os dentinhos.', [C(420, 370, 11), P(372, 400, 386, 400, 379, 410, 372, 400), L(379, 410, 379, 428)]),
  p('A pata da frente e o pé grande.', [S(440, 480, 430, 600, 450, 680), E(620, 690, 90, 26)]),
  p('O rabinho.', [C(725, 520, 34)]),
]);

licao('animal', 'tartaruga', 2, 'Tartaruga', 'O casco em meia elipse com desenhos',
  'O casco é meia elipse. Os desenhos do casco são hexágonos simples.', [
  p('O casco: meia elipse.', [E(500, 560, 250, 190, 180, 360), L(250, 560, 750, 560)]),
  p('A borda do casco.', [L(240, 560, 760, 560), S(240, 560, 250, 590, 750, 590, 760, 560)]),
  p('O desenho do casco.', [P(430, 460, 500, 420, 570, 460, 570, 520, 430, 520, 430, 460), L(430, 460, 360, 430), L(570, 460, 640, 430), L(430, 520, 360, 560), L(570, 520, 640, 560), L(500, 420, 500, 375)]),
  p('A cabeça.', [S(250, 545, 190, 520, 150, 540, 160, 580, 250, 585), C(185, 540, 8)]),
  p('As patas e o rabo.', [cap(320, 600, 300, 670, 50), cap(680, 600, 700, 670, 50), P(755, 565, 800, 585, 755, 588)]),
]);

licao('animal', 'borboleta', 2, 'Borboleta', 'Asas simétricas',
  'Uma borboleta é espelhada: o que você faz de um lado, repita do outro.', [
  p('O corpo.', [E(500, 500, 22, 150)]),
  p('As asas de cima.', sim(S(490, 420, 400, 280, 250, 250, 210, 360, 280, 470, 490, 500))),
  p('As asas de baixo.', sim(S(490, 510, 330, 540, 280, 660, 360, 720, 470, 640))),
  p('As antenas.', sim(S(492, 356, 470, 280, 440, 230, 425, 220))),
  p('Os desenhos das asas.', [C(330, 360, 45), C(670, 360, 45), C(380, 630, 30), C(620, 630, 30)]),
]);

licao('animal', 'cavalo', 4, 'Cavalo', 'Construção com círculos para peito e quadril',
  'Cavalos parecem difíceis, mas começam com dois círculos (peito e quadril) ligados.', [
  p('Peito e quadril: dois círculos.', [C(370, 440, 95), C(630, 440, 90)]),
  p('A barriga e as costas ligando os círculos.', [S(370, 345, 500, 365, 630, 350), S(380, 535, 500, 545, 625, 530)]),
  p('O pescoço e a cabeça.', [S(300, 380, 260, 280, 230, 190), S(370, 345, 330, 260, 290, 180), Sf(235, 180, 290, 175, 300, 215, 245, 300, 205, 312, 188, 282)]),
  p('A orelha, o olho e a crina.', [P(270, 175, 285, 130, 295, 180), C(250, 215, 8), S(300, 185, 340, 250, 380, 320)]),
  p('As pernas da frente.', [P(330, 520, 320, 640, 330, 760), P(400, 530, 400, 650, 410, 760)]),
  p('As pernas de trás (com o "joelho" para trás).', [P(600, 525, 630, 620, 600, 760), P(670, 510, 700, 610, 680, 760)]),
  p('Os cascos e o rabo.', [L(315, 760, 345, 760), L(395, 760, 425, 760), L(585, 760, 615, 760), L(665, 760, 695, 760), S(715, 410, 770, 470, 780, 590)]),
]);

// =========================================================================== PLANTAS
licao('planta', 'folha', 1, 'Folha', 'Contorno e nervuras',
  'Comece pela nervura do meio: ela define a direção e a curva da folha.', [
  p('A nervura central, com o cabinho.', [S(300, 800, 420, 620, 560, 420, 700, 220)]),
  p('O lado esquerdo da folha.', [S(360, 712, 340, 560, 430, 380, 580, 260, 700, 220)]),
  p('O lado direito.', [S(360, 712, 500, 690, 640, 560, 700, 380, 700, 220)]),
  p('As nervuras laterais.', [L(445, 590, 390, 560), L(505, 505, 435, 455), L(565, 420, 510, 360), L(445, 590, 520, 620), L(505, 505, 600, 520), L(565, 420, 650, 420)]),
]);

{
  const petalas = [];
  for (let k = 0; k < 12; k++) { const a = k * 30; const [x, y] = pe(500, 380, 135, 135, a); petalas.push(E(x, y, 80, 30, 0, 360, a)); }
  licao('planta', 'margarida', 2, 'Margarida', 'Pétalas em volta do miolo',
    'Distribua as pétalas como os ponteiros de um relógio: comece pelas de cima, baixo e lados.', [
    p('O miolo.', [C(500, 380, 55)]),
    p('Quatro pétalas: em cima, embaixo e dos lados.', [petalas[0], petalas[3], petalas[6], petalas[9]]),
    p('As outras pétalas, entre essas.', [petalas[1], petalas[2], petalas[4], petalas[5], petalas[7], petalas[8], petalas[10], petalas[11]]),
    p('O caule.', [S(500, 600, 495, 720, 510, 880)]),
    p('As folhas do caule.', [Sf(500, 760, 420, 720, 380, 740, 430, 770), Sf(505, 820, 590, 790, 630, 810, 580, 840)]),
  ]);
}

licao('planta', 'tulipa', 2, 'Tulipa', 'Uma flor em forma de taça',
  'A tulipa é uma taça: base redonda e três pontas em cima.', [
  p('A taça da flor.', [S(390, 300, 380, 420, 430, 500, 500, 515, 570, 500, 620, 420, 610, 300)]),
  p('As pétalas da frente: três pontas.', [S(390, 300, 430, 360, 460, 330, 500, 270, 540, 330, 570, 360, 610, 300)]),
  p('A pétala do meio.', [S(460, 330, 470, 420, 500, 470, 530, 420, 540, 330)]),
  p('O caule.', [S(500, 515, 505, 700, 495, 880)]),
  p('As folhas compridas.', [Sf(500, 860, 420, 720, 400, 600, 440, 720), Sf(498, 820, 570, 700, 610, 620, 560, 730)]),
]);

licao('planta', 'arvore', 2, 'Árvore', 'Tronco, galhos e copa',
  'O tronco é mais largo embaixo. Os galhos ficam mais finos conforme se afastam.', [
  p('O tronco.', [S(460, 860, 470, 700, 465, 560), S(540, 860, 530, 700, 535, 560), L(430, 862, 570, 862)]),
  p('Os galhos principais.', [S(470, 600, 420, 520, 350, 470), S(530, 600, 590, 510, 660, 460), S(500, 570, 505, 470, 495, 400)]),
  p('A copa: uma nuvem grande de curvas.', [Sf(280, 470, 300, 350, 400, 270, 520, 240, 640, 280, 720, 370, 730, 480, 650, 560, 520, 580, 380, 560)]),
  p('Algumas folhas e frutas.', [C(400, 400, 16), C(580, 360, 16), C(630, 470, 16), C(470, 480, 16)]),
  p('A grama.', [S(300, 870, 320, 840, 335, 870), S(640, 870, 660, 840, 675, 870), L(250, 870, 750, 870)]),
]);

licao('planta', 'cacto', 2, 'Cacto no vaso', 'Formas arredondadas e espinhos',
  'O vaso é um trapézio. O cacto é uma cápsula com braços em L.', [
  p('O vaso: um trapézio.', [P(380, 640, 620, 640, 590, 860, 410, 860, 380, 640)]),
  p('A borda do vaso.', [ret(360, 610, 640, 650)]),
  p('O corpo do cacto.', [S(450, 610, 445, 400, 470, 300, 500, 285, 530, 300, 555, 400, 550, 610)]),
  p('O braço da esquerda.', [S(447, 480, 390, 475, 370, 440, 368, 370, 385, 350, 400, 370, 400, 430, 448, 440)]),
  p('O braço da direita.', [S(553, 430, 610, 425, 630, 390, 630, 320, 615, 300, 600, 320, 600, 380, 554, 392)]),
  p('Os espinhos: tracinhos.', [L(480, 350, 470, 340), L(520, 350, 530, 340), L(480, 450, 470, 440), L(520, 450, 530, 440), L(480, 550, 470, 540), L(520, 550, 530, 540)]),
]);

licao('planta', 'rosa', 3, 'Rosa', 'Uma espiral que vira flor',
  'Comece com uma espiral no centro e vá abrindo as pétalas em volta.', [
  p('O centro: uma pequena espiral.', [S(500, 330, 525, 340, 520, 370, 490, 375, 470, 350, 480, 315, 525, 300, 560, 330)]),
  p('As pétalas de dentro.', [S(445, 330, 430, 400, 480, 440, 560, 420, 580, 350)]),
  p('As pétalas de fora.', [S(430, 300, 380, 370, 400, 450, 470, 490, 560, 480, 620, 410, 610, 320, 560, 290)]),
  p('O cálice e o caule.', [P(450, 480, 500, 520, 550, 480), S(500, 520, 495, 700, 505, 880)]),
  p('Uma folha e espinhos.', [Sf(498, 680, 580, 640, 640, 650, 590, 690), L(500, 600, 480, 590), L(502, 780, 522, 770)]),
]);

// =========================================================================== OBJETOS
{
  const vapor = [S(440, 210, 425, 170, 450, 130, 435, 90), S(500, 200, 485, 160, 510, 120, 495, 80), S(560, 210, 545, 170, 570, 130, 555, 90)];
  licao('objeto', 'caneca', 1, 'Caneca', 'Cilindro com alça',
    'A boca da caneca é uma elipse; a base é só a metade da frente de outra elipse.', [
    p('A boca da caneca: uma elipse.', [E(500, 300, 150, 45)]),
    p('Os lados.', [L(350, 300, 360, 640), L(650, 300, 640, 640)]),
    p('O fundo: meia elipse.', [E(500, 640, 140, 42, 0, 180)]),
    p('A alça: duas curvas.', [S(650, 370, 740, 370, 760, 460, 720, 540, 645, 560), S(648, 410, 705, 412, 715, 465, 690, 510, 646, 520)]),
    p('O vapor do café.', vapor),
  ]);
}

{
  const VP = [500, 180], f = 0.28;
  const tr = (x, y) => [x + (VP[0] - x) * f, y + (VP[1] - y) * f];
  const fr = [300, 480, 700, 700];
  const [a1, b1] = tr(300, 480), [a2, b2] = tr(700, 480);
  licao('objeto', 'livro', 2, 'Livro em perspectiva', 'Uma caixa achatada vista de cima',
    'Linhas de profundidade vão para o ponto de fuga; as linhas da frente ficam retas.', [
    p('A frente do livro.', [ret(fr[0], fr[1], fr[2], fr[1] + 70)], [L(80, 180, 920, 180)]),
    p('As linhas de profundidade (para o ponto de fuga).', [L(300, 480, a1, b1), L(700, 480, a2, b2)], [L(300, 480, VP[0], VP[1]), L(700, 480, VP[0], VP[1]), L(80, 180, 920, 180)]),
    p('O fundo da capa.', [L(a1, b1, a2, b2)]),
    p('As folhas: linhas na lateral da frente.', [L(310, 505, 690, 505), L(310, 525, 690, 525)]),
    p('O título na capa.', [ret(420, 400, 580, 440)]),
  ]);
}

licao('objeto', 'casa', 1, 'Casinha', 'Quadrado, triângulo e retângulos',
  'Desenhe as formas grandes primeiro (paredes e telhado) e depois porta e janelas.', [
  p('As paredes: um quadrado.', [ret(280, 450, 720, 820)]),
  p('O telhado: um triângulo.', [P(240, 455, 500, 230, 760, 455, 240, 455)]),
  p('A porta.', [P(450, 820, 450, 660, 550, 660, 550, 820), C(530, 745, 7)]),
  p('As janelas.', [ret(320, 520, 410, 600), L(365, 520, 365, 600), L(320, 560, 410, 560), ret(590, 520, 680, 600), L(635, 520, 635, 600), L(590, 560, 680, 560)]),
  p('A chaminé.', [P(620, 350, 620, 260, 680, 260, 680, 400)]),
  p('A fumaça.', [S(650, 240, 630, 200, 660, 160, 640, 120)]),
]);

{
  const VP = [500, 360];
  licao('objeto', 'rua', 3, 'Rua em perspectiva', 'Tudo vai para um ponto no horizonte',
    'Coisas mais longe ficam menores e mais perto do ponto de fuga.', [
    p('O horizonte, uma linha reta.', [L(60, 360, 940, 360)]),
    p('As bordas da rua, indo para o ponto de fuga.', [L(150, 900, 480, 372), L(850, 900, 520, 372)], [L(150, 900, VP[0], VP[1]), L(850, 900, VP[0], VP[1])]),
    p('As faixas do meio, cada vez menores.', [L(500, 860, 500, 780), L(500, 700, 500, 640), L(500, 580, 500, 540), L(500, 500, 500, 475)]),
    p('Um prédio à esquerda: frente e lado em perspectiva.', [L(60, 200, 60, 700), L(60, 200, 260, 280), L(60, 700, 260, 560), L(260, 280, 260, 560)], [L(60, 200, VP[0], VP[1]), L(60, 700, VP[0], VP[1])]),
    p('Um prédio à direita.', [L(940, 220, 940, 720), L(940, 220, 740, 295), L(940, 720, 740, 570), L(740, 295, 740, 570)], [L(940, 220, VP[0], VP[1]), L(940, 720, VP[0], VP[1])]),
    p('Janelas, seguindo as mesmas linhas.', [L(100, 300, 220, 345), L(100, 420, 220, 440), L(900, 320, 780, 365), L(900, 440, 780, 455)]),
  ]);
}

licao('objeto', 'cadeira', 3, 'Cadeira', 'Uma cadeira em três quartos',
  'As pernas são paralelas. O assento é um losango (um quadrado visto de cima e de lado).', [
  p('O assento: um losango.', [P(330, 560, 560, 520, 690, 590, 460, 640, 330, 560)]),
  p('A espessura do assento.', [L(330, 560, 330, 585), L(460, 640, 460, 665), L(690, 590, 690, 615), L(330, 585, 460, 665), L(460, 665, 690, 615)]),
  p('As pernas.', [L(340, 585, 340, 830), L(460, 665, 460, 900), L(680, 615, 680, 860), L(560, 545, 560, 760)]),
  p('O encosto: duas hastes e as tábuas.', [L(335, 560, 335, 280), L(560, 520, 560, 250), L(335, 300, 560, 268), L(335, 380, 560, 350), L(335, 460, 560, 430)]),
]);

{
  const garrafa = S(470, 150, 470, 260, 440, 330, 420, 420, 420, 820);
  licao('objeto', 'garrafa', 2, 'Garrafa', 'Simetria com uma linha de centro',
    'Desenhe uma metade e espelhe a outra. A linha de centro ajuda a manter tudo reto.', [
    p('A linha de centro e a tampa.', [L(500, 110, 500, 860), ret(465, 110, 535, 150)], []),
    p('O lado esquerdo da garrafa.', [garrafa]),
    p('O lado direito, espelhado.', [esp(garrafa)]),
    p('O fundo: meia elipse.', [E(500, 820, 80, 24, 0, 180)]),
    p('O rótulo.', [E(500, 540, 80, 22, 0, 180), E(500, 680, 80, 22, 0, 180)]),
  ]);
}

licao('objeto', 'lampada', 2, 'Lâmpada', 'Um círculo com rosca',
  'A parte de vidro é um círculo que se afunila. A rosca são linhas paralelas.', [
  p('O vidro: um círculo aberto embaixo.', [C(500, 380, 170, 125, 415)]),
  p('O pescoço da lâmpada.', [S(402, 519, 430, 580, 440, 630), S(598, 519, 570, 580, 560, 630)]),
  p('A rosca: linhas paralelas.', [L(440, 630, 560, 630), L(442, 660, 558, 660), L(444, 690, 556, 690), L(446, 720, 554, 720)]),
  p('A ponta de baixo.', [S(446, 720, 470, 760, 500, 770, 530, 760, 554, 720)]),
  p('O filamento e o brilho.', [S(460, 520, 470, 420, 500, 460, 530, 420, 540, 520), S(380, 300, 400, 260, 440, 235)]),
  p('Raios de luz.', [L(500, 160, 500, 110), L(330, 230, 295, 195), L(670, 230, 705, 195), L(280, 380, 230, 380), L(720, 380, 770, 380)]),
]);

export function licao_(id) { return LICOES.find(l => l.id === id); }
export const porTrilha = t => LICOES.filter(l => l.trilha === t).sort((a, b) => a.nivel - b.nivel || LICOES.indexOf(a) - LICOES.indexOf(b));
