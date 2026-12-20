const CURSO_CAT = [ {
    id: "rh-dash",
    mod: "rh",
    titulo: "Painel inicial",
    serve: "A primeira tela depois do login. Mostra, num lugar só, o que precisa da sua atenção hoje.",
    dur: 193.2,
    v: "ab768a1b"
}, {
    id: "rh-dono",
    mod: "rh",
    titulo: "Painel do dono no celular",
    serve: "Um resumo feito para a tela do celular: quem está trabalhando, quem faltou, o que espera por você e o dinheiro do mês. No celular, ele abre sozinho; no computador, fica no botão no alto da tela.",
    dur: 81.9,
    v: "ff8e44d7"
}, {
    id: "rh-alertas",
    mod: "rh",
    titulo: "Alerta antes do problema",
    serve: "O NEXUM avisa antes da infração acontecer: hora extra além do limite, falta de intervalo, dias seguidos sem folga e domingos em sequência.",
    dur: 60.8,
    v: "e2b08351"
}, {
    id: "rh-colab",
    mod: "rh",
    titulo: "Funcionários",
    serve: "O cadastro de toda a equipe. Daqui saem o ponto, a folha, os documentos e o acesso ao portal.",
    dur: 79.1,
    v: "ddc9fcb0"
}, {
    id: "rh-colab-novo",
    mod: "rh",
    titulo: "Cadastrar um funcionário",
    serve: "Preencha os dados uma vez. Eles vão automaticamente para contratos, holerites e eSocial.",
    dur: 196.4,
    v: "d31db127"
}, {
    id: "rh-lojas",
    mod: "rh",
    titulo: "Lojas e localização",
    serve: "Cadastre as lojas com o endereço e a localização no mapa, para o ponto conferir se o funcionário está na loja dele.",
    dur: 47.1,
    v: "6a0af2ef"
}, {
    id: "rh-loja-nova",
    mod: "rh",
    titulo: "Cadastrar uma loja",
    serve: "Nome, endereço, cidade e a localização no mapa, pelo endereço ou estando na loja.",
    dur: 53.2,
    v: "53045256"
}, {
    id: "rh-foto-doc",
    mod: "rh",
    titulo: "Cadastro pela foto do documento",
    serve: "Tire a foto do RG, da CNH ou da carteira de trabalho e a IA preenche a ficha. Funciona no cadastro e na Admissão.",
    dur: 74.2,
    v: "2181f652"
}, {
    id: "rh-promover",
    mod: "rh",
    titulo: "Promover um funcionário",
    serve: "Novo cargo, novo salário e o termo aditivo para assinatura, direto da ficha do funcionário.",
    dur: 49.2,
    v: "957f0bae"
}, {
    id: "rh-passos",
    mod: "rh",
    titulo: "Primeiros passos",
    serve: "Um guia flutuante mostra o que falta para deixar o sistema pronto, em qualquer tela.",
    dur: 43.4,
    v: "76298d21"
}, {
    id: "rh-portal",
    mod: "rh",
    titulo: "Central do Portal do Colaborador",
    serve: "Caixa de entrada, números e abas do portal numa tela só: pedidos, atendimentos, chat, documentos, pesquisas e acessos.",
    dur: 128.6,
    v: "6dd253f2"
}, {
    id: "rh-bio",
    mod: "rh",
    titulo: "Ponto biométrico com IA",
    serve: "O ponto por reconhecimento facial com prova de vida. A IA confere o rosto e avisa quando algo parece errado.",
    dur: 148.8,
    v: "73ac3cbe"
}, {
    id: "rh-tempo",
    mod: "rh",
    titulo: "Painel em tempo real",
    serve: "Quem está na loja agora, quem atrasou e quem ainda não chegou, atualizado a cada marcação.",
    dur: 86,
    v: "5d5f6b61"
}, {
    id: "rh-ponto",
    mod: "rh",
    titulo: "Cartão ponto",
    serve: "As marcações de cada dia e o espelho do mês, com as horas trabalhadas já calculadas.",
    dur: 51,
    v: "698abbec"
}, {
    id: "rh-escala",
    mod: "rh",
    titulo: "Escala do mês",
    serve: "A escala do mês inteiro de todos os funcionários, com folgas, feriados e férias, numa tela só.",
    dur: 59.9,
    v: "6970bc96"
}, {
    id: "rh-bh",
    mod: "rh",
    titulo: "Banco de horas",
    serve: "O saldo de horas de cada funcionário, calculado a partir do ponto e da escala.",
    dur: 64.8,
    v: "8d8fbd13"
}, {
    id: "rh-sug-folga",
    mod: "rh",
    titulo: "Sugestões para zerar o banco de horas",
    serve: "Quem tem 4 horas ou mais de saldo aparece com os melhores dias para folgar: os dias em que a loja tem mais gente para cobrir.",
    dur: 50.4,
    v: "a429cb17"
}, {
    id: "rh-atest",
    mod: "rh",
    titulo: "Atestados",
    serve: "Os atestados médicos da equipe. Os dias de atestado não contam como falta no ponto.",
    dur: 43,
    v: "1aa7b1bf"
}, {
    id: "rh-desfazer",
    mod: "rh",
    titulo: "Botão Desfazer",
    serve: "Excluiu algo sem querer? Em qualquer tela, aparece por 10 segundos a opção de desfazer.",
    dur: 34.2,
    v: "6b8a521f"
}, {
    id: "rh-ferias",
    mod: "rh",
    titulo: "Férias",
    serve: "O controle dos períodos de férias e os documentos de cada saída.",
    dur: 67.2,
    v: "c1b10b9e"
}, {
    id: "rh-folha-vazia",
    mod: "rh",
    titulo: "Gerar a folha do mês",
    serve: "O holerite é feito a partir dos salários e do ponto. Comece escolhendo o mês.",
    dur: 50.4,
    v: "cedf5ac6"
}, {
    id: "rh-folha",
    mod: "rh",
    titulo: "Holerite e fechamento",
    serve: "Depois de gerada, a folha é conferida, fechada e publicada no portal para cada funcionário assinar.",
    dur: 89.4,
    v: "7c6b91c1"
}, {
    id: "rh-fech-auto",
    mod: "rh",
    titulo: "Fechamento do mês em 1 clique",
    serve: 'Em Holerite, "Fechamento do mês" abre o passo a passo. O fechamento automático faz tudo de uma vez.',
    dur: 57,
    v: "3cad0569"
}, {
    id: "rh-fech-fim",
    mod: "rh",
    titulo: "Resultado do fechamento",
    serve: "O resumo do que foi feito, no fim do fechamento automático.",
    dur: 36.7,
    v: "05bcc93d"
}, {
    id: "rh-contador-auto",
    mod: "rh",
    titulo: "Entrega automática ao contador",
    serve: 'Em Holerite, "Enviar ao contador", você liga a entrega automática. Ao fechar a folha, o mês vai para o Painel do contador.',
    dur: 69.7,
    v: "29930f75"
}, {
    id: "rh-adiant",
    mod: "rh",
    titulo: "Vale pelo portal, adiantamento e comissões",
    serve: "Libere ou bloqueie o vale pelo portal e escolha o dia do adiantamento ou das comissões.",
    dur: 55.8,
    v: "77086681"
}, {
    id: "rh-chat",
    mod: "rh",
    titulo: "Chat com os funcionários",
    serve: "Conversas com cada funcionário, que responde pelo portal no celular. Fica em Portal do Colaborador, aba Chat.",
    dur: 67.8,
    v: "5bc04132"
}, {
    id: "rh-com",
    mod: "rh",
    titulo: "Comunicados",
    serve: "Avisos para toda a equipe, como inventário, reunião ou mudança de horário.",
    dur: 42.5,
    v: "d4830ee5"
}, {
    id: "rh-docs",
    mod: "rh",
    titulo: "Contratos e documentos",
    serve: "Contratos, termos e documentos com os dados da empresa e do funcionário já preenchidos.",
    dur: 72.2,
    v: "3c49fd93"
}, {
    id: "rh-contratos",
    mod: "rh",
    titulo: "Contratos jurídicos e quem assinou",
    serve: "Contratos e termos no padrão jurídico, e o quadro de quem já assinou e quem falta.",
    dur: 71.6,
    v: "c4493341"
}, {
    id: "rh-envio-todos",
    mod: "rh",
    titulo: "Enviar um documento para todos",
    serve: "O mesmo termo para a equipe inteira, cada um com os próprios dados, de uma vez.",
    dur: 35.5,
    v: "e4e07e9e"
}, {
    id: "rh-pacote",
    mod: "rh",
    titulo: "Pacote admissional",
    serve: "Todos os documentos da admissão de uma vez: contrato, LGPD, vale-transporte, adiantamento e mais.",
    dur: 57.5,
    v: "8ba693fc"
}, {
    id: "rh-convocacao",
    mod: "rh",
    titulo: "Convocação de escala e adicional noturno",
    serve: "O termo aditivo para mudar a escala (5x2, 6x1, 4x3 ou 12x36), com o adicional noturno calculado.",
    dur: 73.1,
    v: "7c203c44"
}, {
    id: "rh-adm",
    mod: "rh",
    titulo: "Admissão",
    serve: "O passo a passo para contratar: documentos, exame admissional e prazo do eSocial.",
    dur: 48.5,
    v: "17cdecbe"
}, {
    id: "rh-simulador",
    mod: "rh",
    titulo: "Simulador de contratação",
    serve: "Antes de contratar, veja quanto a pessoa custa por mês para a empresa. Abre pelo atalho do Painel ou pela Admissão.",
    dur: 58.2,
    v: "86a0456b"
}, {
    id: "rh-resc",
    mod: "rh",
    titulo: "Demissão",
    serve: "Cálculo da rescisão e os documentos do desligamento.",
    dur: 95.7,
    v: "9f9f23ae"
}, {
    id: "rh-config",
    mod: "rh",
    titulo: "Configurações",
    serve: "Os dados da empresa, as escalas, os feriados, quem tem acesso e o seu plano.",
    dur: 124.8,
    v: "30a3254b"
}, {
    id: "rh-feriados",
    mod: "rh",
    titulo: "Feriados do estado e da cidade",
    serve: 'Em Configurações, Escalas e feriados, o botão "Importar do estado e da cidade" traz os feriados locais de uma vez.',
    dur: 38.1,
    v: "f1855a9b"
}, {
    id: "rh-escdom",
    mod: "rh",
    titulo: "Escala de domingos e feriados",
    serve: "O rodízio de quem trabalha nos domingos e feriados, respeitando a folga a cada 3 domingos. Fica em Escala do mês, aba Domingos e feriados.",
    dur: 59.2,
    v: "056aa3f3"
}, {
    id: "rh-escdom-aplicar",
    mod: "rh",
    titulo: "Aplicar a escala no ponto",
    serve: "Ao aplicar, o sistema já calcula atrasos, faltas e banco de horas com a escala de domingo.",
    dur: 36.9,
    v: "100171a1"
}, {
    id: "rh-ia",
    mod: "rh",
    titulo: "Consultor CLT com IA",
    serve: "Tire dúvidas de legislação trabalhista com respostas que citam a lei.",
    dur: 46,
    v: "d4033586"
}, {
    id: "rh-relat",
    mod: "rh",
    titulo: "Relatórios",
    serve: "Relatórios prontos em PDF e os arquivos que o contador e a fiscalização pedem.",
    dur: 57.1,
    v: "59d41f3c"
}, {
    id: "rh-relatorio",
    mod: "rh",
    titulo: "Relatório do mês com o NEXUM",
    serve: "No começo de cada mês, o Painel mostra o resumo do mês anterior. O dono também recebe no celular.",
    dur: 33.1,
    v: "5c8c5174"
}, {
    id: "rh-custo",
    mod: "rh",
    titulo: "Custo da folha em tempo real",
    serve: "Quanto a folha do mês já está custando até hoje, com a previsão do mês e um alerta quando chegar perto do teto.",
    dur: 66.8,
    v: "349a1609"
}, {
    id: "rh-devolucao",
    mod: "rh",
    titulo: "Devolução no desligamento",
    serve: "Na rescisão, o que está com o funcionário (uniforme, celular, chaves, EPI) aparece para conferir, com termo de devolução.",
    dur: 63,
    v: "cecb24e1"
}, {
    id: "rh-hol-email",
    mod: "rh",
    titulo: "Holerite em PDF por e-mail",
    serve: "Mande o holerite do mês em PDF para o e-mail de cada funcionário, de um em um ou todos de uma vez.",
    dur: 39.2,
    v: "75deecba"
}, {
    id: "rh-avisos",
    mod: "rh",
    titulo: "Avisos por e-mail e WhatsApp",
    serve: "Os avisos do celular também chegam por e-mail e, se a empresa quiser, pelo WhatsApp do funcionário.",
    dur: 47.5,
    v: "cf68df89"
}, {
    id: "rh-acesso-email",
    mod: "rh",
    titulo: "Acesso ao portal por e-mail",
    serve: "Ao liberar o Portal do Colaborador, mande os dados de acesso direto para o e-mail do funcionário.",
    dur: 35.1,
    v: "5bdd9fab"
}, {
    id: "rh-emerg",
    mod: "rh",
    titulo: "Contato de emergência",
    serve: "Na ficha do funcionário aparece quem chamar numa emergência, com o botão de ligar.",
    dur: 33.3,
    v: "c60acbe7"
}, {
    id: "rh-trein",
    mod: "rh",
    titulo: "Busca, trilha e aulas novas no treinamento",
    serve: "Encontre o trecho certo de qualquer aula, veja só as aulas do seu cargo e saiba quando uma aula mudou. Fica em Configurações, aba Treinamento.",
    dur: 65.4,
    v: "76207416"
}, {
    id: "rh-agendado",
    mod: "rh",
    titulo: "Comunicado agendado",
    serve: "Escreva o comunicado agora e escolha o dia e a hora em que ele sai para a equipe.",
    dur: 45.6,
    v: "f2690b65"
}, {
    id: "rh-calendario",
    mod: "rh",
    titulo: "Calendário da equipe",
    serve: "Férias, atestados, folgas, domingos, exames, aniversários, feriados e prazos num calendário só, com filtros.",
    dur: 59,
    v: "572992b2"
}, {
    id: "rh-voz",
    mod: "rh",
    titulo: "Comando de voz",
    serve: "Fale o que quer fazer: o sistema entende, mostra o que vai fazer e só executa quando você confirma.",
    dur: 53.4,
    v: "650a7cd1"
}, {
    id: "rh-consulta",
    mod: "rh",
    titulo: "Consulta do funcionário pelo WhatsApp",
    serve: "O funcionário pergunta saldo de horas, holerite, férias e escala pelo WhatsApp e recebe a resposta na hora.",
    dur: 54.7,
    v: "8e84b0b8"
}, {
    id: "rh-desafio",
    mod: "rh",
    titulo: "Desafios práticos",
    serve: "Depois da aula, faça no sistema de verdade. Ele confere sozinho quando você termina.",
    dur: 48.4,
    v: "9135edb1"
}, {
    id: "rh-essencial",
    mod: "rh",
    titulo: "Plano Ponto Essencial",
    serve: "Para a empresa pequena que só precisa do ponto: cadastro, ponto pelo rosto, banco de horas, atestados, chat e holerite, por R$ 189 por mês (R$ 149 com o Plano Fidelidade).",
    dur: 49,
    v: "fc3cf21e"
}, {
    id: "portal-login",
    mod: "portal",
    titulo: "Entrar no portal",
    serve: "O funcionário entra pelo celular com o código da empresa, o CPF e a senha que o RH entregou.",
    dur: 44.3,
    v: "23fa26c6"
}, {
    id: "portal-inicio",
    mod: "portal",
    titulo: "Tela inicial",
    serve: "Um resumo do dia: o ponto, o que falta assinar e os avisos da empresa.",
    dur: 72.9,
    v: "95a78685"
}, {
    id: "portal-vale",
    mod: "portal",
    titulo: "Pedir vale pelo celular",
    serve: "Na tela inicial, o funcionário vê quanto pode pedir de vale no mês e pede em um toque.",
    dur: 36.7,
    v: "c599ed36"
}, {
    id: "portal-ponto",
    mod: "portal",
    titulo: "Bater o ponto",
    serve: "O ponto pelo celular, com confirmação do rosto e da localização.",
    dur: 56.6,
    v: "519499c8"
}, {
    id: "portal-ponto-offline",
    mod: "portal",
    titulo: "Ponto sem internet",
    serve: "O portal guarda no celular o reconhecimento do rosto e os dados do funcionário. Se a internet cair, o ponto continua funcionando.",
    dur: 46.2,
    v: "344a7bd5"
}, {
    id: "portal-escala",
    mod: "portal",
    titulo: "Minha escala",
    serve: "Os dias e horários de trabalho das próximas semanas.",
    dur: 30.6,
    v: "e3477c55"
}, {
    id: "portal-mural",
    mod: "portal",
    titulo: "Mural de trocas",
    serve: "Precisa de um dia? O funcionário anuncia no mural e os colegas da mesma loja se oferecem.",
    dur: 37.8,
    v: "696ff2d6"
}, {
    id: "portal-espelho",
    mod: "portal",
    titulo: "Espelho de ponto",
    serve: "Todas as batidas do mês. No fim do mês, o funcionário confere e assina.",
    dur: 24.5,
    v: "24063514"
}, {
    id: "portal-bh",
    mod: "portal",
    titulo: "Banco de horas",
    serve: "O saldo de horas do funcionário, igual ao que o RH vê.",
    dur: 24.4,
    v: "5c567272"
}, {
    id: "portal-holerites",
    mod: "portal",
    titulo: "Holerites",
    serve: "O holerite de cada mês, com assinatura pelo celular.",
    dur: 36.3,
    v: "a2a20632"
}, {
    id: "portal-holerite-comp",
    mod: "portal",
    titulo: "Holerite comparado com o mês anterior",
    serve: "Em Holerites, o funcionário vê o que mudou de um mês para o outro, linha por linha.",
    dur: 32.4,
    v: "e8c9f988"
}, {
    id: "portal-holerite-audio",
    mod: "portal",
    titulo: "Holerite explicado em áudio",
    serve: "O funcionário ouve o resumo do próprio holerite: salário, descontos e o valor que recebe.",
    dur: 31,
    v: "2d7471b8"
}, {
    id: "portal-ferias",
    mod: "portal",
    titulo: "Férias",
    serve: "O saldo de férias e o pedido de datas.",
    dur: 25.9,
    v: "0bc8feb5"
}, {
    id: "portal-docs",
    mod: "portal",
    titulo: "Documentos",
    serve: "Contratos, termos e acordos enviados pelo RH para assinatura.",
    dur: 24.8,
    v: "e5cb3b82"
}, {
    id: "portal-solic",
    mod: "portal",
    titulo: "Solicitações",
    serve: "Pedidos ao RH: ajuste de ponto, folga, adiantamento e outros.",
    dur: 32.4,
    v: "31fcc8c3"
}, {
    id: "portal-chat",
    mod: "portal",
    titulo: "Chat com o RH",
    serve: "Conversa direta com o RH, sem misturar com o WhatsApp pessoal.",
    dur: 26.4,
    v: "3fa50903"
}, {
    id: "portal-perfil",
    mod: "portal",
    titulo: "Meu perfil",
    serve: "Os dados do funcionário, o cadastro do rosto e os direitos da LGPD.",
    dur: 70.1,
    v: "01ba8f8c"
}, {
    id: "portal-mais",
    mod: "portal",
    titulo: "Menu completo",
    serve: 'O botão "Mais" abre todas as opções do portal, organizadas por assunto.',
    dur: 50,
    v: "53aacb88"
}, {
    id: "portal-emerg",
    mod: "portal",
    titulo: "Contato de emergência",
    serve: "O funcionário cadastra quem a empresa deve chamar numa emergência. Só o RH vê.",
    dur: 35.4,
    v: "378ac444"
}, {
    id: "rh-comport",
    mod: "rh",
    titulo: "Perfil comportamental",
    serve: "Mande o questionário de comportamento para quem está na admissão e para quem já trabalha, e veja a análise da inteligência artificial.",
    dur: 72.2,
    v: "5561337b"
}, {
    id: "rh-comport-res",
    mod: "rh",
    titulo: "Análise do perfil comportamental",
    serve: "Entenda a nota da IA, as barras de cada competência, os pontos fortes e o que conversar no feedback.",
    dur: 58.2,
    v: "efb43dbf"
}, {
    id: "rh-exp",
    mod: "rh",
    titulo: "Avaliação da experiência",
    serve: "O gerente avalia o funcionário aos 30, 60 e 90 dias por um link, e o sistema diz se compensa continuar.",
    dur: 60.2,
    v: "b16edace"
}, {
    id: "rh-exp-ver",
    mod: "rh",
    titulo: "Decidir depois da avaliação",
    serve: "Veja o relatório do gerente e decida: prorrogar, efetivar ou encerrar no fim do prazo.",
    dur: 45.5,
    v: "d1da6c17"
}, {
    id: "rh-qrloja",
    mod: "rh",
    titulo: "QR da loja e totem que fala",
    serve: "Ligue o ponto com o QR da loja, que muda a cada 20 segundos, e a voz de confirmação do totem.",
    dur: 51.8,
    v: "d46d3c0e"
}, {
    id: "rh-qrtela",
    mod: "rh",
    titulo: "A tela do QR da loja",
    serve: "Veja como funciona a tela que mostra o QR da loja para a equipe bater o ponto.",
    dur: 37.2,
    v: "2652bd34"
}, {
    id: "rh-pontualidade",
    mod: "rh",
    titulo: "Pontualidade da semana e quem cobre outra loja",
    serve: "No Cartão Ponto, veja quem está no horário na semana e quem bateu o ponto em outra loja.",
    dur: 41.1,
    v: "7922d77d"
}, {
    id: "rh-acertou",
    mod: "rh",
    titulo: "A IA acertou? Questionário e experiência",
    serve: "Compare o que o questionário comportamental previu com a avaliação dos 45 e 90 dias.",
    dur: 48,
    v: "a38e3c2f"
}, {
    id: "rh-termometro",
    mod: "rh",
    titulo: "Termômetro do mês",
    serve: "Uma pergunta só, anônima, todo mês: veja como está o clima da equipe e se ele melhorou ou piorou.",
    dur: 48,
    v: "29b308a9"
}, {
    id: "rh-donowhats",
    mod: "rh",
    titulo: "O dono pergunta pelo WhatsApp",
    serve: "Cadastre o WhatsApp do dono para perguntar quem faltou, quem está trabalhando, pedidos e folha.",
    dur: 41,
    v: "b1d00ff9"
}, {
    id: "rh-totens",
    mod: "rh",
    titulo: "Totens de ponto",
    serve: "Um lugar só para abrir o totem de biometria facial ou o totem de código de barras no celular ou tablet da loja.",
    dur: 72.4,
    v: "584b904c"
}, {
    id: "rh-crachas",
    mod: "rh",
    titulo: "Crachás com código de barras",
    serve: "Imprima o crachá de cada funcionário com o código de barras para bater o ponto no totem da loja.",
    dur: 49.1,
    v: "33f320fa"
}, {
    id: "rh-bipagem",
    mod: "rh",
    titulo: "Leitor de bipagem",
    serve: "Bata o ponto com um leitor de código de barras USB, igual ao do caixa, lendo a carteirinha ou o crachá.",
    dur: 54.3,
    v: "fc0e8146"
}, {
    id: "rh-ponto-codigo",
    mod: "rh",
    titulo: "Batidas pelo código de barras no Cartão Ponto",
    serve: "Veja no Cartão Ponto quais batidas vieram da carteirinha ou do crachá.",
    dur: 28.4,
    v: "9ddf8124"
}, {
    id: "rh-afd",
    mod: "rh",
    titulo: "Importar arquivo do relógio (AFD)",
    serve: "Traga para o NEXUM as batidas de um relógio de ponto que gera o arquivo AFD.",
    dur: 37.6,
    v: "ed2635af"
}, {
    id: "rh-pdi",
    mod: "rh",
    titulo: "PDI: plano de desenvolvimento",
    serve: "Monte o plano de desenvolvimento de cada funcionário, com objetivos, prazos e acompanhamento pelo Portal.",
    dur: 37.4,
    v: "4fefd386"
}, {
    id: "rh-pdi-editar",
    mod: "rh",
    titulo: "Criar o PDI com ajuda da IA",
    serve: "Escreva os objetivos do plano ou peça uma sugestão para a inteligência artificial a partir da avaliação de desempenho.",
    dur: 59.4,
    v: "b2c42ff1"
}, {
    id: "rh-9box",
    mod: "rh",
    titulo: "Matriz 9Box",
    serve: "Veja quem está pronto para ser promovido e quem precisa de apoio, cruzando desempenho e potencial.",
    dur: 49.2,
    v: "ab453d11"
}, {
    id: "rh-conversas",
    mod: "rh",
    titulo: "Conversas 1:1",
    serve: "Registre as conversas individuais do gestor com cada funcionário e acompanhe quem está há muito tempo sem conversa.",
    dur: 35.4,
    v: "c8946cdc"
}, {
    id: "rh-conversa-nova",
    mod: "rh",
    titulo: "Registrar uma conversa 1:1",
    serve: "Anote como a pessoa está, os elogios, os pontos de atenção e os combinados. O funcionário confirma pelo Portal.",
    dur: 39.3,
    v: "276ba0ad"
}, {
    id: "rh-cargos",
    mod: "rh",
    titulo: "Cargos e salários",
    serve: "Cadastre a faixa salarial de cada cargo e veja quem ganha abaixo do mínimo ou acima do máximo.",
    dur: 41.2,
    v: "65bf8728"
}, {
    id: "rh-quadro",
    mod: "rh",
    titulo: "Quadro planejado",
    serve: "Defina quantas pessoas cada loja deve ter em cada cargo e veja as vagas abertas e o custo para completar.",
    dur: 43.4,
    v: "87781bb8"
}, {
    id: "rh-check",
    mod: "rh",
    titulo: "Checklist das lojas",
    serve: "Acompanhe a abertura, o fechamento e a visita do supervisor de cada loja, feitos pelo gerente no Portal, com fotos.",
    dur: 44.7,
    v: "8b3c5606"
}, {
    id: "rh-turnos",
    mod: "rh",
    titulo: "Turnos vagos",
    serve: "Ofereça aos colegas os turnos em que a loja está abaixo do mínimo de pessoas e confirme quem vai cobrir.",
    dur: 40.8,
    v: "9f76660e"
}, {
    id: "rh-reemb",
    mod: "rh",
    titulo: "Reembolsos",
    serve: "Receba os pedidos de reembolso dos funcionários com a foto do recibo e pague na folha ou por PIX.",
    dur: 38.6,
    v: "692091fd"
}, {
    id: "rh-ferias-col",
    mod: "rh",
    titulo: "Férias coletivas",
    serve: "Lance férias para uma loja, um setor ou a empresa inteira de uma vez, com o aviso e os documentos.",
    dur: 42.2,
    v: "0b711d8e"
}, {
    id: "portal-batida",
    mod: "portal",
    titulo: "O que aparece depois de bater o ponto",
    serve: "Depois de cada batida, o portal mostra a previsão de saída, a volta do intervalo e o banco de horas.",
    dur: 41.4,
    v: "2c9f2b7b"
}, {
    id: "portal-trava",
    mod: "portal",
    titulo: "Aviso do intervalo e do descanso",
    serve: "O portal avisa antes de você voltar cedo do almoço ou entrar sem as 11 horas de descanso.",
    dur: 44.7,
    v: "6a32f403"
}, {
    id: "portal-selo",
    mod: "portal",
    titulo: "Selo de pontualidade e rosto atualizado",
    serve: "Veja a sua pontualidade da semana e atualize a foto do rosto quando o reconhecimento tiver dificuldade.",
    dur: 37.3,
    v: "f3b837ed"
}, {
    id: "portal-carteira-cb",
    mod: "portal",
    titulo: "Bater o ponto pela carteirinha",
    serve: "Mostre o código de barras da carteirinha no leitor da loja para bater o ponto.",
    dur: 38.9,
    v: "9d8f4ca4"
}, {
    id: "portal-turno",
    mod: "portal",
    titulo: "Turno vago e contagem das férias",
    serve: "Responda às ofertas de turno vago e acompanhe quanto falta para as suas férias.",
    dur: 40.2,
    v: "8a47f29d"
}, {
    id: "portal-desenv",
    mod: "portal",
    titulo: "Meu desenvolvimento",
    serve: "Veja o seu plano de desenvolvimento, marque o quanto já fez e confirme as conversas com o gestor.",
    dur: 35.4,
    v: "d42405fa"
}, {
    id: "portal-reemb",
    mod: "portal",
    titulo: "Pedir reembolso",
    serve: "Peça o reembolso de uma despesa que você pagou pela empresa, com a foto do recibo.",
    dur: 41,
    v: "96a21ce2"
}, {
    id: "portal-dinheiro",
    mod: "portal",
    titulo: "Meu dinheiro",
    serve: "Tudo o que você tem para receber numa tela: o salário, o dia em que cai e o que está guardado.",
    dur: 38.7,
    v: "f07c40e3"
}, {
    id: "portal-checkl",
    mod: "portal",
    titulo: "Checklist da loja (gerente)",
    serve: "O gerente faz a abertura, o fechamento e a visita do supervisor pelo celular, com fotos.",
    dur: 43,
    v: "a29ed2d3"
}, {
    id: "pay-entrar",
    mod: "pay",
    titulo: "Entrar no NEXUM PAY",
    serve: "O NEXUM PAY é onde a empresa paga e acompanha a assinatura do NEXUM. Veja como entrar.",
    dur: 44.8,
    v: "ae4e3482"
}, {
    id: "pay-inicio",
    mod: "pay",
    titulo: "A tela inicial do NEXUM PAY",
    serve: "Veja até quando o acesso está liberado, o que está em aberto e as próximas datas.",
    dur: 57,
    v: "ab007cd6"
}, {
    id: "pay-pagar",
    mod: "pay",
    titulo: "Pagar uma mensalidade",
    serve: "Pague por PIX, cartão de crédito, boleto ou carnê, e use um cupom de desconto.",
    dur: 49.1,
    v: "b5967830"
}, {
    id: "pay-contestar",
    mod: "pay",
    titulo: "Contestar uma cobrança",
    serve: "Algo errado na fatura? Conte para a NEXUM direto da tela de pagamento.",
    dur: 31.4,
    v: "fa389971"
}, {
    id: "pay-saldo",
    mod: "pay",
    titulo: "Saldo NEXUM",
    serve: "Coloque dinheiro antes e deixe as mensalidades saírem do saldo, com bônus.",
    dur: 33,
    v: "903e7902"
}, {
    id: "pay-extrato",
    mod: "pay",
    titulo: "Extrato do Saldo e pagamento no vencimento",
    serve: "Acompanhe o que entrou e saiu do Saldo NEXUM e deixe a mensalidade sair sozinha.",
    dur: 34.5,
    v: "a860d969"
}, {
    id: "pay-automatico",
    mod: "pay",
    titulo: "Pagamento automático",
    serve: "Ligue o PIX Automático ou o débito no cartão e a mensalidade é paga sozinha todo mês.",
    dur: 34.4,
    v: "4b543eb6"
}, {
    id: "pay-varios",
    mod: "pay",
    titulo: "Pagar vários meses com desconto",
    serve: "Pague 3, 6 ou 12 meses de uma vez e ganhe desconto.",
    dur: 30.5,
    v: "1bde7f43"
}, {
    id: "pay-negociar",
    mod: "pay",
    titulo: "Negociar uma cobrança atrasada",
    serve: "Peça para parcelar o que está em atraso.",
    dur: 27.5,
    v: "490df82b"
}, {
    id: "pay-empresas",
    mod: "pay",
    titulo: "Várias empresas numa conta",
    serve: "Quem cuida de mais de uma empresa paga tudo pelo mesmo login.",
    dur: 28.2,
    v: "063921c2"
}, {
    id: "pay-plano",
    mod: "pay",
    titulo: "Meu plano",
    serve: "Veja o plano atual, a fidelidade e mude de plano.",
    dur: 30.6,
    v: "e39d29c3"
}, {
    id: "pay-docs",
    mod: "pay",
    titulo: "Documentos, comprovantes e quitação",
    serve: "Gráfico do que você pagou, declaração de quitação, extrato para o contador, comprovantes e notas fiscais.",
    dur: 50.6,
    v: "b09dccf5"
}, {
    id: "pay-mais",
    mod: "pay",
    titulo: "Mais: pessoas, indicação, segurança e avisos",
    serve: "Escolha o tema, convide quem paga, indique e ganhe, e ligue o PIN e os avisos.",
    dur: 57.7,
    v: "e566956c"
} ], CURSO_BASES = [ "https://nexumrh.github.io/treinamento/aulas/" ], CURSO_ESSENCIAL = new Set([ "rh-dash", "rh-dono", "rh-alertas", "rh-colab", "rh-colab-novo", "rh-foto-doc", "rh-passos", "rh-portal", "rh-bio", "rh-tempo", "rh-ponto", "rh-bh", "rh-sug-folga", "rh-atest", "rh-desfazer", "rh-folha", "rh-chat", "rh-config", "rh-feriados", "rh-essencial", "rh-lojas", "rh-loja-nova", "rh-escala" ]), CURSO_MODS = {
    rh: "NEXUM RH",
    portal: "Portal do Colaborador",
    rs: "Recrutamento e Seleção",
    pay: "NEXUM PAY"
};

