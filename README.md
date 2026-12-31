# Desenhar — aulas de desenho para a S Pen

App Android que **ensina a desenhar com a S Pen**, passo a passo, do traço mais simples até figuras completas.

## Trilhas (43 lições, 241 passos)

- **Fundamentos**: linhas retas, curvas, círculo, elipses, formas básicas (robô), cubo em perspectiva, cilindro,
  esfera com sombra e hachura.
- **Rostos**: proporções, olho, nariz, boca, orelha, rosto de frente, perfil e expressões.
- **Corpo humano**: proporções de 8 cabeças, manequim, poses (andando, correndo, sentado) e mão.
- **Animais**: peixe, gato, pássaro, cachorro, coelho, tartaruga, borboleta e cavalo.
- **Plantas**: folha, margarida, tulipa, árvore, cacto e rosa.
- **Objetos**: caneca, livro em perspectiva, casinha, rua em perspectiva, cadeira, garrafa e lâmpada.

Cada passo tem uma dica, linhas-guia e uma demonstração animada ("mão fantasma"). A dificuldade sobe dentro de
cada trilha, e cada lição tem uma dica de professor.

## Modos

- **Jogo**, em três níveis de ajuda: *Traçar* (o traço aparece pontilhado), *Guiado* (vê a demonstração e desenha
  sem o pontilhado) e *De memória* (olha o modelo e desenha tudo sozinho; o desenho é encaixado no modelo em
  tamanho e posição antes da nota). Nota por passo (cobertura e precisão), revisão em verde/vermelho, pontos,
  sequências, estrelas, XP, nível, recordes, partículas, purpurina seguindo a caneta, fogos e confete.
- **Prática livre**: os mesmos passos, no seu ritmo, sem avaliação.
- **Aquecimento**: 60 segundos de linhas, curvas, círculos, elipses, ondas, espirais e "ligue os pontos",
  com fases que ficam mais difíceis.
- **Folha livre**: desenhe à vontade, com grade e modelos para copiar por cima.
- **Meus desenhos**: galeria com os desenhos de cada lição.

Só a S Pen desenha (o botão lateral vira borracha); os dedos aproximam e movem a folha. Dá para liberar o dedo nos
ajustes.

## Estrutura e compilação

Projeto Android (Gradle). A interface é web (`app/src/main/assets/web`) dentro de uma casca nativa
(`app/src/main/java`). Abra no Android Studio (Gradle 8.13 + AGP 8.7) e rode `assembleRelease` ou
`assembleDebug`. Para assinar, crie `assinatura.properties` (não versionado) com `storeFile`, `storePassword`,
`keyAlias` e `keyPassword`.

---

**English:** drawing lessons for the S Pen — 43 step-by-step lessons (basics, faces, human body, animals, plants,
objects) with guides, animated demos, three help levels (trace, guided, from memory), free practice, a timed
warm-up game, a free sheet and a gallery. Scoring by coverage and precision, with particles and rewards.

Copyright (c) 2026 Pedro. All rights reserved.
