# CALC/86 — Calculadora de Operações Complexas e Científicas

Projeto acadêmico desenvolvido em grupo. Aplicação **web front-end pura**
(HTML, CSS e JavaScript), **sem qualquer dependência de backend** — todo o
processamento de expressões matemáticas acontece no navegador do usuário.

## Tema

**2. Calculadora de operações complexas e científicas.**

## Visão geral

O CALC/86 é uma calculadora científica que resolve expressões matemáticas
completas (com precedência de operadores e parênteses), não apenas operações
isoladas. O histórico de cálculos é exibido em uma **fita de papel**, no
estilo das antigas somadoras mecânicas de escritório.

## Funcionalidades

- Operações básicas: adição, subtração, multiplicação, divisão e módulo (`%`)
- Potenciação (`^`) e radiciação (`√`, raiz cúbica)
- Funções trigonométricas diretas e inversas: `sin`, `cos`, `tan`, `sin⁻¹`,
  `cos⁻¹`, `tan⁻¹`, com alternância entre **graus** e **radianos**
- Logaritmo natural (`ln`) e logaritmo na base 10 (`log`)
- Exponenciação de base `e` (`eˣ`) e constantes `π` e `e`
- Fatorial (`n!`)
- Parênteses e **multiplicação implícita** (ex.: `2(3+4)`, `3π`)
- Avaliação de expressões completas respeitando a precedência matemática
  (não é uma calculadora "passo a passo" limitada a uma operação por vez)
- Memória: `MC`, `MR`, `M+`, `M−`
- Fita de histórico com todos os cálculos realizados na sessão
- Suporte a teclado físico (números, operadores, `Enter`, `Backspace`, `Esc`)
- Tratamento de erros (divisão por zero, domínio inválido de funções, etc.)
- Layout responsivo

## Tecnologias

- HTML5
- CSS3 (sem frameworks)
- JavaScript puro (**vanilla JS**, sem bibliotecas externas de lógica)
- Parser de expressões implementado do zero (recursive-descent parser),
  sem uso de `eval()`

Não há backend, banco de dados ou build step: o projeto roda inteiramente
no navegador.

## Estrutura do repositório

```
calculadora-cientifica/
├── index.html          # estrutura da página e dos botões
├── css/
│   └── style.css        # identidade visual e responsividade
├── js/
│   └── script.js         # parser de expressões e lógica da interface
└── README.md
```

## Como executar

Não é necessário instalar nada. Basta abrir o arquivo `index.html`
diretamente no navegador, ou publicar a pasta como site estático
(por exemplo, via **GitHub Pages**):

1. Suba este repositório no GitHub como público.
2. Em *Settings → Pages*, selecione a branch principal e a pasta raiz.
3. O GitHub Pages publicará o site automaticamente em uma URL pública.

## Como usar a calculadora

Digite a expressão diretamente (pelos botões ou pelo teclado) e pressione
`=` (ou `Enter`). Exemplos de expressões válidas:

```
sin(30) + cos(60)
2^10 / 4!
ln(e^3)
sqrt(2) * pi
(3 + 4) * 2(5 - 1)
```

Use o interruptor **DEG / RAD** no cabeçalho para escolher a unidade
angular usada pelas funções trigonométricas.

## Integrantes do grupo

- [Nome do integrante 1]
- [Nome do integrante 2]
- [Nome do integrante 3]

## Licença

Projeto acadêmico de uso educacional.