try {
    ICO.curso = '<rect x="2" y="4" width="20" height="14" rx="2"/><path d="M10 8.5v6l5-3z"/><path d="M8 21h8"/>';
} catch (o) {
    self.__eng && __eng(o);
}

try {
    NAV.some(o => "curso" === o[0]) || NAV.splice(1, 0, [ "curso", "Treinamento", [ "admin", "rh", "gestor" ], "" ]);
} catch (o) {
    self.__eng && __eng(o);
}

try {
    "undefined" != typeof ROTAS_PONTO && ROTAS_PONTO.add && ROTAS_PONTO.add("curso");
} catch (o) {
    self.__eng && __eng(o);
}

const CURSO_QUIZ = {
    rh: [ [ "Onde você vê, antes de acontecer, que uma hora extra vai passar do limite?", [ 'No alerta "Vai dar problema se nada for feito", no painel', "Só no fechamento da folha", "No portal do funcionário" ], 'O alerta antecipado lê o ponto e as escalas e avisa antes da infração. "Resolver" leva à correção.' ], [ "O que o funcionário usa para entrar no Portal do Colaborador?", [ "Código da empresa, CPF e senha", "Só o e-mail", "O número do PIS" ], "O RH entrega o código da empresa e a senha. O usuário é o CPF." ], [ "O que acontece quando você aprova um ajuste de ponto pedido pelo portal?", [ "As marcações são corrigidas e o funcionário recebe a resposta", "Nada: é preciso lançar tudo à mão", "O pedido é apagado" ], "Aprovar já corrige o ponto e avisa o funcionário no portal e no celular." ], [ "O que fazer antes de fechar a folha do mês?", [ "Importar do ponto as horas extras, faltas e atrasos", "Apagar os holerites do mês anterior", "Desligar o portal" ], 'O botão "Importar do ponto" leva para a folha tudo o que aconteceu no cartão ponto.' ], [ "Para que serve a escala de domingos e feriados?", [ "Dividir de forma justa quem trabalha em cada domingo e feriado", "Calcular o décimo terceiro", "Cadastrar os feriados nacionais" ], "Ela monta o rodízio respeitando a lei e o mínimo de pessoas na loja." ] ],
    portal: [ [ "Como o funcionário bate o ponto?", [ 'Em "Registrar ponto", com a câmera e um movimento do rosto', "Mandando mensagem ao RH", "Assinando o espelho de ponto" ], "A prova de vida pede um movimento simples para mostrar que é a pessoa ao vivo." ], [ "E se o celular estiver sem internet na hora do ponto?", [ "A batida fica guardada e é enviada quando a internet volta", "Não dá para bater o ponto", "É preciso ligar para o RH" ], "O horário original fica registrado, e o RH vê que foi feita sem internet." ], [ "Onde o funcionário entende por que o salário mudou?", [ 'No holerite, em "Explicar" ou "Comparar com o mês anterior"', "No banco de horas", "Na escala" ], "A comparação mostra cada valor dos dois meses lado a lado." ], [ "Como trocar uma folga com um colega?", [ "Anunciar no mural de trocas; vale depois que o RH aprova", "Combinar entre os dois sem avisar", "Pedir férias" ], "A troca combinada no mural só vale depois da aprovação do RH." ] ]
};

