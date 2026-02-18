♟️ Chess vs AI

Um jogo de xadrez com Inteligência Artificial desenvolvido com Next.js e chess.js, com foco em regras completas, heurística de decisão e experiência do usuário.

🔗 Demo: https://chess-vs-ai-psi.vercel.app/
💻 Repositório: https://github.com/AlexsandraDunphy/chess-vs-ai

🚀 Tecnologias Utilizadas

Next.js

React

TypeScript

chess.js (validação completa das regras)

react-chessboard

Tailwind CSS

Vercel (deploy)

🎮 Funcionalidades

✅ Validação completa das regras do xadrez

✅ IA com múltiplos níveis de dificuldade

✅ Heurística baseada em:

Material das peças

Situação de cheque

Risco de perda de peça

✅ Histórico de jogadas

✅ Exportação de partidas em PGN

✅ Interface responsiva

✅ Botão de desfazer jogadas

✅ Deploy contínuo

🧠 Lógica da IA

A IA foi implementada com três níveis:

Fácil – movimentos aleatórios válidos

Médio – prioriza capturas

Difícil – heurística simples baseada em:

Avaliação de material

Penalização por possíveis capturas do oponente

Bônus por cheque

A avaliação de material utiliza valores clássicos:

| Peça   | Valor |
| ------ | ----- |
| Peão   | 1     |
| Cavalo | 3     |
| Bispo  | 3     |
| Torre  | 5     |
| Rainha | 9     |

🖥️ Como rodar localmente

# Clonar repositório
git clone https://github.com/AlexsandraDunphy/chess-vs-ai.git

# Entrar na pasta
cd chess-vs-ai

# Instalar dependências
npm install

# Rodar projeto
npm run dev

Abra no navegador:
http://localhost:3000

🎯 Objetivo do Projeto

Este projeto foi desenvolvido para aprofundar conhecimentos em:

Modelagem de regras complexas de negócio

Manipulação de estado em aplicações React

Implementação de lógica heurística

Experiência do usuário

Deploy e versionamento

📌 Próximas melhorias (roadmap)

 Escolher lado (brancas ou pretas)

 Destaque da última jogada

 Indicador visual de capturas

 Melhor heurística de avaliação

 Modo multiplayer

 👩‍💻 Autora

Alexsandra Dunphy
🔗 https://github.com/AlexsandraDunphy