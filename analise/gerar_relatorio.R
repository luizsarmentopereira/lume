#!/usr/bin/env Rscript
# Gera o relatório estatístico em HTML a partir do CSV exportado em Prontuário > Indicadores.
#
# Uso:
#   Rscript analise/gerar_relatorio.R caminho/do/arquivo.csv [todas|unidade-1|unidade-2] [--ficticio]
#
# Requisitos: R 4.x com os pacotes survival, ggplot2, rmarkdown e knitr (e o pandoc).
#   install.packages(c("ggplot2", "rmarkdown", "knitr"))   # survival já vem com o R

invisible(suppressWarnings(Sys.setlocale("LC_ALL", "C.UTF-8")))  # acentos corretos no Linux/Mac
args <- commandArgs(trailingOnly = TRUE)
if (length(args) < 1) stop("Informe o arquivo CSV exportado do sistema.")
arquivo <- normalizePath(args[1])
unidade <- if (length(args) >= 2 && !startsWith(args[2], "--")) args[2] else "todas"
ficticio <- "--ficticio" %in% args

pasta <- dirname(normalizePath(sub("--file=", "", grep("--file=", commandArgs(FALSE), value = TRUE))))
saida <- file.path(pasta, "saida")
dir.create(saida, showWarnings = FALSE)
nome <- sprintf("relatorio-%s-%s.html", unidade, format(Sys.Date(), "%Y-%m-%d"))

rmarkdown::render(
  file.path(pasta, "relatorio.Rmd"),
  output_file = nome, output_dir = saida, quiet = TRUE,
  params = list(
    arquivo = arquivo, unidade = unidade, ficticio = ficticio,
    subtitulo = switch(unidade, "unidade-1" = "Unidade 1", "unidade-2" = "Unidade 2", "Todas as unidades")
  )
)
cat("Relatório gerado:", file.path(saida, nome), "\n")