function cursoAulas() {
    const o = "function" == typeof planoLimitado && planoLimitado(), a = !(!S.tenant || !S.tenant.recrutamento), e = CURSO_CAT.filter(e => "rh-essencial" === e.id ? o : "rs" === e.mod ? a : "pay" === e.mod ? !(!S.user || ![ "admin", "dono" ].includes(S.user.role)) : "rh" !== e.mod || !o || CURSO_ESSENCIAL.has(e.id)), r = [];
    return e.forEach((o, a) => {
        r.push(o), e[a + 1] && e[a + 1].mod === o.mod || !CURSO_QUIZ[o.mod] || r.push({
            id: "quiz-" + o.mod,
            mod: o.mod,
            quiz: !0,
            titulo: "Quiz: " + (CURSO_MODS[o.mod] || o.mod),
            serve: `${CURSO_QUIZ[o.mod].length} perguntas rápidas sobre o que você viu. Acerte todas para concluir esta parte.`,
            dur: 60
        });
    }), r;
}

const cursoUid = () => S.user && (S.user.uid || S.user.id || S.user.email) || "local", cursoKey = () => `nexum:curso:${S.tenant ? S.tenant.id : "x"}:${cursoUid()}`;

let CURSO = null;

async function cursoCarregar(o) {
    if (CURSO && !o && CURSO.tid === (S.tenant || {}).id) return CURSO;
    let a = {};
    if ("undefined" != typeof FB_ON && FB_ON && FB.db && S.tenant) try {
        const o = await FB.db.doc(`tenants/${S.tenant.id}/meta/treinamento`).get();
        a = o.exists ? o.data() : {};
    } catch (o) {
        a = {};
    }
    let e = {};
    try {
        e = JSON.parse(localStorage.getItem(cursoKey()) || "{}");
    } catch (o) {
        self.__eng && __eng(o);
    }
    const r = Object.assign({
        feitas: {},
        pos: {}
    }, (a.users || {})[cursoUid()] || {});
    return Object.keys(e.feitas || {}).forEach(o => {
        r.feitas[o] || (r.feitas[o] = e.feitas[o]);
    }), Object.keys(e.pos || {}).forEach(o => {
        (e.pos[o] || 0) > (r.pos[o] || 0) && (r.pos[o] = e.pos[o]);
    }), CURSO = {
        tid: (S.tenant || {}).id,
        doc: a,
        eu: r
    }, CURSO;
}

