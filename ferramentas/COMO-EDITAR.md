# Como editar o NEXUM RH em partes

O site publicado continua sendo o `index.html` (é ele que o GitHub Pages serve). Para editar com conforto, o código dele também está em partes, em `src/rh`:

- `src/rh/index.modelo.html`: o HTML com os estilos, e no lugar de cada bloco de código uma marca `/*@parte ...*/`.
- `src/rh/js/`: um arquivo por bloco de código, formatado (com quebra de linha e identação). O bloco principal, que tinha 1,1 MB, está dividido em vários arquivos na pasta `js/02-NEXUM/`, sempre cortado entre funções.
- `src/rh/PARTES.txt`: a lista das partes.

Os nomes curtos das variáveis (a, e, o...) continuam como estavam: o código original sem minificar não existe mais, então as partes são o mesmo código, só que legível.

## Preparar uma vez

    npm install

## Editar pelas partes

1. Mude o arquivo em `src/rh/js/...`.
2. `npm run montar` junta tudo e grava o `index.html` minificado.
3. `npm run testar` confere os cálculos de folha, férias, 13º, rescisão e banco de horas.
4. Publique os dois juntos (as partes e o `index.html`).

## Se alguém mexeu direto no index.html

`npm run conferir` diz se o `index.html` está igual às partes. Se não estiver porque alguém mudou o `index.html` direto (por exemplo um script de correção), rode `npm run dividir` para gerar as partes de novo a partir dele.

Os arquivos que terminam em `.cru.js` foram escritos à mão e entram como estão, sem minificar.

## Novidades automáticas para os clientes

Ao publicar um recurso que serve aos clientes (NEXUM RH, Portal do Colaborador ou Recrutamento), acrescente a novidade no mesmo envio:

```
node ferramentas/novidade.mjs --sistema rh --titulo "Título curto" --texto "O que mudou, em linguagem simples."
```

Ela entra no novidades.json, aparece no Painel do Dono > Novidades > Automáticas e numa janela para os clientes do sistema escolhido. Sem emojis e sem nada interno da NEXUM. O GitHub confere o arquivo a cada envio (`node ferramentas/novidade.mjs --conferir`).
