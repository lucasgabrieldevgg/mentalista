# Mentalista (Mentalist)

Treinador de mentalista: missões diárias pra aprender a observar, ler comportamento e pensar como investigador, com programa de 12 semanas, diário de leitura com coaching de IA, desafios de cena, casos, escola e glossário.
App web em `index.html`, publicado no GitHub Pages; o dossiê científico consulta OpenAlex e Wikipedia e cita as fontes, e o progresso fica no navegador.
Testar: `npm ci && npm test` (suíte com jsdom).
Identidade: dossiê noir âmbar sobre quase-preto, Spectral + Special Elite, logo SVG do olho em `assets/logo.svg`. UI em português de propósito — público brasileiro adulto/jovem que treina observação; nome "Mentalista" mantido (curto, memorável, é o título que o programa promete). Cuidado: `index.html` embute JPEGs em base64 — edite cirurgicamente e nunca reescreva essas linhas.

# Regras de design
- Nada de gradiente roxo/azul genérico; use cores sólidas com contraste de verdade.
- Nada de fonte padrão sem graça; escolha uma fonte com personalidade pros títulos.
- Nada de hero centralizado com título genérico; layout assimétrico, texto à esquerda.
- Nada de emoji como ícone; use formas, linhas ou SVG simples.
- Nada de cards todos iguais em fileira; varie tamanhos e espaçamentos.