function cursoResumo(o, a) {
    const e = cursoAulas().map(o => o.id), r = Object.assign({}, o.users || {}, {
        [cursoUid()]: a
    }), t = Object.entries(r).map(([o, a]) => ({
        uid: o,
        nome: a.nome || "",
        email: a.email || "",
        feitas: e.filter(o => (a.feitas || {})[o]).length,
        ultimo: a.ultimo || "",
        ultimaAula: a.ultimaAula || ""
    })), s = t.slice().sort((o, a) => a.feitas - o.feitas || (a.ultimo || "").localeCompare(o.ultimo || ""))[0] || {
        feitas: 0
    };
    return {
        total: e.length,
        feitas: s.feitas,
        pct: e.length ? Math.round(s.feitas / e.length * 100) : 0,
        concluido: e.length > 0 && s.feitas >= e.length,
        porUser: t
    };
}

let _cursoSalvarT = 0;

async function cursoSalvar(o) {
    if (!CURSO) return;
    const a = CURSO.eu;
    a.nome = S.user && S.user.nome || "", a.email = S.user && S.user.email || "", a.role = S.user && S.user.role || "", 
    a.ultimo = (new Date).toISOString();
    try {
        localStorage.setItem(cursoKey(), JSON.stringify({
            feitas: a.feitas,
            pos: a.pos
        }));
    } catch (o) {
        self.__eng && __eng(o);
    }
    if ("undefined" == typeof FB_ON || !FB_ON || !FB.db || !S.tenant) return;
    if (!o && Date.now() - _cursoSalvarT < 15e3) return;
    _cursoSalvarT = Date.now();
    const e = cursoResumo(CURSO.doc, a), r = cursoAulas().find(o => o.id === a.ultimaAula), t = {
        users: {
            [cursoUid()]: a
        },
        total: e.total,
        feitas: e.feitas,
        pct: e.pct,
        concluido: e.concluido,
        empresa: (S.data.config.empresa || {}).nome || S.tenant.nome || "",
        atualizado: a.ultimo,
        ultimaAula: r ? r.titulo : "",
        quem: a.nome || a.email
    };
    e.concluido && !CURSO.doc.concluidoEm && (t.concluidoEm = a.ultimo), CURSO.doc.iniciadoEm || (t.iniciadoEm = a.ultimo);
    try {
        await FB.db.doc(`tenants/${S.tenant.id}/meta/treinamento`).set(t, {
            merge: !0
        }), Object.assign(CURSO.doc, t, {
            users: Object.assign({}, CURSO.doc.users || {}, {
                [cursoUid()]: a
            })
        });
    } catch (o) {
        console.warn("treinamento", o);
    }
}

