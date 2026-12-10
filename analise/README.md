# Análise estatística em R

Gera um relatório HTML com análises que vão além do painel **Prontuário › Indicadores**:

- Tempo até cicatrizar (Kaplan-Meier) por tipo de ferida e por unidade, com teste log-rank
- Modelo de Cox: o que acelera ou atrasa a cicatrização (tipo de ferida, idade, área inicial, HbA1c > 9%, tabagismo, unidade)
- Regra das 4 semanas: a redução de 40% da área prevê cicatrização em 12 semanas? (sensibilidade, especificidade, regressão logística)
- Evolução do escore PUSH por tipo de ferida

Exemplo com os dados fictícios: `exemplo-relatorio-ficticio.html`.

## Como usar

1. No sistema, entre como administrador e abra **Indicadores**. Escolha o ambiente (todas, Unidade 1 ou Unidade 2) e clique em **Exportar dados (CSV)**. Os pacientes vêm só como código, sem nome, CPF ou contato. A exportação fica registrada na auditoria.
2. Salve o arquivo em `analise/dados/` (essa pasta não vai para o GitHub).
3. Rode:

```bash
Rscript analise/gerar_relatorio.R analise/dados/lume-dados-analise-todas-2026-12-10.csv
```

Opções: um segundo argumento `unidade-1` ou `unidade-2` filtra uma unidade; `--ficticio` adiciona o aviso de dados de demonstração.
O relatório sai em `analise/saida/`.

## Instalação (uma vez)

- R 4.x: https://cran.r-project.org (ou RStudio)
- Pacotes: `install.packages(c("ggplot2", "rmarkdown", "knitr"))` (o `survival` já vem com o R)
- Pandoc: já vem com o RStudio; sem RStudio, https://pandoc.org

## Por que fora do site

A hospedagem atual (Hostinger, plano compartilhado) roda Node.js, mas não roda R. Por isso o painel de Indicadores no site é feito em SQL, e o R roda no computador de quem faz a análise, a partir do CSV. Se no futuro a clínica tiver um servidor próprio (VPS), dá para agendar o relatório para ser gerado automaticamente todo mês.
