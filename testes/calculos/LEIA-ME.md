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

## Horistas e DSR de um sexto

`node testes/calculos/testar-horistas.mjs index.html` roda as contas do `index.html` junto com o módulo `modulos/rh-dsr-horista-20dez.js` e confere os casos de `casos-horistas.json` (Portaria MTE 2.041/2026, arts. 10 a 12): horas normais e repouso de um sexto do horista, feriado pela jornada do dia, falta que tira o repouso da semana (também quando a semana começa no mês anterior), reflexo de um sexto das horas extras e dezembro de 2026 com as duas regras. `npm run testar` roda os dois arquivos de teste.

Escolhas que o contador pode querer conferir:

1. Feriado do horista em dia de trabalho da escala é pago pela jornada normal daquele dia (Lei 605/1949, art. 7º, b). Se trabalhar no feriado, as horas entram também como extra de 100% (Súmula 146 do TST).
2. Na semana com falta sem motivo, o mensalista perde o repouso (salário ÷ 30), mas o reflexo das horas extras daquela semana continua pago. A portaria fala em "valor único" do repouso; manter o reflexo é a leitura mais favorável ao funcionário.
