# Testes dos cálculos

`node testes/calculos/testar-calculos.mjs index.html` tira do `index.html` as funções de cálculo (INSS, IRRF, folha, férias, 13º, rescisão, banco de horas) e roda os casos de `casos-calculo.json`.

Os valores esperados foram calculados à mão pela lei, com as tabelas de 2026, e a conta de cada caso está escrita no próprio arquivo. Peça ao contador para conferir os casos: depois de conferidos, eles viram a referência, e qualquer mudança no código que altere um valor faz o teste falhar.

## Diferenças conhecidas

Dois casos mostram um erro no IRRF de quem paga pensão alimentícia:

1. O sistema tira a pensão do salário antes de medir a redução da Lei 15.270/2025. Quem ganha 6.000 e paga 1.000 de pensão fica com IRRF zero, mas pela lei a redução é medida sobre o rendimento de 6.000 e o imposto é 125,42.
2. Quando o desconto simplificado é maior, o sistema usa o simplificado e ainda tira a pensão. Pela lei, ou se usam as deduções legais (INSS, dependentes e pensão), ou só o simplificado.

A correção está pronta (corrigir-irrf-pensao.py na pasta de entrega), mas não foi aplicada: mexe no imposto da folha, então espera o contador confirmar.

## Para adicionar um caso

Copie um caso parecido no `casos-calculo.json`, mude os dados e o esperado, e escreva a conta em "conta".
