# BoboLife 🎲

**Uma vida inteira em poucos toques.** BoboLife é um simulador de vida em texto, 100% em português do Brasil: você nasce, aperta **+1 ano** e decide estudos, carreira, amores, crimes, fama e família até morrer — e depois continua como um dos seus filhos.

Humor brasileiro, visual próprio (amarelo e tomate, avatares desenhados que envelhecem), roda no navegador do celular ou do computador, sem instalar nada.

## O que tem dentro

- **+1.700 eventos** com escolhas, da creche à terceira idade, incluindo o caos do dia a dia brasileiro, feriados, escola e faculdade, trabalho, viagens e relacionamentos
- **49 histórias em capítulos** que atravessam anos (o vizinho super-herói, a avó espiã, a geladeira com IA apaixonada…)
- **173 profissões**, concursos públicos com prova de verdade, ENEM, faculdade, pós e aposentadoria
- **Carreiras especiais**: música, futebol, novela, política, negócios, reality show, **BoboTube**, **agente secreto** e **astronauta** (com missão a Marte)
- **Modo realeza**: nasça no Reino da Bobônia, herde o trono, decrete feriados absurdos e evite a Revolução do Chinelo
- **ZapZap**: os grupos da família, amigos e trabalho reagem a tudo que acontece na sua vida
- **O Grande Golpe**: monte a equipe de comparsas trapalhões e tente o assalto do século
- **17 minijogos** (quiz, ritmo, memória, pescaria, corrida, pênaltis, blackjack…) e o Fliperama do Bairro com recordes
- **Pessoas**: família que cresce, sogros, amigos, app de namoro Bobinder, casamento, filhos, netos e bichos com truques e concursos
- **Dinheiro**: imóveis, carros, bolsa, cripto, impostos, Serasa e falência
- **Vida do Dia**: todo mundo nasce com o mesmo personagem e a mesma meta no dia
- **Na morte**: túmulo com título da vida, gráficos, linha do tempo, primeira página de jornal e cartão para baixar em PNG
- **191 conquistas**, desafios, cemitério com recordes de todas as gerações
- Música de fundo procedural (opcional) e efeitos sonoros sintetizados

## Jogar

Abra a página publicada (GitHub Pages) ou rode localmente com qualquer servidor estático:

```bash
npx serve .
# ou
python -m http.server 8000
```

O progresso fica salvo no navegador (localStorage). Em Ajustes dá para copiar um código de save e levar a vida para outro aparelho.

> Save na nuvem e eventos/biografia escritos por IA só funcionam quando o jogo roda como artifact no claude.ai; fora de lá o jogo segue normal sem eles.

## Estrutura

JavaScript puro, sem build nem dependências. Cada arquivo registra conteúdo no objeto global `B`:

- `js/core.js`, `js/game.js` — estado, regras, envelhecimento, eventos
- `js/sys/*.js` — sistemas (escola, carreira, pessoas, dinheiro, crime, fama, realeza, ZapZap, BoboTube…)
- `js/events/*.js` — pacotes de eventos e histórias
- `js/data/*.js` — países, nomes, profissões, quiz, notícias
- `js/ui.js`, `js/screens.js` — interface
- `js/ext.js` — ponte que pluga os menus dos pacotes nas telas

Todas as marcas, pessoas e programas citados no jogo são paródias fictícias.