const cursoDur = o => (o = Math.round(o || 0)) >= 60 ? `${Math.floor(o / 60)} min ${String(o % 60).padStart(2, "0")} s` : `${o} s`;

async function vCurso(o) {
    if (o.innerHTML = '<div class="panel"><p class="hint">Carregando o treinamento…</p></div>', 
    await cursoCarregar(), "curso" !== S.view) return;
    const a = cursoAulas(), e = CURSO.eu, r = o => !!e.feitas[o.id], t = a.find(o => !r(o)), s = cursoResumo(CURSO.doc, e), i = a.filter(r).length, d = a.length ? Math.round(i / a.length * 100) : 0, n = a.filter(o => !r(o)).reduce((o, a) => o + (a.dur || 0), 0), c = {};
    if (a.forEach(o => (c[o.mod] = c[o.mod] || []).push(o)), !a.length) return void (o.innerHTML = '<div class="panel empty"><b>As aulas ainda não foram publicadas.</b></div>');
    o.innerHTML = `<div class="cs">\n    <section class="panel cs-top"><div class="cs-tx"><h2>${i >= a.length ? "Treinamento concluído" : i ? "Continue o treinamento" : "Comece o treinamento do sistema"}</h2>\n      <p class="hint">${i >= a.length ? "Você assistiu todas as aulas. Pode rever qualquer uma quando quiser." : `Aulas curtas com a voz explicando cada tela. Elas seguem em ordem: a próxima libera quando a atual termina. Falta${a.length - i > 1 ? "m" : ""} ${a.length - i} aula${a.length - i > 1 ? "s" : ""} (cerca de ${Math.max(1, Math.round(n / 60))} min).`}</p>\n      <div class="cs-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${d}" aria-label="Seu progresso"><i style="width:${d}%"></i></div><div class="cs-num"><b>${i} de ${a.length}</b> aulas · ${d}%</div>\n      ${s.porUser.length > 1 ? `<div class="hint" style="margin-top:6px">Na empresa: ${s.porUser.filter(o => o.feitas).map(o => `${esc((o.nome || o.email || "usuário").split(" ")[0])} ${o.feitas}/${a.length}`).join(" · ")}</div>` : ""}</div>\n      ${t ? `<button class="btn" id="cs-go">${i ? "Continuar" : "Começar"}: ${t.quiz ? "quiz" : "aula " + (a.indexOf(t) + 1)}</button>` : '<button class="btn" id="cs-cert">Baixar certificado</button>'}</section>\n    ${Object.entries(c).map(([o, s]) => `<section class="panel"><h3 class="cs-g">${CURSO_MODS[o] || o} <span class="hint">${s.filter(r).length} de ${s.length}</span></h3><ol class="cs-l">${s.map(o => {
        const s = a.indexOf(o), i = r(o) || o === t, d = r(o) ? "ok" : o === t ? "agora" : "bloq";
        return `<li class="cs-${d}"><button ${i ? `data-cs="${o.id}"` : "disabled"} aria-label="Aula ${s + 1}: ${esc(o.titulo)}${i ? "" : " (bloqueada)"}"><span class="cs-i">${"ok" === d ? "✓" : "bloq" === d ? '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>' : s + 1}</span><span class="cs-t"><b>${esc(o.titulo)}</b><small>${esc(o.serve || "")}</small></span><span class="cs-d">${o.quiz ? e.quiz && e.quiz[o.mod] ? `${e.quiz[o.mod].acertos}/${e.quiz[o.mod].total}` : "quiz" : cursoDur(o.dur)}</span></button></li>`;
    }).join("")}</ol></section>`).join("")}\n  </div>`;
    const l = $("#cs-go", o);
    l && (l.onclick = () => cursoAbrir(t.id));
    const u = $("#cs-cert", o);
    u && (u.onclick = cursoCertificado), $$("[data-cs]", o).forEach(o => o.onclick = () => cursoAbrir(o.dataset.cs)), 
    cursoDuvidasColab(o).catch(o => console.warn(o)), cursoReunioes(o.querySelector(".cs"), "curso").catch(__e => {
        self.__eng && __eng(__e);
    });
}

let _cursoProx = null, _cursoCont = null;

function cursoAbrir(o) {
    const a = cursoAulas(), e = a.findIndex(a => a.id === o), r = a[e];
    if (!r) return;
    const t = CURSO.eu;
    let s = !!t.feitas[o];
    if (!s && a.slice(0, e).some(o => !t.feitas[o.id])) return void toast("Assista as aulas anteriores primeiro.", !0);
    if (r.quiz) return cursoQuiz(r, e, a);
    let i = 0, d = s ? 1e9 : t.pos[o] || 0, n = !1;
    const c = e + 1 >= a.length, l = () => {
        clearInterval(_cursoCont), _cursoCont = null;
        const o = $("#cs-cont");
        o && (o.hidden = !0);
    };
    modal(`Aula ${e + 1} de ${a.length}: ${r.titulo}`, `<div class="cs-pl"><video id="cs-v" playsinline preload="auto" disablepictureinpicture controlslist="nodownload noplaybackrate"></video>\n      <div class="cs-ct"><button class="btn sm" id="cs-pp" aria-label="Reproduzir">▶</button><div class="cs-pb" aria-hidden="true"><i id="cs-pbi"></i><s id="cs-pbm"></s></div><span id="cs-tm" class="hint">0:00</span>\n      <button class="btn sec sm" id="cs-rw" aria-label="Assistir de novo" title="Assistir de novo" ${s ? "" : "hidden"}>↺</button><button class="btn sec sm" id="cs-vol" aria-label="Desligar o som">🔊</button><button class="btn sec sm" id="cs-fs" aria-label="Tela cheia">⛶</button></div>\n      <div class="cs-cont" id="cs-cont" hidden><span id="cs-cont-t"></span><button class="btn sec sm" id="cs-cont-rw">Assistir de novo</button><button class="btn sm" id="cs-cont-go">Ir agora</button><button class="btn ghost sm" id="cs-cont-x">Ficar nesta aula</button></div>\n      <p class="hint" id="cs-msg">${s ? "Aula já concluída: pode avançar, voltar e assistir de novo." : "Assista até o fim para liberar a próxima aula. Não é possível adiantar."}</p></div>`, {
        size: "lg",
        foot: `<button class="btn ghost" id="cs-dv">Tenho uma dúvida</button><span style="flex:1"></span><button class="btn sec" data-close>Fechar</button><button class="btn" id="cs-nx" ${s ? "" : "disabled"}>${c ? "Concluir" : "Próxima aula"}</button>`,
        onClose: () => {
            l();
            try {
                const a = $("#cs-v");
                a && (s || n || (t.pos[o] = Math.max(t.pos[o] || 0, Math.floor(d))), a.pause(), 
                a.removeAttribute("src"), a.load());
            } catch (o) {
                self.__eng && __eng(o);
            }
            document.removeEventListener("visibilitychange", b), cursoSalvar(!0);
            const a = _cursoProx;
            _cursoProx = null, a ? setTimeout(() => cursoAbrir(a), 60) : "curso" === S.view && go("curso");
        }
    });
    const u = $("#cs-v"), m = $("#cs-pp"), p = $("#cs-nx"), v = o => `${Math.floor(o / 60)}:${String(Math.floor(o % 60)).padStart(2, "0")}`;
    u.src = CURSO_BASES[0] + o + ".mp4", u.onerror = () => {
        i + 1 < CURSO_BASES.length ? (i++, u.src = CURSO_BASES[i] + o + ".mp4") : $("#cs-msg").textContent = "Não foi possível carregar o vídeo. Confira a internet e tente de novo.";
    }, u.onloadedmetadata = () => {
        !s && d > 2 && d < u.duration - 2 && (u.currentTime = Math.max(0, d - 2), $("#cs-msg").textContent = "Continuando de onde você parou.");
    };
    const h = () => {
        m.textContent = u.paused ? "▶" : "❚❚", m.setAttribute("aria-label", u.paused ? "Reproduzir" : "Pausar");
    };
    m.onclick = () => {
        l(), u.paused ? u.play().catch(__e => {
            self.__eng && __eng(__e);
        }) : u.pause();
    }, u.onclick = m.onclick, u.onplay = h, u.onpause = h, u.onratechange = () => {
        s || 1 === u.playbackRate || (u.playbackRate = 1);
    }, u.onseeking = () => {
        !s && u.currentTime > d + .6 && (u.currentTime = d);
    }, u.ontimeupdate = () => {
        if (!u.isConnected) return;
        !u.seeking && u.currentTime <= d + 1.5 && (d = Math.max(d, u.currentTime));
        const a = u.duration || r.dur || 1;
        $("#cs-pbi").style.width = u.currentTime / a * 100 + "%", $("#cs-pbm").style.width = Math.min(d, a) / a * 100 + "%", 
        $("#cs-tm").textContent = `${v(u.currentTime)} / ${v(a)}`, s || (t.pos[o] = Math.floor(d), 
        t.ultimaAula = o, cursoSalvar(!1));
    };
    const f = () => {
        l(), u.currentTime = 0, u.play().catch(__e => {
            self.__eng && __eng(__e);
        }), $("#cs-msg").textContent = "Assistindo de novo.";
    };
    u.onended = () => {
        if (h(), !s && d < (u.duration || 0) - 2) return void (u.currentTime = d);
        if (s || (n = !0, s = !0, t.feitas[o] = (new Date).toISOString(), delete t.pos[o], 
        t.ultimaAula = o, cursoSalvar(!0)), p.disabled = !1, $("#cs-rw").hidden = !1, c) return $("#cs-msg").textContent = "Parabéns: você concluiu todo o treinamento! Pode assistir de novo quando quiser.", 
        void toast("Treinamento concluído. Obrigado!");
        $("#cs-msg").textContent = "Aula concluída.";
        let a = 5;
        const e = $("#cs-cont"), r = $("#cs-cont-t");
        e.hidden = !1, r.textContent = `Próxima aula em ${a} s`, _cursoCont = setInterval(() => {
            a--, a <= 0 ? (l(), p.click()) : r.textContent = `Próxima aula em ${a} s`;
        }, 1e3);
    }, $("#cs-rw").onclick = f, $("#cs-cont-rw").onclick = f, $("#cs-cont-go").onclick = () => {
        l(), p.click();
    }, $("#cs-cont-x").onclick = () => {
        l(), $("#cs-msg").textContent = "Quando quiser, clique em Próxima aula.";
    }, p.onclick = () => {
        l(), _cursoProx = c ? null : a[e + 1].id, closeModal();
    }, $("#cs-dv").onclick = () => {
        u.pause(), l(), cursoDuvida(r, e + 1);
    }, $("#cs-vol").onclick = () => {
        u.muted = !u.muted, $("#cs-vol").textContent = u.muted ? "🔇" : "🔊", $("#cs-vol").setAttribute("aria-label", u.muted ? "Ligar o som" : "Desligar o som");
    }, $("#cs-fs").onclick = () => {
        const o = $(".cs-pl");
        try {
            document.fullscreenElement ? document.exitFullscreen() : (o.requestFullscreen || o.webkitRequestFullscreen).call(o);
        } catch (o) {
            self.__eng && __eng(o);
        }
    };
    const b = () => {
        document.hidden && !u.paused && u.pause();
    };
    document.addEventListener("visibilitychange", b), u.play().catch(__e => {
        self.__eng && __eng(__e);
    });
}

function cursoQuiz(o, a, e) {
    const r = CURSO.eu, t = CURSO_QUIZ[o.mod], s = o => o[1].map((o, a) => ({
        t: o,
        k: a
    })).sort(() => Math.random() - .5), i = a + 1 >= e.length;
    let d = t.map(s);
    const n = () => `<p class="hint" style="margin-top:0">${esc(o.serve)}</p>${t.map((o, a) => `<fieldset class="cs-q" data-q="${a}"><legend>${a + 1}. ${esc(o[0])}</legend>${d[a].map(o => `<label><input type="radio" name="csq${a}" value="${o.k}"> ${esc(o.t)}</label>`).join("")}<p class="cs-qx" hidden></p></fieldset>`).join("")}`;
    modal(`Quiz: ${CURSO_MODS[o.mod] || o.mod}`, `<div id="cs-qz">${n()}</div>`, {
        size: "lg",
        foot: '<button class="btn sec" data-close>Fechar</button><button class="btn" id="cs-qok">Conferir respostas</button>',
        onClose: () => {
            cursoSalvar(!0);
            const o = _cursoProx;
            _cursoProx = null, o ? setTimeout(() => cursoAbrir(o), 60) : "curso" === S.view && go("curso");
        }
    });
    const c = $("#cs-qok");
    c.onclick = () => {
        if ("prox" === c.dataset.fase) return _cursoProx = i ? null : e[a + 1].id, void closeModal();
        if ("denovo" === c.dataset.fase) return d = t.map(s), $("#cs-qz").innerHTML = n(), 
        c.dataset.fase = "", void (c.textContent = "Conferir respostas");
        const l = t.map((o, a) => {
            const e = document.querySelector(`input[name="csq${a}"]:checked`);
            return e ? +e.value : -1;
        });
        if (l.includes(-1)) return toast("Responda todas as perguntas.", !0);
        const u = l.filter(o => 0 === o).length;
        r.quiz = r.quiz || {};
        const m = r.quiz[o.mod] || {};
        r.quiz[o.mod] = {
            acertos: u,
            total: t.length,
            tentativas: (m.tentativas || 0) + 1,
            em: (new Date).toISOString()
        }, $$(".cs-q").forEach((o, a) => {
            const e = $(".cs-qx", o);
            e.hidden = !1;
            const r = 0 === l[a];
            o.classList.toggle("ok", r), o.classList.toggle("bad", !r), e.textContent = (r ? "Certo. " : `Resposta certa: ${t[a][1][0]}. `) + t[a][2], 
            o.querySelectorAll("input").forEach(o => o.disabled = !0);
        }), u === t.length ? (r.feitas[o.id] = (new Date).toISOString(), r.ultimaAula = o.id, 
        cursoSalvar(!0), c.dataset.fase = "prox", c.textContent = i ? "Concluir o treinamento" : "Continuar o treinamento", 
        toast("Todas certas! Parte concluída.")) : (cursoSalvar(!0), c.dataset.fase = "denovo", 
        c.textContent = "Tentar de novo", toast(`Você acertou ${u} de ${t.length}. Veja as explicações e tente de novo.`, !0));
    };
}

function certificadoHTML({nome: o, empresa: a, curso: e, partes: r, minutos: t, data: s, codigo: i}) {
    const d = Math.floor(t / 60), n = t % 60, c = d ? `${d} hora${d > 1 ? "s" : ""}${n ? ` e ${n} minutos` : ""}` : `${n} minutos`;
    return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Certificado NEXUM · ${esc(o)}</title><style>@page{size:A4 landscape;margin:0}body{margin:0;font-family:Arial,Helvetica,sans-serif;color:#0b1f3a}\n    .c{width:297mm;height:210mm;box-sizing:border-box;padding:22mm 26mm;position:relative;background:#fff;border:10mm solid #0b1f3a;outline:2mm solid #f26a1b;outline-offset:-14mm}\n    .t{font-size:13px;letter-spacing:.3em;text-transform:uppercase;color:#f26a1b;font-weight:700}h1{font-size:46px;margin:6mm 0 4mm}.n{font-size:34px;font-weight:700;border-bottom:1px solid #c9d3e3;padding-bottom:3mm;margin:6mm 0}\n    p{font-size:17px;line-height:1.55;margin:0 0 3mm}.r{position:absolute;left:26mm;right:26mm;bottom:22mm;display:flex;justify-content:space-between;font-size:13px;color:#4a5a75}.marca{font-weight:800;font-size:22px;color:#0b1f3a}</style></head>\n    <body><div class="c"><div class="t">Certificado de conclusão</div><h1>Treinamento NEXUM</h1><p>Certificamos que</p><div class="n">${esc(o)}</div>\n    <p>${a ? `da empresa <b>${esc(a)}</b>, ` : ""}concluiu o treinamento em vídeo <b>${esc(e)}</b>${r ? `, com as partes ${esc(r)}` : ""}, assistindo todas as aulas até o fim e acertando os questionários, com carga de <b>${c}</b>.</p>\n    <div class="r"><div><span class="marca">NEXUM</span><br>Sistema de RH e Ponto</div><div style="text-align:right">Concluído em ${esc(s)}<br>Código de verificação: ${esc(i)}</div></div></div>\n    <script>setTimeout(()=>print(),400)<\/script></body></html>`;
}

function abrirCertificado(o) {
    const a = window.open("", "_blank");
    if (!a) return toast("Libere as janelas do navegador para ver o certificado.", !0);
    a.document.write(certificadoHTML(o)), a.document.close();
}

function cursoCertificado() {
    const o = cursoAulas(), a = CURSO.eu, e = o.map(o => a.feitas[o.id]).filter(Boolean).sort().pop() || (new Date).toISOString(), r = [ ...new Set(o.map(o => o.mod)) ].map(o => CURSO_MODS[o] || o);
    abrirCertificado({
        nome: S.user.nome || S.user.email || "",
        empresa: (S.data.config.empresa || {}).nome || S.tenant.nome || "",
        curso: "Sistema NEXUM",
        partes: r.join(", "),
        minutos: Math.max(1, Math.round(o.reduce((o, a) => o + (a.dur || 0), 0) / 60)),
        data: new Date(e).toLocaleDateString("pt-BR"),
        codigo: `${S.tenant.id}-${String(cursoUid()).slice(0, 6)}`.toUpperCase()
    });
}

function cursoDuvida(o, a) {
    const e = document.createElement("div");
    e.className = "cs-dvb", e.id = "cs-dvb", e.innerHTML = `<label for="cs-dvt"><b>Sua dúvida sobre a aula ${a}: ${esc(o.titulo)}</b></label><textarea id="cs-dvt" rows="3" maxlength="1500" placeholder="Escreva o que ficou com dúvida. A equipe NEXUM responde no chat de suporte (balão no canto da tela)."></textarea><div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn sec sm" id="cs-dvx">Cancelar</button><button class="btn sm" id="cs-dvok">Enviar dúvida</button></div>`;
    const r = $("#cs-dvb");
    r && r.remove(), $(".cs-pl").appendChild(e), $("#cs-dvt").focus(), $("#cs-dvx").onclick = () => e.remove(), 
    $("#cs-dvok").onclick = async () => {
        const r = $("#cs-dvt").value.trim();
        if (!r) return toast("Escreva a sua dúvida.", !0);
        const t = $("#cs-dvok");
        t.disabled = !0;
        const s = supProt(), i = (new Date).toISOString(), d = {
            protocolo: s,
            tid: S.tenant.id,
            empresa: S.tenant.nome,
            uid: supUid(),
            nome: S.user.nome || "",
            email: S.user.email || "",
            status: "bot",
            criadoEm: i,
            atualizadoEm: i,
            naoLidoDono: !1,
            naoLidoRh: !1,
            msgs: [ supMsg("rh", `📚 Dúvida no treinamento, aula ${a} "${o.titulo}":\n${r}`) ]
        };
        try {
            await SupDB.criar(d), await SupDB.set(s, {
                status: "analise",
                naoLidoDono: !0,
                atualizadoEm: i
            }), e.innerHTML = '<p class="hint" style="margin:0"><b>Dúvida enviada para a equipe NEXUM.</b> A resposta chega no chat de suporte, no balão do canto da tela.</p>', 
            setTimeout(() => e.remove(), 6e3);
        } catch (o) {
            t.disabled = !1, toast("Não foi possível enviar: " + (o.code || o.message), !0);
        }
    };
}

async function cursoDuvidasColab(o) {
    if (!("undefined" != typeof FB_ON && FB_ON && FB.db && S.tenant && [ "admin", "rh" ].includes(S.user.role))) return;
    let a = [];
    try {
        a = (await FB.db.collection("treinoLinks").where("tid", "==", S.tenant.id).get()).docs.map(o => ({
            id: o.id,
            ...o.data()
        })).filter(o => "portal" === o.mod);
    } catch (o) {
        return;
    }
    const e = a.filter(o => o.duvidas > 0);
    if (!a.length) return;
    const r = [];
    if (await Promise.all(e.map(o => FB.db.collection(`treinoLinks/${o.id}/duvidas`).get().then(a => a.docs.forEach(a => r.push({
        id: a.id,
        link: o,
        ...a.data()
    }))).catch(__e => {
        self.__eng && __eng(__e);
    }))), r.sort((o, a) => !!o.resposta - !!a.resposta || (a.em || "").localeCompare(o.em || "")), 
    "curso" !== S.view) return;
    const t = r.filter(o => !o.resposta).length, s = document.createElement("section");
    s.className = "panel", s.id = "cs-dc", s.innerHTML = `<h3 class="cs-g">Funcionários no treinamento do Portal <span class="hint">${a.filter(o => o.concluido).length} de ${a.length} terminaram</span></h3>\n    <ul class="cs-fl">${a.map(o => `<li><b>${esc(o.nome || "Funcionário")}</b><span class="hint">${o.concluido ? "assistiu tudo" : o.abertoEm ? `${Object.keys(o.feitas || {}).length} aula(s) · ${o.pct || 0}%` : "ainda não abriu o link"}</span></li>`).join("")}</ul>\n    <h3 class="cs-g" style="margin-top:14px">Dúvidas dos funcionários ${t ? `<span class="pill warn">${t} sem resposta</span>` : ""}</h3>\n    ${r.length ? `<ul class="cs-dl">${r.map(o => `<li><div><b>${esc(o.link.nome || "Funcionário")}</b> <span class="hint">· aula "${esc(o.aulaTitulo || "")}" · ${o.em ? new Date(o.em).toLocaleDateString("pt-BR") : ""}</span></div><p>${esc(o.texto || "")}</p>\n      ${o.resposta ? `<p class="cs-resp"><b>Resposta:</b> ${esc(o.resposta)}</p>` : `<div class="cs-rp"><textarea rows="2" maxlength="1500" data-dvr="${esc(o.link.id)}/${esc(o.id)}" aria-label="Responder a dúvida" placeholder="Responder. O funcionário vê a resposta no link das aulas."></textarea><button class="btn sm" data-dvok="${esc(o.link.id)}/${esc(o.id)}">Responder</button></div>`}</li>`).join("")}</ul>` : '<p class="hint">Nenhuma dúvida até agora.</p>'}`, 
    o.querySelector(".cs").appendChild(s), $$("[data-dvok]", s).forEach(o => o.onclick = async () => {
        const a = o.dataset.dvok, e = $(`[data-dvr="${a}"]`, s).value.trim();
        if (!e) return toast("Escreva a resposta.", !0);
        o.disabled = !0;
        try {
            await FB.db.doc(`treinoLinks/${a.split("/")[0]}/duvidas/${a.split("/")[1]}`).update({
                resposta: e,
                respondidoPor: S.user.nome || S.user.email || "RH",
                respondidoEm: (new Date).toISOString()
            }), toast("Resposta enviada."), go("curso");
        } catch (a) {
            o.disabled = !1, toast("Não foi possível responder: " + (a.code || a.message), !0);
        }
    });
}

let _reunCache = null;

async function cursoReunioes(o, a) {
    if ("undefined" == typeof FB_ON || !FB_ON || !FB.db || !S.tenant || !S.user || S.user.contador || !o || $("#cs-rn", o)) return;
    if (!_reunCache || _reunCache.tid !== S.tenant.id || Date.now() - _reunCache.em > 3e5) {
        let o = [];
        try {
            o = (await FB.db.collection("reunioesTreino").where("tids", "array-contains", S.tenant.id).get()).docs.map(o => ({
                id: o.id,
                ...o.data()
            }));
        } catch (o) {
            self.__eng && __eng(o);
        }
        _reunCache = {
            tid: S.tenant.id,
            em: Date.now(),
            l: o
        };
    }
    const e = Date.now(), r = _reunCache.l.filter(o => "agendada" === o.status && new Date(o.quando).getTime() + 6e4 * (o.duracao || 60) > e).sort((o, a) => o.quando.localeCompare(a.quando))[0];
    if (!r || "dash" === a && "dash" !== S.view || "curso" === a && "curso" !== S.view) return;
    const t = new Date(r.quando), s = {
        timeZone: "America/Sao_Paulo"
    }, i = `https://rh.nexumdp.com.br/reuniao.html?r=${r.id}&n=${encodeURIComponent(S.user.nome || "")}&e=${encodeURIComponent((S.data.config.empresa || {}).nome || S.tenant.nome || "")}&t=${S.tenant.id}`, d = document.createElement("div");
    d.className = "cs-fx cs-rn", d.id = "cs-rn", d.innerHTML = `<div><b>Treinamento ao vivo: ${esc(r.titulo)}</b><span>${t.toLocaleDateString("pt-BR", {
        ...s,
        weekday: "long",
        day: "2-digit",
        month: "long"
    })} às ${t.toLocaleTimeString("pt-BR", {
        ...s,
        hour: "2-digit",
        minute: "2-digit"
    })}, pelo Google Meet. Confirme a presença e entre pelo convite.</span></div><a class="btn sm" href="${i}" target="_blank" rel="noopener">Ver convite</a>`, 
    o.prepend(d);
}

async function cursoFaixa(o) {
    if (!o || !S.user || S.user.contador || ![ "admin", "rh", "gestor" ].includes(S.user.role) || $("#cs-fx", o) || !CURSO_CAT.length) return;
    await cursoCarregar();
    const a = cursoAulas(), e = a.filter(o => CURSO.eu.feitas[o.id]).length;
    if (!a.length || e >= a.length || "dash" !== S.view) return;
    const r = document.createElement("div");
    r.className = "cs-fx", r.id = "cs-fx", r.innerHTML = `<div><b>${e ? "Continue o treinamento em vídeo" : "Assista o treinamento em vídeo"}</b><span>${e} de ${a.length} aulas · ${Math.round(e / a.length * 100)}%. Aulas curtas, com voz, que mostram cada tela do sistema.</span></div><button class="btn sm">${e ? "Continuar" : "Começar"}</button>`, 
    r.querySelector("button").onclick = () => go("curso"), o.prepend(r);
}

if ("function" == typeof go) {
    const o = go;
    go = function(a) {
        try {
            if ("curso" === a) {
                if (!document.getElementById("view")) return;
                clearInterval(S.timer), clearInterval(S.relogio), S.view = "curso", $$(".side .nav button[data-v]").forEach(o => o.classList.toggle("on", "curso" === o.dataset.v));
                const o = $("#side");
                o && o.classList.remove("open"), $("#t-view").textContent = "Treinamento";
                const a = $("#view");
                a.innerHTML = "", vCurso(a);
                try {
                    atualizarBadge();
                } catch (o) {
                    self.__eng && __eng(o);
                }
                return void ($(".content").scrollTop = 0);
            }
        } catch (o) {
            console.warn(o);
        }
        const e = o.apply(this, arguments);
        try {
            "dash" === S.view && (cursoFaixa($("#view")), cursoReunioes($("#view"), "dash"));
        } catch (o) {
            self.__eng && __eng(o);
        }
        return e;
    };
}

!function() {
    const o = document.createElement("style");
    o.textContent = "\n  .cs{display:grid;gap:14px}.cs-top{display:flex;gap:18px;align-items:center;flex-wrap:wrap}.cs-tx{flex:1 1 320px}.cs-top h2{margin:0 0 4px}\n  .cs-bar{height:10px;border-radius:99px;background:var(--line,#e3e8f0);overflow:hidden;margin-top:10px}.cs-bar i{display:block;height:100%;background:linear-gradient(90deg,#1f5eff,#f26a1b);border-radius:99px}\n  .cs-num{font-size:13px;margin-top:6px}.cs-g{margin:0 0 8px;font-size:16px;display:flex;gap:8px;align-items:baseline}\n  .cs-l{list-style:none;margin:0;padding:0;display:grid;gap:6px}.cs-l button{all:unset;box-sizing:border-box;width:100%;display:flex;gap:12px;align-items:center;padding:10px 12px;border-radius:12px;border:1px solid var(--line,#e3e8f0);cursor:pointer}\n  .cs-l button:focus-visible{outline:2px solid #1f5eff;outline-offset:2px}.cs-l button:hover:not([disabled]){border-color:#1f5eff}.cs-l button[disabled]{cursor:not-allowed;opacity:.55}\n  .cs-i{flex:0 0 30px;height:30px;border-radius:50%;display:grid;place-items:center;font-weight:700;font-size:13px;background:var(--bg2,#eef2f8)}\n  .cs-ok .cs-i{background:#16a34a;color:#fff}.cs-agora .cs-i{background:#f26a1b;color:#fff}.cs-agora button{border-color:#f26a1b;background:rgba(242,106,27,.06)}\n  .cs-t{flex:1;min-width:0;display:grid}.cs-t b{font-size:14px}.cs-t small{color:var(--mut,#6b7a90);font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cs-d{font-size:12px;color:var(--mut,#6b7a90);white-space:nowrap}\n  .cs-pl{display:grid;gap:8px}.cs-pl video{width:100%;aspect-ratio:16/9;background:#0b1f3a;border-radius:12px;display:block}.cs-pl:fullscreen{background:#000;padding:12px}.cs-pl:fullscreen video{height:calc(100vh - 90px);border-radius:0}\n  .cs-ct{display:flex;gap:8px;align-items:center}.cs-pb{flex:1;height:8px;border-radius:99px;background:var(--line,#e3e8f0);position:relative;overflow:hidden}\n  .cs-pb s{position:absolute;inset:0 auto 0 0;background:rgba(31,94,255,.25)}.cs-pb i{position:absolute;inset:0 auto 0 0;background:#1f5eff;z-index:1}\n  .cs-fx{display:flex;gap:14px;align-items:center;justify-content:space-between;padding:14px 16px;border-radius:14px;margin-bottom:14px;background:linear-gradient(90deg,#0b1f3a,#173e7a);color:#fff;flex-wrap:wrap}\n  .cs-cont{display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:10px 12px;border-radius:12px;background:rgba(31,94,255,.08)}.cs-cont span{flex:1;font-weight:600;min-width:140px}.cs-cont[hidden],.cs-pl [hidden]{display:none!important}\n  .cs-dvb{display:grid;gap:8px;padding:12px;border:1px solid var(--line,#e3e8f0);border-radius:12px}.cs-dvb textarea,.cs-rp textarea{width:100%;font:inherit;border:1px solid var(--line,#e3e8f0);border-radius:10px;padding:8px 10px;background:transparent;color:inherit;resize:vertical}\n  .cs-fl{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:6px}.cs-fl li{display:grid;padding:8px 10px;border:1px solid var(--line,#e3e8f0);border-radius:10px;font-size:14px}\n  .cs-dl{list-style:none;margin:0;padding:0;display:grid;gap:8px}.cs-dl li{padding:10px 12px;border:1px solid var(--line,#e3e8f0);border-radius:12px}.cs-dl p{margin:6px 0}.cs-resp{color:#15803d}.cs-rp{display:flex;gap:8px;align-items:flex-end}\n  .cs-rn{background:linear-gradient(90deg,#7a2e0b,#f26a1b)}.cs-fx a.btn{background:#fff;color:#0b1f3a}\n  .cs-q{border:1px solid var(--line,#e3e8f0);border-radius:12px;padding:10px 14px;margin:0 0 10px}.cs-q legend{font-weight:600;padding:0 6px}.cs-q label{display:flex;gap:8px;align-items:flex-start;padding:5px 0;cursor:pointer}\n  .cs-q.ok{border-color:#16a34a;background:rgba(22,163,74,.06)}.cs-q.bad{border-color:#c62d46;background:rgba(198,45,70,.06)}.cs-qx{margin:6px 0 0;font-size:13px}\n  .cs-fx div{display:grid;gap:2px}.cs-fx span{font-size:13px;opacity:.85}", 
    document.head.appendChild(o);
}(), setTimeout(() => {
    try {
        S.tenant && document.getElementById("nav") && !document.querySelector('.side .nav button[data-v="curso"]') && "function" == typeof renderApp && renderApp();
    } catch (o) {
        self.__eng && __eng(o);
    }
}, 0);
