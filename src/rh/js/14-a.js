{
    const a = vConfig;
    vConfig = function(o, e) {
        a.apply(this, arguments);
        try {
            if ("empresa" !== (e || "empresa") || !podeEditar()) return;
            const a = $("#cf", o);
            if (!a || $("#av-p", a)) return;
            const r = S.data.config || {}, s = document.createElement("section");
            s.className = "panel", s.id = "av-p", s.innerHTML = `<h2 style="margin:0 0 4px">Avisos automáticos</h2><p class="hint" style="margin:0 0 10px">Além do aviso no celular, o sistema pode avisar por e-mail e WhatsApp: holerite novo, férias, documentos para assinar, comunicados e respostas de pedidos (para o funcionário); pedidos e ocorrências novas (para o RH). Mensagens do chat não viram e-mail.</p>\n    <label class="row" style="gap:8px"><input type="checkbox" id="av-e" ${!1 !== r.avisosEmail ? "checked" : ""}> Mandar também por e-mail (usa o e-mail do cadastro de cada pessoa)</label>\n    <label class="row" style="gap:8px;margin:6px 0 0"><input type="checkbox" id="av-w" ${r.avisosWhats ? "checked" : ""}> Mandar também por WhatsApp para o funcionário (usa o telefone do cadastro)</label>\n    <label class="row" style="gap:8px;margin:6px 0 10px"><input type="checkbox" id="av-r" ${!1 !== r.resumoEmail ? "checked" : ""}> Receber o resumo do dia e o relatório do mês no e-mail da empresa</label>\n    <div class="row end"><button class="btn" id="av-ok">Salvar avisos</button></div>`, 
            a.appendChild(s), $("#av-ok", s).onclick = () => {
                r.avisosEmail = $("#av-e", s).checked, r.avisosWhats = $("#av-w", s).checked, r.resumoEmail = $("#av-r", s).checked, 
                S.data.config = r, save("config"), audit("Alterou os avisos automáticos (e-mail " + (r.avisosEmail ? "ligado" : "desligado") + ", WhatsApp " + (r.avisosWhats ? "ligado" : "desligado") + ")"), 
                toast("Avisos salvos.");
            };
        } catch (a) {
            console.warn(a);
        }
    };
}

async function acessoPorEmail(a) {
    if (!FB_ON || !FB.auth.currentUser) throw new Error("Disponível só com o sistema conectado.");
    const o = await pushBase();
    if (!o) throw new Error("O envio por e-mail ainda não foi ligado pela NEXUM.");
    const e = await fetch(o + "/api/acesso", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + await FB.auth.currentUser.getIdToken()
        },
        body: JSON.stringify({
            tid: FB.tid,
            ...a
        })
    }), r = await e.json().catch(() => ({}));
    if (!e.ok) throw new Error(r.erro || "Não foi possível enviar.");
    if (!r.enviados) throw new Error("sem_email" === r.motivo ? "O envio por e-mail ainda não foi ligado pela NEXUM." : "O e-mail não saiu agora. Tente de novo mais tarde.");
    return r;
}

{
    const a = gerarAcesso;
    gerarAcesso = async function(o, e, r) {
        const s = await a.apply(this, arguments);
        if (!r) return s;
        const t = document.querySelector("#modal-root .modal-f");
        if (!t || t.querySelector("#ga-em")) return s;
        const i = document.createElement("button");
        return i.className = "btn sec", i.id = "ga-em", i.type = "button", i.textContent = o.email ? "Mandar por e-mail" : "Sem e-mail no cadastro", 
        i.disabled = !o.email, t.prepend(i), i.onclick = async () => {
            i.disabled = !0, i.textContent = "Enviando…";
            try {
                await acessoPorEmail({
                    tipo: "portal",
                    colabId: o.id,
                    senha: String(r)
                }), i.textContent = "Enviado ✓", toast(`Acesso enviado para ${o.email}.`), audit(`Enviou por e-mail o acesso ao portal de ${o.nome}`);
            } catch (a) {
                i.disabled = !1, i.textContent = "Mandar por e-mail", toast(a.message, !0);
            }
        }, s;
    };
}

!function() {
    if ("undefined" == typeof FB || !FB.criarLogin) return;
    const a = FB.criarLogin;
    FB.criarLogin = async function(o, e) {
        const r = await a.apply(this, arguments);
        return document.querySelector("#modal-root #u-e") && setTimeout(() => acessoPorEmail({
            tipo: "rh",
            email: String(o).toLowerCase(),
            senha: String(e)
        }).then(() => toast(`Os dados de acesso foram enviados para ${o}.`)).catch(__e => {
            self.__eng && __eng(__e);
        }), 1500), r;
    };
}();

const CURSO_IDX = {
    "rh-dash": {
        t: "Painel inicial",
        p: [ [ 7.7, "No alto, à esquerda, aparece o nome da tela em que você está." ], [ 12.3, '"Painel do dono" abre o resumo da empresa feito para o dono: quem está trabalhando, quem faltou, o que espera por você e o dinheiro do mês.' ], [ 20.8, "A busca encontra qualquer funcionário ou tela. Digite as primeiras letras: aparece o funcionário para abrir a ficha e as telas com aquele nome." ], [ 29.9, 'O filtro de loja mostra só os dados de uma loja. Com "Todas as lojas", você vê a empresa inteira. Ele vale para o painel, o ponto e os relatórios.' ], [ 39.3, "O microfone é o comando de voz: fale o que quer fazer e o sistema mostra antes de executar." ], [ 45.5, "O sino com o número vermelho reúne tudo o que está pendente: prazos, pedidos e alertas. Clique para ver a lista completa." ], [ 53.6, "No menu da esquerda, as telas ficam em grupos: Equipe, Comunicação, Financeiro, Contratação e Ferramentas. Telas parecidas foram juntadas em abas, para achar tudo mais rápido." ], [ 65, 'Esta faixa azul é o treinamento em vídeo. "Começar" ou "Continuar" abre a próxima aula. Cada pessoa do RH assiste no próprio acesso.' ], [ 73.8, 'Os atalhos fazem as tarefas mais comuns em um clique. "Análise do mês" mostra horas extras, faltas e custo da folha do mês, com gráficos.' ], [ 82.8, '"Fechamento do mês" abre o passo a passo para fechar o mês: ponto, pedidos, folha e arquivos para o contador.' ], [ 89.8, '"Contratos e termos" gera contratos e termos no padrão jurídico, já preenchidos com os dados da empresa e do funcionário.' ], [ 97.9, '"Documentos enviados" mostra o que já foi mandado para assinatura e quem já assinou pelo portal.' ], [ 104.6, '"Encaminhar exame" gera a guia do exame admissional, periódico ou demissional para a clínica.' ], [ 110.8, '"Folha e holerites" vai direto para a folha do mês.' ], [ 114.6, '"Cadastrar funcionário" abre a ficha de um funcionário novo.' ], [ 119.1, '"Simular contratação" calcula quanto um funcionário novo vai custar por mês, antes de contratar.' ], [ 125.6, '"Vai dar problema se nada for feito" é o alerta antecipado. O sistema olha o ponto e as escalas e avisa antes da infração: hora extra além do limite, falta de intervalo, dias seguidos sem folga.' ], [ 138, '"Resolver" leva direto à tela que corrige o problema, com a sugestão pronta.' ], [ 143.1, "Os números mostram a empresa hoje. Funcionários ativos é quem está trabalhando, sem contar os desligados." ], [ 150.6, "Admissões neste mês conta os funcionários que entraram no mês atual." ], [ 155.5, "Prazos pedindo atenção soma os vencimentos: exames, férias a conceder, fim de experiência e documentos." ], [ 162.8, "Salários base somados é a soma dos salários de carteira dos ativos, sem encargos." ], [ 168.8, '"Precisa de atenção" lista cada prazo, do mais urgente para o menos urgente. Vermelho é vencido, amarelo é prazo chegando. Clique no item para resolver.' ], [ 178.7, '"Aniversariantes do mês" mostra quem faz aniversário. Dá para mandar os parabéns pelo WhatsApp.' ], [ 185.2, '"Últimas ocorrências" mostra o que aconteceu de mais recente: atestados, advertências, ajustes de ponto e férias.' ] ]
    },
    "rh-dono": {
        t: "Painel do dono no celular",
        p: [ [ 13.6, "O Painel do dono é a versão do painel feita para o celular. No celular ele abre sozinho depois do login." ], [ 20.7, '"Atualizar" busca os números de novo. Use quando estiver com a tela aberta há muito tempo.' ], [ 26.8, '"Agora na empresa" conta quem está trabalhando, quem faltou e quem chegou atrasado, neste momento.' ], [ 33.2, '"Vai dar problema se nada for feito" traz os mesmos alertas antecipados do painel, em forma de lista curta.' ], [ 40.5, '"Ver todos" abre a lista completa dos alertas.' ], [ 44.3, '"Ver o tempo real" abre a lista de presença com cada funcionário e o horário de cada batida.' ], [ 50.6, '"Esperando você" mostra o que depende da sua decisão.' ], [ 54.8, "Pedidos dos funcionários são os pedidos feitos pelo portal: folga, vale, ajuste de ponto. Toque para decidir." ], [ 62.4, "Pontos para revisar são as batidas que a inteligência artificial separou para você conferir." ], [ 68.7, '"Dinheiro do mês" mostra quanto a folha vai custar, com os encargos, e quanto há de horas no banco.' ], [ 75, '"Folha" abre a folha do mês.' ], [ 77.7, '"Banco de horas" abre os saldos de cada funcionário.' ] ]
    },
    "rh-alertas": {
        t: "Alerta antes do problema",
        p: [ [ 11.4, 'Esta aula mostra o alerta antecipado. Ele fica no alto do painel com o título "Vai dar problema se nada for feito".' ], [ 19, "O sistema lê o ponto e as escalas de todos os dias e calcula o que vai acontecer se nada mudar. Por exemplo: um funcionário que já fez muitas horas extras e vai passar do limite na sexta, ou alguém que vai trabalhar o sétimo dia seguido sem folga." ], [ 34.2, "Cada linha diz quem, o que e quando. O problema mais próximo aparece primeiro." ], [ 39.6, '"Resolver" abre a tela certa com a correção sugerida: trocar a folga, ajustar a escala ou lançar a compensação.' ], [ 47.1, 'Quando você resolve, o alerta some sozinho. Se nada for feito, ele vira uma pendência em "Atenção" no dia do problema.' ], [ 55, 'Os prazos que já passaram também entram na contagem de "prazos pedindo atenção".' ] ]
    },
    "rh-colab": {
        t: "Funcionários",
        p: [ [ 7.7, "Funcionários é o cadastro de toda a equipe. Daqui saem o ponto, a folha, os documentos e o acesso ao portal." ], [ 15, 'A tela tem duas abas. "Funcionários" é a lista da equipe.' ], [ 19.3, '"Lojas" é o cadastro das lojas, com o endereço e a localização no mapa. Cadastre as lojas antes dos funcionários.' ], [ 26.9, "O filtro de situação mostra os ativos, os desligados ou todos. Os desligados continuam guardados para consultas e relatórios." ], [ 35.7, '"Importar planilha" traz a equipe inteira de uma vez a partir de um arquivo do Excel. Há um modelo para baixar, com as colunas certas.' ], [ 43.9, '"Cadastrar funcionário" abre a ficha de um funcionário novo.' ], [ 48.4, "A tabela mostra cada funcionário com setor, tipo de contrato, data de admissão, salário e situação. Clique no título de uma coluna para ordenar." ], [ 58, "A caixa de marcar seleciona vários funcionários ao mesmo tempo, para ações em grupo: reajuste de salário, troca de escala ou envio de documento." ], [ 67.5, '"Abrir" mostra a ficha completa do funcionário: dados, contrato, documentos, histórico, ponto e banco de horas. Na ficha ficam também os botões "Promover" e "Documentos de admissão".' ] ]
    },
    "rh-colab-novo": {
        t: "Cadastrar um funcionário",
        p: [ [ 8.2, "A ficha de cadastro tem tudo o que o sistema precisa. Os dados vão sozinhos para contratos, holerites e eSocial. Vamos campo por campo." ], [ 17.2, "Nome completo, igual ao documento." ], [ 20.3, "O CPF é obrigatório. É com ele que o funcionário entra no Portal do Colaborador. O sistema confere se o número é válido." ], [ 28.4, "RG e órgão emissor, como está no documento." ], [ 32.2, "PIS, PASEP ou NIT: o número do trabalhador no governo. Aparece na carteira de trabalho digital." ], [ 39.1, "Data de nascimento. Ela libera o aviso de aniversário e confere a idade para jovem aprendiz e estágio." ], [ 46.4, "Nome da mãe, pedido pelo eSocial." ], [ 49.8, "Telefone com DDD. Ele é usado para os avisos pelo WhatsApp e para o botão de conversar." ], [ 56, "E-mail, opcional. Serve para mandar documentos e o acesso do portal." ], [ 61, "Senha do portal: já vem uma senha gerada. Entregue ao funcionário com o código da empresa. No primeiro acesso ele pode trocar." ], [ 69.2, '"Gerar" cria outra senha, se você quiser.' ], [ 72.6, "CEP: ao digitar, o endereço é preenchido sozinho." ], [ 76.5, "Endereço com número e complemento." ], [ 79.8, "Cidade e estado." ], [ 82.2, "Cargo, como vai aparecer no contrato e no holerite." ], [ 86.1, "CBO é o código oficial do cargo. Ao escrever o cargo, o sistema sugere o código." ], [ 92.2, "Departamento ou setor, para separar nos relatórios." ], [ 96.4, "Data de admissão. Ela conta os prazos: fim da experiência, férias e exame periódico." ], [ 102.5, "Regime de contratação: CLT por prazo indeterminado, experiência de 45 mais 45 dias, estágio, jovem aprendiz, PJ e outros. Na experiência, o sistema avisa antes do fim de cada período." ], [ 116.4, '"Loja" é a loja em que o funcionário bate o ponto. O celular confere a localização dessa loja na hora da marcação.' ], [ 123.9, "Loja onde a pessoa trabalha. O ponto pelo rosto confere se a batida foi feita na loja certa." ], [ 130.3, "Escala de trabalho: os dias e horários que a pessoa cumpre. É a escala que calcula atrasos, horas extras e banco de horas." ], [ 138.6, "Salário base, o valor da carteira." ], [ 141.8, "Dependentes para o imposto de renda, que diminuem o desconto do IRRF." ], [ 147.4, "Situação: ativo, afastado ou desligado." ], [ 151.1, "Banco ou chave Pix, para o pagamento do salário." ], [ 155, "Horário de trabalho mostra o horário que vem da escala." ], [ 159, 'Marque "usar horário individual" quando esta pessoa tem um horário diferente da escala. O horário dela passa a valer só para ela.' ], [ 167.2, "Dependentes: filhos e cônjuge, para salário-família, plano de saúde e imposto de renda." ], [ 173.3, '"Adicionar dependente" abre uma linha para nome, parentesco e data de nascimento.' ], [ 179, "A caixa da LGPD registra que o funcionário foi informado sobre o uso dos dados pessoais. Marque depois de avisar." ], [ 186.8, '"Cancelar" fecha sem salvar.' ], [ 189.8, '"Cadastrar" salva a ficha. O funcionário já aparece no ponto, na folha e pode entrar no portal.' ] ]
    },
    "rh-lojas": {
        t: "Lojas e localização",
        p: [ [ 9.5, "Em Funcionários, aba Lojas, ficam as lojas ou unidades da empresa." ], [ 14.7, '"Cadastrar loja" abre o cadastro de uma loja nova. Cadastre as lojas antes de cadastrar os funcionários.' ], [ 22.1, "Cada cartão mostra o nome, o endereço e quantos funcionários batem o ponto ali." ], [ 27.7, "O selo verde mostra que a loja tem localização no mapa, com o raio permitido para o ponto." ], [ 33.9, '"Ver a loja agora" mostra quem está trabalhando nessa loja neste momento.' ], [ 39.1, '"Mapa" abre a localização da loja no Google Maps.' ], [ 43.1, '"Editar" muda os dados e a localização da loja.' ] ]
    },
    "rh-loja-nova": {
        t: "Cadastrar uma loja",
        p: [ [ 7.7, "No cadastro da loja, comece pelo nome da loja ou unidade." ], [ 12.3, "O CNPJ da filial é opcional." ], [ 15.6, "Preencha o endereço." ], [ 18.1, "E a cidade. Com a cidade, o sistema já cadastra os feriados dela para esta loja." ], [ 24, '"Localizar pelo endereço" encontra a loja no mapa a partir do endereço e preenche a latitude e a longitude.' ], [ 31.4, 'Se você estiver dentro da loja, "Estou na loja agora" usa a localização do seu celular ou computador.' ], [ 38.3, "O raio é a distância permitida para bater o ponto, em metros. Cento e cinquenta metros serve para a maioria das lojas." ], [ 46.3, '"Salvar" guarda a loja. Depois, na ficha de cada funcionário, escolha a loja em que ele bate o ponto.' ] ]
    },
    "rh-foto-doc": {
        t: "Cadastro pela foto do documento",
        p: [ [ 11.9, "Esta aula mostra o cadastro pela foto do documento. Ele economiza a digitação de quase toda a ficha." ], [ 18.8, "No alto da ficha fica o botão de ler o documento. Tire a foto do RG, da CNH ou da carteira de trabalho pelo celular ou pela câmera do computador, ou escolha uma foto que já está salva." ], [ 30.9, "A inteligência artificial lê a foto e preenche o nome completo." ], [ 35.6, "Preenche o CPF e o RG." ], [ 38.6, "Preenche o PIS, quando a foto é da carteira de trabalho." ], [ 43, "A data de nascimento." ], [ 45.5, "E o nome da mãe." ], [ 47.8, "Os campos preenchidos pela leitura ficam marcados. Confira cada um, porque uma foto tremida pode confundir um número." ], [ 55.6, "O CEP e o endereço também podem vir da foto de um comprovante de residência." ], [ 61.3, "O que não está no documento você completa: cargo, admissão, regime, loja, escala e salário." ], [ 67.8, "Depois é só clicar em Cadastrar. A foto fica guardada nos documentos do funcionário." ] ]
    },
    "rh-promover": {
        t: "Promover um funcionário",
        p: [ [ 8.4, 'Na ficha do funcionário, o botão "Promover" registra uma promoção. Ele substitui o antigo plano de sucessão.' ], [ 15.7, "Escreva o novo cargo ou escolha um da lista." ], [ 19.3, "Informe o novo salário. O sistema não aceita um valor menor que o atual, porque a lei não permite reduzir o salário." ], [ 26.9, "Escolha a data em que a promoção começa." ], [ 30.3, "O motivo é opcional e aparece no histórico." ], [ 34.1, "Marcado, o sistema gera o termo aditivo de alteração de cargo e salário e manda para o funcionário assinar no portal." ], [ 41.8, '"Promover" salva. A mudança entra no histórico do funcionário. Lembre de atualizar o CBO e o eSocial.' ] ]
    },
    "rh-passos": {
        t: "Primeiros passos",
        p: [ [ 7, '"Primeiros passos no NEXUM" é o guia que mostra o que falta para deixar o sistema pronto. Ele abre pelo botão flutuante, em qualquer tela.' ], [ 15.8, "A barra no alto mostra quanto já foi feito. Os passos são: dados da empresa, logo, escalas, funcionários, loja no mapa, portal, biometria e avisos no celular." ], [ 26.2, '"Fazer" leva direto à tela de cada passo. Os passos feitos ficam riscados sozinhos.' ], [ 32.2, '"Não mostrar mais" esconde o guia de vez. Ele também some quando tudo estiver pronto.' ], [ 38, "O x fecha o guia agora. Ele continua disponível no botão flutuante." ] ]
    },
    "rh-portal": {
        t: "Central do Portal do Colaborador",
        p: [ [ 10.8, "Portal do Colaborador reúne tudo o que o funcionário faz pelo celular: pedidos, atendimentos, chat, documentos, avisos, pesquisas e o acesso ao portal." ], [ 20.7, "Os números no alto mostram o que espera o RH. O ponto vermelho marca o que precisa de atenção, e clicar num número abre a aba dele." ], [ 29.4, "Este número mostra quantos funcionários ativos já têm acesso ao portal." ], [ 34.7, "As abas ficam numa fileira só, com o número de itens esperando em cada uma. A primeira é a Caixa de entrada." ], [ 41.9, '"Pedidos" reúne ajuste de ponto, folga, adiantamento, troca de turno e documentos pedidos pelos funcionários.' ], [ 49.9, '"Atendimentos" são as conversas em que o funcionário pediu para falar com o RH no chat do portal.' ], [ 56.6, '"Chat" abre as conversas com cada funcionário.' ], [ 60.3, '"Canal de ética" recebe os relatos anônimos. Só o administrador e o RH veem.' ], [ 66, '"Pesquisas" tem o termômetro do mês, o eNPS e as pesquisas de clima.' ], [ 71.2, '"Acessos e QR Code" libera ou bloqueia o acesso de cada funcionário e mostra quem já entrou.' ], [ 77.8, "A Caixa de entrada junta, numa lista só, tudo o que o RH precisa responder: pedidos, atendimentos, mensagens, relatos novos e documentos recusados. Do mais antigo para o mais novo." ], [ 89.7, 'Cada item tem o botão certo ao lado. "Decidir" abre o pedido para aprovar ou recusar. No ajuste de ponto, aprovar já corrige as marcações.' ], [ 99.2, "Ao lado fica o QR Code do portal. O funcionário só aponta a câmera do celular para entrar no portal da sua empresa." ], [ 107.1, '"Imprimir cartaz" gera um cartaz com o QR Code e o passo a passo, para colar perto do ponto.' ], [ 113.5, "A satisfação mostra a nota que os funcionários deram aos atendimentos do RH nos últimos 90 dias." ], [ 121.1, "O assistente automático responde no portal as dúvidas comuns. O que ele não souber vira atendimento para você." ] ]
    },
    "rh-bio": {
        t: "Ponto biométrico com IA",
        p: [ [ 11.8, "Ponto biométrico com inteligência artificial é o ponto pelo rosto com prova de vida. Esta tela tem várias abas." ], [ 19.6, '"Hoje" mostra o dia atual: quem bateu, quem faltou e quem está atrasado.' ], [ 24.6, '"Calendário de batidas" mostra o mês inteiro de cada funcionário, dia por dia.' ], [ 30.3, '"IA Monitor" mostra o que a inteligência artificial percebeu: rosto parecido demais, batida fora da loja, aparelho diferente, horários fora do comum.' ], [ 41.3, '"Revisão" lista as marcações separadas para você conferir. Você aceita ou recusa cada uma, olhando a foto.' ], [ 48.4, '"Biometria" é onde você aprova o rosto que o funcionário cadastrou pelo portal. Só depois da aprovação o ponto facial dele vale.' ], [ 56.9, '"Mensal e fechamento" fecha o ponto do mês e gera o espelho de cada funcionário para assinar.' ], [ 63, '"Justificativas" traz as justificativas de falta e atraso mandadas pelo portal, com atestado quando houver.' ], [ 70.7, '"Geolocalização" mostra no mapa onde cada batida foi feita e a área permitida de cada loja.' ], [ 77.4, '"Falhas de biometria" lista as tentativas que não passaram, com a foto, para você ver se foi erro ou tentativa de fraude.' ], [ 85.4, '"Exportar dia" baixa as batidas do dia em planilha.' ], [ 89.6, '"Ponto manual" registra a batida de quem esqueceu, com o motivo. Fica gravado no histórico, como pede a lei.' ], [ 96.7, '"Abrir modo totem" transforma um tablet ou computador da loja em relógio de ponto. O funcionário olha para a tela e a batida é registrada.' ], [ 105.6, "Os quadros resumem o dia: quantos já têm biometria aprovada, os atrasos, as marcações para revisar e as falhas. Clique em um quadro para abrir a lista." ], [ 115.5, '"Avisar ausentes" manda mensagem para quem ainda não bateu o ponto.' ], [ 120.4, '"Últimas marcações de hoje" mostra cada batida na hora em que acontece, com foto e local.' ], [ 126.5, "Os filtros separam presentes, ausentes, quem já saiu, quem ainda vai entrar, afastados e atrasados." ], [ 133.5, '"Detalhes" mostra as batidas do dia com foto, local e aparelho.' ], [ 138.2, '"Editar" corrige uma marcação. A correção fica registrada com o motivo.' ], [ 143.6, '"Atrasados hoje" lista quem chegou depois da tolerância e quantos minutos.' ] ]
    },
    "rh-tempo": {
        t: "Painel em tempo real",
        p: [ [ 7.7, "O painel em tempo real mostra quem está na loja agora. Ele se atualiza a cada batida, sem precisar recarregar." ], [ 15.5, "No alto aparecem os alertas antecipados do dia." ], [ 19.5, '"Exportar dia" baixa a lista do dia em planilha.' ], [ 23.4, '"Ponto manual" registra a batida de quem esqueceu, com o motivo.' ], [ 27.9, '"Abrir modo totem" liga o relógio de ponto facial neste aparelho.' ], [ 32.8, "Os quadros mostram quantos têm biometria aprovada, os atrasos de hoje com a tolerância, as marcações para revisar e as falhas da biometria." ], [ 42.1, '"Status em tempo real" é a lista de cada funcionário com a situação agora: trabalhando, em intervalo, saiu ou ausente.' ], [ 49.8, '"Avisar ausentes" manda uma mensagem para quem ainda não bateu o ponto.' ], [ 55, "A busca encontra um funcionário na lista." ], [ 58.3, "Os filtros mostram todos, os presentes, os ausentes e quem já saiu." ], [ 63.5, "E também quem ainda vai entrar, os afastados ou de folga, e os atrasados." ], [ 69, '"Detalhes" abre as batidas do dia com foto e local.' ], [ 73, '"Editar" corrige uma batida com o motivo.' ], [ 76.5, '"Últimas marcações de hoje" mostra cada batida assim que acontece.' ], [ 81.6, '"Atrasados hoje" lista quem passou da tolerância e quanto.' ] ]
    },
    "rh-ponto": {
        t: "Cartão ponto",
        p: [ [ 7.5, "O cartão ponto mostra as marcações de cada dia e o espelho do mês, com as horas trabalhadas já calculadas." ], [ 14.6, 'A aba "Registros do dia" mostra todos os funcionários em um dia.' ], [ 19.4, 'A aba "Espelho mensal" mostra o mês inteiro de um funcionário, dia por dia, com horas, extras, faltas e saldo. É o documento que ele assina pelo portal.' ], [ 29.3, "O campo de data escolhe o dia que você quer ver." ], [ 33.2, "A tabela mostra cada funcionário, as batidas do dia e o total trabalhado." ], [ 38.8, '"Marcar agora" registra uma batida no horário atual para esse funcionário.' ], [ 43.9, '"Ajustar" corrige as marcações do dia, com o motivo. O ajuste fica no histórico e aparece no espelho.' ] ]
    },
    "rh-escala": {
        t: "Escala do mês",
        p: [ [ 7.9, "Escala do mês mostra o mês inteiro de todos os funcionários: quem trabalha e quem folga em cada dia." ], [ 14.7, 'A tela tem duas abas: "Escala do mês" e "Domingos e feriados", com o rodízio de quem trabalha nesses dias.' ], [ 21.8, "As setas trocam de mês." ], [ 24.5, "O filtro mostra só uma loja." ], [ 27.6, "Cada linha é um funcionário. Em azul aparece a hora de entrada nos dias de trabalho; em cinza, as folgas; em amarelo, os feriados; e em verde, as férias." ], [ 37.7, 'Na última linha, "Trabalhando" conta quantas pessoas estão escaladas em cada dia, para ver na hora os dias com pouca gente.' ], [ 45.8, '"Imprimir" gera a escala do mês para colar na loja.' ], [ 49.7, "A escala sai do cadastro de cada funcionário, das exceções e da escala de domingos. Para mudar um dia, use a aba Domingos e feriados ou a ficha do funcionário." ] ]
    },
    "rh-bh": {
        t: "Banco de horas",
        p: [ [ 7, "O banco de horas guarda as horas a mais e a menos de cada funcionário." ], [ 11.9, '"Recalcular" refaz os saldos a partir do ponto. Use depois de ajustar marcações antigas.' ], [ 18.4, '"Salvar fechamento" fecha o mês do banco. As horas daquele mês ficam travadas.' ], [ 23.9, '"Compensação" lança folgas ou saídas mais cedo para descontar do saldo.' ], [ 29.1, '"Pagar horas" transforma horas do banco em hora extra paga na folha.' ], [ 33.8, '"Imprimir ou exportar" gera o relatório dos saldos.' ], [ 37.7, '"Sugestões para zerar o banco de horas" propõe folgas nos dias em que a loja tem mais gente.' ], [ 44.1, "Clique em uma sugestão para lançar a folga." ], [ 47.7, "A tabela mostra o saldo de cada funcionário. Positivo são horas a favor dele; negativo, horas devidas." ], [ 54.9, '"Extrato" mostra cada lançamento, com data e motivo.' ], [ 59, '"Lançar" adiciona horas a mais ou a menos com o motivo, por exemplo um inventário.' ] ]
    },
    "rh-sug-folga": {
        t: "Sugestões para zerar o banco de horas",
        p: [ [ 11.5, "Esta aula mostra as sugestões de folga para zerar o banco de horas." ], [ 16.5, "O sistema olha quem tem saldo alto e escolhe os dias com mais gente na loja, sem deixar a loja abaixo do mínimo." ], [ 24, "Cada sugestão mostra o dia e quantas horas a folga desconta." ], [ 28.7, "Há outras datas para escolher." ], [ 31.5, "Escolha a que for melhor para a loja." ], [ 34.6, "Ao clicar, aparece a confirmação. Confirmando, a folga é lançada no banco, entra na escala do funcionário e ele é avisado pelo portal." ], [ 43.4, "O saldo na tabela já cai na hora." ], [ 46.7, '"Extrato" mostra a folga lançada, com a data.' ] ]
    },
    "rh-atest": {
        t: "Atestados",
        p: [ [ 7.4, "Atestados guarda os atestados médicos e as declarações de cada funcionário." ], [ 13, '"Registrar atestado" abre o formulário: funcionário, data, quantos dias, CID se houver, e a foto do documento. Os dias de atestado não contam como falta no ponto nem no banco de horas.' ], [ 25.3, "A tabela mostra a data, o funcionário, o tipo e a descrição." ], [ 29.8, "Os atestados mandados pelo portal também aparecem aqui, depois que você aprova a justificativa." ], [ 36.7, '"Excluir" apaga um atestado lançado por engano. Logo depois aparece o botão Desfazer.' ] ]
    },
    "rh-desfazer": {
        t: "Botão Desfazer",
        p: [ [ 7.5, "Esta aula mostra o botão Desfazer, que protege contra exclusões por engano." ], [ 12.8, "Quando você exclui um registro, como um atestado, uma ocorrência ou um lançamento, aparece uma barra embaixo com o botão Desfazer." ], [ 21.2, "Clique em Desfazer em até alguns segundos e o registro volta como estava." ], [ 26.5, "Se a barra sumir, a exclusão vale. Por isso o sistema sempre pede confirmação antes de excluir algo importante." ] ]
    },
    "rh-ferias": {
        t: "Férias",
        p: [ [ 5.8, "Férias controla os períodos de cada funcionário, do direito à data limite." ], [ 11.1, '"Férias coletivas" programa as férias de vários funcionários ao mesmo tempo, por loja ou setor.' ], [ 17.6, '"Controle de períodos" mostra cada funcionário com o período aquisitivo em aberto e até quando as férias precisam ser dadas.' ], [ 26, '"Programar férias" abre o formulário: funcionário, início, dias, venda de um terço e adiantamento do décimo terceiro. O valor é calculado na hora.' ], [ 35.6, "A tabela mostra admissão, período em aberto, data limite e situação. Vermelho é férias vencendo, quando a empresa teria que pagar em dobro." ], [ 44.8, '"Férias programadas e concedidas" lista as férias já marcadas e as já tiradas.' ], [ 50.5, "Com início, retorno, quantidade de dias e o valor líquido." ], [ 55.1, '"Aviso e recibo" gera o aviso de férias e o recibo para assinar, já preenchidos. O aviso precisa ser entregue trinta dias antes.' ], [ 63.7, '"Excluir" cancela umas férias programadas.' ] ]
    },
    "rh-folha-vazia": {
        t: "Gerar a folha do mês",
        p: [ [ 7, "A tela Holerite é onde se faz a folha de pagamento do mês. Quando a folha do mês ainda não existe, ela começa assim." ], [ 14.6, '"Enviar ao contador" manda os arquivos da folha para o escritório de contabilidade.' ], [ 20.1, '"Fechamento do mês" abre o passo a passo do fechamento.' ], [ 24.2, 'A aba "Folha mensal" é a folha de salários.' ], [ 27.9, 'A aba "Décimo terceiro" calcula a primeira e a segunda parcela do décimo terceiro salário.' ], [ 34.2, 'Em "Competência" você escolhe o mês da folha.' ], [ 37.8, '"Gerar folha" cria a folha do mês com todos os funcionários ativos, os salários e os descontos de INSS, IRRF e FGTS já calculados pela tabela de 2026.' ] ]
    },
    "rh-folha": {
        t: "Holerite e fechamento",
        p: [ [ 8.8, "Com a folha gerada, aparecem todas as ferramentas do mês." ], [ 13.4, '"Importar do ponto" traz as horas extras, faltas, atrasos e adicional noturno do cartão ponto para a folha.' ], [ 20.6, '"Mais ações" guarda as opções menos usadas: exportar a folha em planilha, descartar a folha para gerar de novo e anexar o comprovante de pagamento de cada funcionário.' ], [ 31.5, '"Holerites" gera o holerite de cada funcionário em PDF e manda para o portal, onde ele confere e assina.' ], [ 38.4, '"Fechar folha" trava os valores do mês. Depois de fechada, nada muda sem reabrir.' ], [ 44.3, '"Portal: assinaturas e pagamento" mostra quem já aceitou o holerite e quem recusou.' ], [ 50, 'Este aviso lembra de importar o ponto antes de fechar. "Importar do ponto agora" faz isso na hora.' ], [ 56.4, "O filtro de funcionário mostra a folha de uma pessoa só." ], [ 60.8, "A tabela mostra, para cada funcionário: salário, adicionais, valores do ponto, INSS, IRRF, outros descontos, líquido a receber e o FGTS que a empresa deposita." ], [ 72.4, 'Em "Adicionais" você lança comissão, gratificação, prêmio ou insalubridade. O imposto é recalculado na hora.' ], [ 80, 'Em "Outros descontos" entram vale, adiantamento, consignado e o que mais for descontar. Os vales aprovados no portal já vêm lançados.' ] ]
    },
    "rh-fech-auto": {
        t: "Fechamento do mês em 1 clique",
        p: [ [ 9, "O fechamento do mês reúne em uma tela tudo o que precisa ser feito para encerrar o mês." ], [ 15.1, '"Fazer tudo agora" passa por todos os passos sozinho e para só onde precisar da sua decisão.' ], [ 21.3, "Escolha o mês que vai fechar." ], [ 24, 'Primeiro passo: o ponto. "Abrir o ponto" mostra quem tem marcação faltando ou para revisar.' ], [ 30.4, 'Segundo passo: os pedidos do portal. "Ver pedidos" mostra o que ainda não foi decidido.' ], [ 36.4, 'Terceiro passo: a folha. "Abrir a folha" gera ou confere a folha do mês.' ], [ 41.5, '"Gerar arquivos" prepara os arquivos fiscais do ponto, os espelhos para assinar e o pacote do contador.' ], [ 48.4, '"Fechar" sai sem concluir. O que já foi feito fica salvo.' ], [ 52.7, '"Concluir o fechamento" encerra o mês e mostra o resultado.' ] ]
    },
    "rh-fech-fim": {
        t: "Resultado do fechamento",
        p: [ [ 6.4, "Este é o resultado do fechamento: o resumo do mês e o que foi feito." ], [ 11.3, "O resumo mostra quantos funcionários, o total de salários, horas extras e descontos, e quantos espelhos e holerites foram para assinatura." ], [ 20.3, '"Marcar salários pagos" registra o pagamento. Os funcionários veem no portal que o salário foi pago.' ], [ 27, '"Enviar ao contador" manda a folha e os arquivos para a contabilidade.' ], [ 31.9, "O x fecha o resumo. Ele fica guardado no histórico do mês." ] ]
    },
    "rh-contador-auto": {
        t: "Entrega automática ao contador",
        p: [ [ 10.4, "A entrega ao contador manda os arquivos do mês para o escritório de contabilidade." ], [ 15.9, "Coloque o WhatsApp do contador. É para esse número que vai o aviso com os arquivos." ], [ 21.6, 'Marcando "Entregar sozinho ao fechar a folha", a entrega acontece automaticamente toda vez que você fecha a folha.' ], [ 29.2, '"Salvar" guarda o número e a escolha.' ], [ 32.3, '"Planilha do mês" é a folha completa em Excel.' ], [ 35.9, '"Lançamentos contábeis" é o arquivo para importar no sistema da contabilidade.' ], [ 41.6, '"Eventos por funcionário" lista cada provento e desconto de cada pessoa.' ], [ 46.7, '"Códigos de contas e eventos" deixa você usar os mesmos códigos que o seu contador usa.' ], [ 53, 'Em "Código no plano de contas" você digita o código de cada conta, como salários ou INSS.' ], [ 60, '"Marcar como enviado" registra que o contador recebeu. Ele também consegue ver a entrega no painel do contador.' ], [ 67.2, '"Fechar" sai da tela.' ] ]
    },
    "rh-adiant": {
        t: "Vale pelo portal, adiantamento e comissões",
        p: [ [ 9.4, "Em Adiantamentos e Vales, o quadro do alto define como funciona o vale pelo portal." ], [ 15.3, '"Liberado" deixa o funcionário pedir vale pelo portal. Desmarcado, o cartão de vale some do portal. Nem toda empresa dá vale.' ], [ 23.8, "O percentual é o máximo que cada um pode pedir por mês." ], [ 28.3, "Se a empresa paga adiantamento fixo, escolha o dia: quinze ou vinte. O funcionário escolhe no portal se quer receber, e ao aprovar o termo vai sozinho para ele assinar." ], [ 38.9, "Se a empresa não paga adiantamento, dá para pagar as comissões nesse dia." ], [ 44.1, '"Salvar datas" guarda. As datas aparecem no quadro-resumo dos contratos.' ], [ 49.6, "Embaixo ficam os vales e adiantamentos lançados, que são descontados na folha do mês." ] ]
    },
    "rh-chat": {
        t: "Chat com os funcionários",
        p: [ [ 9.6, "O chat fica em Portal do Colaborador, na aba Chat. É a conversa com os funcionários pelo portal, como um WhatsApp da empresa." ], [ 17.7, "O assistente automático responde na hora as perguntas comuns do portal: saldo do banco de horas, férias, holerite. Quando não sabe, passa para você." ], [ 27.2, "A busca encontra uma conversa pelo nome ou por qualquer palavra das mensagens." ], [ 32.8, "O lembrete automático de assinatura avisa no chat quem está há três dias sem assinar um documento." ], [ 39.8, "Cada conversa mostra o nome, a última mensagem e as mensagens não lidas. Clique para abrir." ], [ 46.5, "Escreva a mensagem neste campo e aperte Enter." ], [ 50.4, '"Respostas" traz respostas prontas para as perguntas de sempre.' ], [ 54.8, '"Sugerir com IA" escreve uma resposta educada a partir da pergunta, para você revisar e enviar.' ], [ 62.5, '"Enviar" manda a mensagem. O funcionário recebe no portal e no celular.' ] ]
    },
    "rh-com": {
        t: "Comunicados",
        p: [ [ 6.6, "Comunicados são os avisos para toda a equipe, que aparecem no início do portal." ], [ 12, '"Publicar aviso" é o formulário do comunicado.' ], [ 15.8, 'Escreva um título curto, como "Inventário no sábado às 8h".' ], [ 20.7, "Na mensagem, explique os detalhes." ], [ 23.9, '"Fixar no topo" deixa o aviso em primeiro lugar até você tirar.' ], [ 28.7, '"Pedir confirmação de ciência" coloca um botão "Li e estou ciente". Você vê quem confirmou e quando, o que vale como prova.' ], [ 36.7, '"Publicar" envia o aviso. Os funcionários recebem uma notificação no celular.' ] ]
    },
    "rh-docs": {
        t: "Contratos e documentos",
        p: [ [ 8.4, "Contratos e documentos gera os documentos do funcionário já preenchidos com os dados da ficha." ], [ 15.1, 'A aba "Contratos e termos" tem os modelos do dia a dia: contrato de experiência, prazo indeterminado, acordo de compensação, termo de uso de imagem e outros.' ], [ 25.6, '"Contratos empresariais" tem contratos da empresa, como prestação de serviço.' ], [ 31.1, '"Regimento interno" monta o regulamento da empresa para o funcionário ler e aceitar pelo portal.' ], [ 37.7, '"Meus templates" guarda os seus próprios modelos, com campos que se preenchem sozinhos.' ], [ 43.6, "Escolha o modelo do documento." ], [ 46.4, "Escolha o funcionário. Nome, CPF, cargo, salário e endereço entram sozinhos." ], [ 52.4, "Na experiência, informe a duração em dias." ], [ 56.2, "E a prorrogação." ], [ 58.4, "As atribuições do cargo são escritas a partir do cargo. Você também pode escolher outro modelo." ], [ 65.1, '"Visualizar documento" mostra o documento pronto. Dali você imprime ou manda para assinatura no portal.' ] ]
    },
    "rh-contratos": {
        t: "Contratos jurídicos e quem assinou",
        p: [ [ 8.4, "Em Contratos e documentos, todos os contratos e termos saem no padrão jurídico: número do instrumento, qualificação das partes, quadro-resumo, cláusulas numeradas, assinaturas e testemunhas." ], [ 20.9, "Escolha o modelo. São mais de trinta: contratos, aditivos, termos e documentos de desligamento." ], [ 28, "Escolha o funcionário. Os dados dele entram sozinhos." ], [ 32.2, '"Visualizar documento" abre o documento pronto para imprimir ou mandar para assinatura no portal.' ], [ 38.6, '"Enviar para todos" manda o mesmo documento para a equipe inteira, cada um com os próprios dados.' ], [ 45, '"Pacote admissional" gera todos os documentos da admissão de uma vez.' ], [ 50.3, 'Embaixo, "Contratos e termos enviados" mostra, para cada documento, quantos foram enviados, quantos assinaram, quantos faltam e quantos recusaram.' ], [ 59.6, '"Ver quem" lista os nomes. O documento assinado abre com o certificado da assinatura eletrônica, para imprimir ou baixar.' ], [ 67.5, 'E "Cobrar todos agora" lembra quem ainda não assinou.' ] ]
    },
    "rh-envio-todos": {
        t: "Enviar um documento para todos",
        p: [ [ 7.8, '"Enviar para todos" abre a lista da equipe, já marcada.' ], [ 11.9, '"Marcar todos" e "Desmarcar todos" ajudam a escolher quem recebe.' ], [ 16.7, "Cada funcionário marcado recebe o documento com os próprios dados." ], [ 21.8, "Quem ainda não tem acesso ao portal aparece apagado. Quem já tem o mesmo documento esperando assinatura vem desmarcado." ], [ 30, '"Enviar" manda para todos de uma vez. O número mostra quantos vão receber.' ] ]
    },
    "rh-pacote": {
        t: "Pacote admissional",
        p: [ [ 9.1, 'O pacote admissional aparece sozinho quando você conclui uma admissão, e também na ficha do funcionário, em "Documentos de admissão".' ], [ 17.7, "Escolha o contrato principal. O sistema já sugere pelo tipo de contratação." ], [ 23.3, "Marque os termos que vão junto: LGPD, regimento interno, uso de imagem, sigilo e entrega de uniforme." ], [ 30.5, "Vale-transporte: diga se o funcionário vai usar e o valor por dia. O termo de opção sai nos dois casos, porque quem não usa também precisa declarar." ], [ 40.4, "Se a empresa paga adiantamento quinzenal, marque se o funcionário optou. O termo de adiantamento vai junto." ], [ 47.5, '"Imprimir todos" gera os documentos para assinatura de próprio punho.' ], [ 52.4, '"Enviar para assinatura" manda tudo para o portal do funcionário de uma vez.' ] ]
    },
    "rh-convocacao": {
        t: "Convocação de escala e adicional noturno",
        p: [ [ 12.4, 'Para mudar a escala de alguém, use o modelo "Termo aditivo de alteração de escala". Ele serve de convocação para as escalas cinco por dois, seis por um, quatro por três e doze por trinta e seis.' ], [ 24.3, "No cabeçalho aparecem o número do instrumento, a data e a lei que se aplica." ], [ 29.7, "Em seguida, a qualificação da empresa e do funcionário, e o quadro-resumo com salário, valor da hora, jornada, horário e local de trabalho." ], [ 38.5, "As cláusulas explicam a nova escala com as regras da lei de cada uma: descanso semanal, domingos, compensação e o limite de horas." ], [ 47.1, "Se o horário passa das vinte e duas horas, entra a tabela do adicional noturno: minutos noturnos, hora reduzida de cinquenta e dois minutos e trinta segundos, vinte por cento sobre a hora e a estimativa do mês." ], [ 60.4, "No final ficam o local e a data, as assinaturas, as testemunhas e o código de autenticidade." ], [ 67.2, '"Enviar para assinatura no portal" manda o termo para o funcionário assinar pelo celular.' ] ]
    },
    "rh-adm": {
        t: "Admissão",
        p: [ [ 6.6, "Admissão organiza a contratação de um funcionário novo, do exame à assinatura do contrato." ], [ 12.9, '"Quanto custa contratar" calcula o custo real do funcionário por mês, antes de contratar.' ], [ 18.8, '"Nova admissão" começa o processo: dados, documentos, exame admissional, contrato e acesso ao portal, numa lista de passos.' ], [ 26.8, '"Importar do Recrutamento" traz o candidato aprovado no NEXUM Recrutamento com os dados que ele já preencheu.' ], [ 34.4, '"Conectar ao Recrutamento" liga as duas contas, se ainda não estiverem ligadas.' ], [ 39.9, "Cada admissão em andamento aparece com os passos feitos e os que faltam. Quando tudo termina, o funcionário vira ativo no cadastro." ] ]
    },
    "rh-simulador": {
        t: "Simulador de contratação",
        p: [ [ 9.6, "O simulador mostra quanto um funcionário vai custar por mês." ], [ 14.2, "Escreva o cargo." ], [ 16.4, "O salário." ], [ 18.3, "A loja." ], [ 20, "O regime da empresa: Simples Nacional ou Lucro Presumido e Real. No Simples, a empresa não paga a parte patronal do INSS." ], [ 28.8, "O vale-transporte por dia." ], [ 31.6, "Os dias de trabalho no mês." ], [ 34.6, "Outros benefícios, como vale-alimentação." ], [ 38.1, "E as horas extras previstas." ], [ 41, "O resultado aparece na hora: salário, FGTS, provisão de férias e décimo terceiro, encargos e benefícios. O total é o custo real por mês." ], [ 51.1, '"Começar a admissão" já abre a admissão com esses dados.' ], [ 55.4, '"Fechar" sai do simulador.' ] ]
    },
    "rh-resc": {
        t: "Demissão",
        p: [ [ 5.1, "Demissão calcula a rescisão e organiza o desligamento." ], [ 9.4, '"Aviso prévio" gera o aviso, trabalhado ou indenizado.' ], [ 13.6, '"Não prorrogação da experiência" gera o comunicado de fim do contrato de experiência.' ], [ 19.4, '"Carta de dispensa" gera a carta para o funcionário.' ], [ 23.4, '"Calculadora de décimo terceiro" calcula o décimo terceiro proporcional.' ], [ 28.7, '"Reativar desligado" traz de volta um funcionário que foi desligado por engano ou recontratado.' ], [ 35.3, 'A aba "Calculadora de rescisão" faz a conta.' ], [ 38.8, '"Processos de desligamento" acompanha cada desligamento: exame demissional, documentos, pagamento e eSocial.' ], [ 46.4, "Escolha o funcionário. Salário e admissão entram sozinhos." ], [ 51, "Confira o salário base." ], [ 53.6, "E a admissão." ], [ 55.6, "Informe o último dia trabalhado." ], [ 58.9, "Escolha o motivo: sem justa causa, pedido de demissão, justa causa, acordo e outros. Cada motivo muda as verbas." ], [ 67.1, "Aviso prévio indenizado ou trabalhado. Os dias proporcionais ao tempo de casa são calculados sozinhos." ], [ 74.5, "Informe se há férias vencidas." ], [ 77.5, "O saldo do FGTS, para calcular a multa de quarenta por cento." ], [ 82.4, "E outros descontos." ], [ 84.8, "O resultado mostra cada verba: saldo de salário, aviso, férias com um terço, décimo terceiro, multa do FGTS e descontos, com o líquido e o prazo de pagamento." ] ]
    },
    "rh-config": {
        t: "Configurações",
        p: [ [ 7, "Configurações reúne os dados da empresa e as regras do sistema." ], [ 11.8, 'No alto ficam as abas: "Configurações" com os dados da empresa e as regras.' ], [ 17.1, '"Obrigações e eSocial" mostra os prazos do mês: FGTS, INSS, eSocial e o que mais vence.' ], [ 24.5, '"Convenção coletiva" guarda o piso, os reajustes e as regras do sindicato da sua categoria.' ], [ 31, '"Sugestões e melhorias" é onde você manda ideias para a NEXUM e acompanha o que já foi feito.' ], [ 37.2, '"Treinamento" tem todas as videoaulas para rever quando quiser.' ], [ 41.7, "A busca encontra qualquer configuração pelo nome." ], [ 45.6, '"Empresa" tem os dados da empresa.' ], [ 48.8, '"Escalas e feriados" cria as escalas de trabalho e importa os feriados do estado e da cidade.' ], [ 55.3, '"Integração do funcionário novo" é onde ficam os passos de boas-vindas que o funcionário cumpre no portal.' ], [ 62.2, '"Usuários" cria os acessos do RH, dos gestores e do contador, cada um com a sua permissão.' ], [ 68.1, '"Contabilidade" tem os dados do escritório de contabilidade.' ], [ 72.7, '"Tabelas legais" mostra as tabelas do INSS, do IRRF e do salário mínimo.' ], [ 78.8, '"Plano" mostra a sua assinatura e a renovação.' ], [ 82.4, '"IA e conexões" liga o NEXUM a outros serviços, como a inteligência artificial e o WhatsApp.' ], [ 90.1, '"Dados e backup" baixa uma cópia de todos os dados da empresa.' ], [ 94.7, "Na aba Empresa, comece pela razão social." ], [ 98.3, "O CNPJ." ], [ 100.6, "O responsável legal, que aparece nos contratos." ], [ 104.3, "O endereço." ], [ 106.3, "A cidade." ], [ 108.3, "E a jornada semanal, normalmente quarenta e quatro horas." ], [ 112.7, '"Salvar dados da empresa" guarda tudo.' ], [ 116.1, '"Resumo do dia no celular" manda para você, todo dia, quem faltou, quem atrasou e o que vence.' ], [ 122.3, "Marque para receber." ] ]
    },
    "rh-feriados": {
        t: "Feriados do estado e da cidade",
        p: [ [ 10.6, "Esta tela importa os feriados do estado e da cidade, para o ponto calcular certo os dias de feriado." ], [ 17.5, "Escolha o estado." ], [ 19.7, "Escreva a cidade." ], [ 22.1, "Aparece a lista de feriados estaduais e municipais. Marque os que valem para a sua empresa." ], [ 28.5, '"Importar marcados" adiciona os feriados ao calendário. Os feriados nacionais já vêm prontos.' ], [ 35.1, '"Cancelar" fecha sem importar.' ] ]
    },
    "rh-escdom": {
        t: "Escala de domingos e feriados",
        p: [ [ 12.1, "A escala de domingos e feriados fica em Escala do mês, na aba Domingos e feriados. Ela divide de forma justa quem trabalha em cada domingo e feriado." ], [ 21.9, "Escolha a loja." ], [ 24.1, '"Gerar escala" monta o rodízio dos próximos meses, respeitando a lei: pelo menos um domingo de folga a cada três para o comércio, e o mínimo de gente na loja.' ], [ 34.1, "A escala gerada mostra a data em que foi feita." ], [ 37.9, "Cada coluna é um domingo ou feriado. Cada linha é um funcionário." ], [ 42.7, "T quer dizer que trabalha nesse dia." ], [ 46, "F quer dizer folga. Clique em uma letra para trocar." ], [ 50.3, '"Aplicar na jornada" coloca a escala no ponto de cada funcionário.' ], [ 55.2, '"Imprimir" gera a escala para colar no mural da loja.' ] ]
    },
    "rh-escdom-aplicar": {
        t: "Aplicar a escala no ponto",
        p: [ [ 8.3, "Ao aplicar a escala, você define o horário dos domingos e feriados." ], [ 13.2, "A hora de entrada." ], [ 15.5, "A hora de saída." ], [ 17.7, "E o intervalo em minutos." ], [ 20.3, "Marque a folga compensatória para o sistema dar uma folga nos seis dias seguintes, no dia com mais gente na loja." ], [ 28, '"Aplicar" coloca tudo na jornada. O funcionário vê os dias na escala dele, no portal.' ], [ 33.9, '"Cancelar" volta sem aplicar.' ] ]
    },
    "rh-ia": {
        t: "Consultor CLT com IA",
        p: [ [ 8.7, "O Consultor CLT responde as dúvidas de legislação trabalhista com inteligência artificial." ], [ 15.6, "Embaixo estão perguntas comuns. Clique em uma para perguntar." ], [ 20.2, "Por exemplo, se dá para descontar a falta junto com o descanso semanal." ], [ 25.1, "Os prazos do eSocial." ], [ 27.7, "Como funciona o banco de horas." ], [ 30.6, "Ou quando a advertência pode virar justa causa." ], [ 34.4, "Também pode escrever a sua pergunta aqui." ], [ 38, '"Perguntar" mostra a resposta, com o artigo da lei. Para decisões importantes, confirme com o seu contador ou advogado.' ] ]
    },
    "rh-relat": {
        t: "Relatórios",
        p: [ [ 7.2, "Relatórios reúne os números e os arquivos do mês." ], [ 11, '"Resumo do mês" mostra o mês da empresa em uma página.' ], [ 15.3, '"Pacote do contador" junta folha, ponto e documentos em um arquivo só.' ], [ 20.4, '"Informes de rendimentos" gera o informe anual de cada funcionário para o imposto de renda.' ], [ 26.6, '"Arquivos fiscais do ponto", o AFD e o AEJ, são os arquivos que a fiscalização do trabalho pode pedir.' ], [ 34, '"Indicadores por loja" compara as lojas.' ], [ 37.6, "A tabela mostra ativos, salários, custo, horas extras, faltas, atrasos e rotatividade de cada loja." ], [ 45.1, "Escolha o mês." ], [ 47.1, "E o ano." ], [ 48.9, '"Adicionar a logo da empresa" coloca a sua logo nos relatórios.' ], [ 53.7, '"Gerar PDF" baixa o relatório.' ] ]
    },
    "rh-relatorio": {
        t: "Relatório do mês com o NEXUM",
        p: [ [ 9, "No começo de cada mês, o painel mostra o relatório do mês anterior com o NEXUM." ], [ 14.5, "Ele conta quantos funcionários, quantas batidas de ponto, quantos holerites e documentos foram assinados, e quantas horas de trabalho o sistema economizou." ], [ 24.6, '"Baixar em PDF" salva o relatório para mostrar aos sócios.' ], [ 29, '"Entendi" esconde o relatório até o próximo mês.' ] ]
    },
    "rh-custo": {
        t: "Custo da folha em tempo real",
        p: [ [ 9.1, 'O cartão "Custo da folha até hoje" fica no painel inicial e no painel do dono.' ], [ 14.6, "À esquerda, o gasto até hoje: a parte dos salários dos dias que já passaram, mais as horas extras, o adicional noturno e o DSR calculados pelo ponto batido." ], [ 25.4, "Logo abaixo aparece quanto foi de hora extra no mês, em horas e em reais." ], [ 30.6, "À direita, a previsão do mês: o salário do mês inteiro mais as horas extras no mesmo ritmo dos dias que já passaram, já com os encargos." ], [ 39.9, "A barra compara a previsão com o teto. Fica laranja perto do limite e vermelha quando passa." ], [ 46.1, "Quando a previsão chega a noventa por cento do teto, aparece o alerta com os nomes de quem mais fez hora extra." ], [ 53.3, '"Definir o teto" guarda quanto a empresa quer gastar no máximo com a folha por mês.' ], [ 59, '"Como é calculado" explica cada parte da conta. É uma estimativa para acompanhar o mês. O valor exato sai na folha.' ] ]
    },
    "rh-devolucao": {
        t: "Devolução no desligamento",
        p: [ [ 9.9, 'Na calculadora de rescisão, depois de escolher o funcionário, aparece o quadro "Devolução de materiais". O botão "Conferir devolução" abre esta janela.' ], [ 19.7, "A lista mostra tudo o que o sistema sabe que está com a pessoa: uniformes e aparelhos entregues e os equipamentos de proteção." ], [ 27.8, "Marque a caixa do que foi devolvido." ], [ 31.1, "E escolha o estado: em bom estado, com desgaste natural, danificado ou incompleto." ], [ 37, '"Registrar um item que não estava no sistema" serve para crachá, chave ou qualquer coisa que não tinha sido cadastrada.' ], [ 44.6, "Escolha o tipo." ], [ 46.7, "Escreva o item e ele entra como devolvido." ], [ 50.4, '"Salvar devolução" registra a data e o estado de cada item.' ], [ 54.8, '"Imprimir termo" gera o termo de devolução com o que foi devolvido e o que ficou pendente, com lugar para as duas assinaturas.' ] ]
    },
    "rh-hol-email": {
        t: "Holerite em PDF por e-mail",
        p: [ [ 9.3, 'Na folha do mês, o botão "Holerites por e-mail" abre esta janela.' ], [ 13.9, "Ela mostra quantos funcionários têm e-mail no cadastro e quem está sem, para você completar." ], [ 20.1, '"Enviar" gera o holerite de cada um em PDF e manda para o e-mail da pessoa. A barra mostra o andamento.' ], [ 27.1, 'Para mandar só um, escolha o funcionário na lista da folha e use "Mandar por e-mail".' ], [ 32.6, "O holerite continua no portal para o funcionário assinar. O e-mail é um jeito a mais de receber." ] ]
    },
    "rh-avisos": {
        t: "Avisos por e-mail e WhatsApp",
        p: [ [ 9, "Os avisos automáticos ficam em Configurações, na aba Empresa." ], [ 13.8, 'O quadro "Avisos automáticos" decide por onde os avisos saem.' ], [ 18.4, "Ligado, o funcionário recebe por e-mail o que já chegava no celular: holerite novo, férias, documentos para assinar, comunicados e respostas de pedidos. O RH recebe os pedidos novos." ], [ 30.6, "Ligado, o funcionário recebe também pelo WhatsApp, no número do cadastro." ], [ 35.8, "E aqui o dono recebe o resumo do dia e o relatório do mês no e-mail da empresa." ], [ 41.3, "A escolha fica guardada assim que você marca. As mensagens do chat não viram e-mail." ] ]
    },
    "rh-acesso-email": {
        t: "Acesso ao portal por e-mail",
        p: [ [ 8.6, "Ao liberar o Portal do Colaborador, aparece esta janela com o código da empresa, o CPF e a senha." ], [ 15.7, '"Mandar por e-mail" envia esses dados, com o link do portal, para o e-mail do funcionário.' ], [ 21.2, '"Copiar mensagem" copia o texto pronto.' ], [ 24.7, '"Enviar no WhatsApp" abre a conversa com a mensagem.' ], [ 28.7, "Quando o RH cria um usuário novo do sistema, a pessoa também recebe o login por e-mail, sozinha." ] ]
    },
    "rh-emerg": {
        t: "Contato de emergência",
        p: [ [ 7.7, 'Na ficha do funcionário aparece o quadro "Contato de emergência".' ], [ 12.4, "Ele mostra quem chamar, o parentesco e alguma informação importante, como alergia a remédio." ], [ 18.8, '"Ligar" já chama o número pelo celular.' ], [ 22.2, "Pode haver até dois contatos." ], [ 25.1, "Quem cadastra é o próprio funcionário, no Portal do Colaborador, em Meu perfil. Por isso aparece a data da última atualização." ] ]
    },
    "rh-trein": {
        t: "Busca, trilha e aulas novas no treinamento",
        p: [ [ 12.4, "O treinamento fica em Configurações, na aba Treinamento. Enquanto alguém do RH não termina todas as aulas, o sistema mostra só o treinamento; depois libera tudo." ], [ 23.1, "A busca procura dentro do que é falado nas aulas. Digite uma palavra, como férias." ], [ 28.9, 'Cada resultado mostra a aula e o minuto em que o assunto aparece. Nas aulas já assistidas, "Ver este trecho" abre o vídeo naquele ponto.' ], [ 37.5, "O vídeo continua sem pular e sem adiantar, e passa sozinho para a próxima aula." ], [ 43.4, "Na lista, o visto marca o que já foi assistido e o cadeado o que ainda não liberou." ], [ 49, "O gestor de loja vê só as aulas do que usa no dia a dia: equipe, ponto, banco de horas, férias e chat." ], [ 55.8, 'Quando uma tela do sistema muda e a aula é refeita, aparece o aviso "O sistema mudou", com as aulas novas e as atualizadas, para assistir só o que mudou.' ] ]
    },
    "rh-agendado": {
        t: "Comunicado agendado",
        p: [ [ 7.3, 'Em Comunicados, o quadro "Publicar aviso" agora tem o campo "Agendar para".' ], [ 12.6, "Escreva o título." ], [ 14.8, "E a mensagem." ], [ 17, "Escolha o dia e a hora em que o comunicado deve sair. Deixando em branco, ele sai na hora." ], [ 23.1, 'Com a data preenchida, o botão vira "Agendar".' ], [ 26.8, 'O quadro "Agendados" mostra o que vai sair, com o dia e a hora.' ], [ 31.4, '"Cancelar" tira o comunicado da fila antes de sair.' ], [ 35.4, "Na hora marcada, o comunicado aparece no portal e todos recebem o aviso no celular, e por e-mail se a empresa ligou. Não precisa estar com o sistema aberto." ] ]
    },
    "rh-calendario": {
        t: "Calendário da equipe",
        p: [ [ 9.6, "A antiga Agenda de RH virou o Calendário da equipe." ], [ 13.7, "Os filtros, logo abaixo do mês, mostram ou escondem cada tipo: aniversários, férias, atestados e afastamentos, folgas e domingos, exames, feriados, prazos, pagamentos, admissões e compromissos." ], [ 26.4, "Cada tipo tem uma cor, e o número ao lado mostra quantos há no mês." ], [ 31.4, "Agora as férias aparecem em todos os dias, e não só no primeiro. Atestados e afastamentos também, dia a dia." ], [ 38.9, "Entram ainda as folgas dadas, a escala de domingos e feriados de cada loja e o prazo dos exames." ], [ 45.6, "As setas trocam de mês." ], [ 48.3, '"Hoje" volta para o mês atual.' ], [ 51.2, '"Próximos 30 dias" lista o que vem pela frente.' ], [ 55.2, '"Novo compromisso" acrescenta um evento seu.' ] ]
    },
    "rh-voz": {
        t: "Comando de voz",
        p: [ [ 8.1, 'O microfone fica no alto da tela, ao lado de "Ir para".' ], [ 12.3, "O microfone fica no alto da tela, ao lado da busca." ], [ 16.4, "Toque no microfone e fale o que quer fazer. Por exemplo: lançar atestado de dois dias para o Bruno a partir de hoje." ], [ 24, "O que você falou aparece escrito aqui. Também dá para digitar." ], [ 28.7, "A inteligência artificial entende o pedido e mostra exatamente o que vai fazer." ], [ 34.8, '"Confirmar" executa. Nada acontece antes de você confirmar.' ], [ 39.7, '"Não é isso" deixa corrigir o pedido.' ], [ 42.9, "Dá para lançar atestado, dar folga num dia, abrir uma tela, começar um comunicado e fazer perguntas, como quem está de férias em dezembro ou quem faltou hoje." ] ]
    },
    "rh-consulta": {
        t: "Consulta do funcionário pelo WhatsApp",
        p: [ [ 10, 'A consulta pelo WhatsApp fica em Configurações, na aba Empresa, no quadro "Avisos automáticos".' ], [ 16.7, 'Marque "Funcionário consulta pelo WhatsApp da NEXUM" e salve.' ], [ 21.3, "A partir daí, o funcionário manda saldo, holerite, férias ou escala para o WhatsApp da NEXUM e recebe a resposta na hora." ], [ 29.4, "Na primeira vez, ele confirma os três últimos dígitos do CPF. Só o número cadastrado na ficha consegue consultar." ], [ 37.7, "Depois, um menu com números deixa trocar de assunto: um, banco de horas; dois, último holerite; três, férias; quatro, escala da semana." ], [ 46.5, "Os dados são atualizados sempre que alguém do RH abre o sistema. Essas conversas não entram no atendimento da NEXUM." ] ]
    },
    "rh-desafio": {
        t: "Desafios práticos",
        p: [ [ 7.9, "No treinamento, depois de algumas aulas, aparecem os desafios práticos." ], [ 13.4, 'O quadro "Desafios práticos" mostra quantos você já fez.' ], [ 17.9, '"Fazer agora" leva para a tela certa, e uma faixa embaixo lembra o que fazer.' ], [ 23.4, "Os desafios são tarefas de verdade: cadastrar um funcionário, liberar o portal, registrar um atestado, programar férias, publicar um comunicado e montar a escala de domingos." ], [ 34.9, 'O sistema confere sozinho. Quando você termina, aparece "Desafio concluído", com o caminho de volta para o treinamento.' ], [ 42.7, "Ao terminar a aula ligada a um desafio, a oferta aparece logo abaixo do vídeo." ] ]
    },
    "rh-essencial": {
        t: "Plano Ponto Essencial",
        p: [ [ 11.7, "Esta aula é para quem tem o plano Ponto Essencial." ], [ 15.5, "No Ponto Essencial ficam liberados: funcionários, ponto pelo rosto, painel em tempo real, banco de horas, atestados, chat, portal do colaborador e holerite." ], [ 25.6, 'As outras telas aparecem no menu com um cadeado, em "Mais no Profissional". Ao clicar, aparece o que elas fazem e o botão para mudar de plano.' ], [ 34.7, "Os primeiros passos mostram o que configurar primeiro." ], [ 38.9, '"Fazer agora" vai direto ao passo.' ], [ 42, '"Ocultar" esconde o quadro.' ], [ 44.7, "Para mudar de plano, vá em Configurações, aba Plano." ] ]
    },
    "portal-login": {
        t: "Entrar no portal",
        p: [ [ 8.4, "Esta é a tela de entrada do Portal do Colaborador, no celular do funcionário." ], [ 13.7, "O código da empresa vem do RH, junto com a senha. Ele só precisa ser digitado na primeira vez." ], [ 20.5, "O usuário é o CPF, só os números." ], [ 23.9, "A senha é a que o RH entregou." ], [ 26.8, '"Mostrar senha" deixa ver o que foi digitado, para não errar.' ], [ 31, 'Marcando "Lembrar empresa e CPF", o celular guarda os dados para a próxima vez.' ], [ 36.9, '"Entrar" abre o portal. No primeiro acesso, ele pede para trocar a senha e aceitar o termo de uso dos dados.' ] ]
    },
    "portal-inicio": {
        t: "Tela inicial",
        p: [ [ 6.5, "A tela inicial reúne o que o funcionário mais usa." ], [ 10.3, '"Instalar" coloca o portal na tela do celular, como um aplicativo.' ], [ 15, "O x esconde o convite de instalar." ], [ 18.4, '"Pedir vale" pede um adiantamento do salário direto pelo celular.' ], [ 23.5, "A saudação mostra o nome do funcionário." ], [ 27, '"Registrar ponto" abre a câmera para bater o ponto pelo rosto.' ], [ 31.5, "A integração mostra as etapas de boas-vindas de quem acabou de entrar: documentos, foto, termos e vídeos." ], [ 39, "Os documentos para assinar aparecem aqui. Toque para ler e assinar." ], [ 43.9, "O espelho de ponto do mês também é assinado aqui." ], [ 47.7, "O aviso de holerite novo leva direto ao holerite." ], [ 51.7, "As mensagens do RH aparecem com o número de não lidas." ], [ 56.2, '"Avisos da empresa" mostra os comunicados do RH. Alguns pedem a confirmação de que foram lidos.' ], [ 62.9, "O mural do mês mostra as novidades da empresa." ], [ 66.8, "Os aniversariantes do mês." ], [ 69.6, "E quem completa tempo de casa." ] ]
    },
    "portal-vale": {
        t: "Pedir vale pelo celular",
        p: [ [ 8.2, "Esta aula mostra como pedir um vale, ou adiantamento, pelo celular." ], [ 13.3, 'Toque em "Pedir vale".' ], [ 15.8, "Aparece o valor disponível, que o RH define, por exemplo até quarenta por cento do salário." ], [ 22.3, "Digite o valor e, se quiser, o motivo. Toque em enviar." ], [ 26.7, "O pedido vai para o RH aprovar. A resposta chega no portal e no celular." ], [ 32, "O vale aprovado já entra como desconto no holerite do mês." ] ]
    },
    "portal-ponto": {
        t: "Bater o ponto",
        p: [ [ 6.1, "Meu ponto é a tela de bater o ponto." ], [ 9.3, "No alto, o relógio mostra a hora certa e qual é a próxima marcação: entrada, saída para o intervalo, volta ou saída." ], [ 17.1, "O botão grande registra a batida. A câmera abre e pede um movimento simples, como virar o rosto, para provar que é a pessoa ao vivo." ], [ 25.7, "Se a empresa usa a localização, a batida só vale dentro da área da loja. O celular mostra se você está dentro." ], [ 33.1, '"Marcações de hoje" mostra as batidas do dia, com o horário.' ], [ 37.6, '"Dias para justificar" lista os dias com falta ou marcação faltando.' ], [ 42.6, '"Justificar" envia o motivo ao RH, com a foto do atestado se for o caso.' ], [ 48, '"Meus comprovantes" guarda o comprovante de cada batida, como manda a lei.' ], [ 53.2, "Escolha o mês para ver os comprovantes." ] ]
    },
    "portal-ponto-offline": {
        t: "Ponto sem internet",
        p: [ [ 10.3, "Esta aula mostra o ponto sem internet." ], [ 13.8, "Se o celular estiver sem sinal na hora de bater o ponto, a batida é registrada do mesmo jeito, com a foto e o horário do aparelho." ], [ 22, "Aparece o aviso de que a batida está guardada no celular, aguardando internet." ], [ 27.6, "Ela já aparece nas marcações de hoje, com um sinal de pendente." ], [ 32.5, "Quando a internet volta, o celular envia sozinho. O RH vê que a batida foi feita sem internet e o horário original." ], [ 40.3, "Não feche o portal pelo gerenciador do celular antes de a batida ser enviada." ] ]
    },
    "portal-escala": {
        t: "Minha escala",
        p: [ [ 5.4, "Minha escala mostra os dias e horários de trabalho." ], [ 9.4, "No alto aparece a escala da pessoa." ], [ 12.5, '"Pedir folga" escolhe um dia e manda o pedido ao RH.' ], [ 16.6, '"Trocar turno" pede a troca de um dia com um colega.' ], [ 20.7, '"Próximos vinte e um dias" mostra cada dia com horário, folga, feriado ou domingo de trabalho.' ], [ 27, "O mural de trocas fica mais embaixo." ] ]
    },
    "portal-mural": {
        t: "Mural de trocas",
        p: [ [ 7.7, "O mural de trocas é onde os colegas combinam trocas de folga entre si." ], [ 13, '"Anunciar uma troca" coloca no mural o dia que você quer trocar.' ], [ 17.6, '"Meus anúncios" mostra o que você anunciou.' ], [ 21.1, '"Cancelar" tira o anúncio do mural.' ], [ 24.2, "Quando um colega aceita, aparece a proposta de troca." ], [ 28.3, '"Colegas procurando troca" mostra os anúncios dos outros.' ], [ 32.5, '"Quero trocar" faz a proposta. A troca só vale depois que o RH aprova.' ] ]
    },
    "portal-espelho": {
        t: "Espelho de ponto",
        p: [ [ 6.7, "O espelho de ponto é o resumo do mês, dia por dia." ], [ 10.6, "Escolha o mês." ], [ 12.6, '"Baixar" salva o espelho em PDF.' ], [ 15.8, "A tabela mostra cada dia com as batidas e as horas trabalhadas. No fim do mês, o RH pede a assinatura do espelho pelo portal." ] ]
    },
    "portal-bh": {
        t: "Banco de horas",
        p: [ [ 5.6, "Banco de horas mostra o saldo do funcionário." ], [ 9.4, "No alto aparece o saldo atual: positivo são horas a favor, negativo são horas a compensar." ], [ 15.9, "O extrato mostra cada movimento." ], [ 19, "Com a data, o motivo, as horas e o saldo depois de cada lançamento." ] ]
    },
    "portal-holerites": {
        t: "Holerites",
        p: [ [ 5.3, "Holerites mostra o contracheque de cada mês." ], [ 9.1, "Escolha o mês." ], [ 11.2, '"Ouvir" lê o holerite em voz alta, para quem tem dificuldade de leitura.' ], [ 16.3, '"Explicar" pede para a inteligência artificial explicar cada desconto e por que o valor mudou em relação ao mês anterior.' ], [ 24.5, '"Aceito" assina o holerite.' ], [ 27.2, '"Recuso" manda ao RH o motivo da recusa, para conferir.' ], [ 31.4, '"Comparar com o mês anterior" mostra a diferença de cada valor.' ] ]
    },
    "portal-holerite-comp": {
        t: "Holerite comparado com o mês anterior",
        p: [ [ 8, "Esta aula mostra a comparação do holerite com o mês anterior." ], [ 12.4, "Escolha o mês que quer conferir." ], [ 15.3, "A tabela coloca os dois meses lado a lado: cada provento e cada desconto, e a diferença." ], [ 21.6, "Assim o funcionário entende sozinho por que o salário mudou, por exemplo por horas extras ou uma falta." ], [ 28.1, 'Se ainda tiver dúvida, "Explicar" detalha cada linha.' ] ]
    },
    "portal-holerite-audio": {
        t: "Holerite explicado em áudio",
        p: [ [ 8.4, "Esta aula mostra o holerite explicado em áudio." ], [ 12.3, 'Toque em "Ouvir". O celular lê o holerite em voz alta: salário, cada desconto e o valor que vai cair na conta.' ], [ 19.4, "A leitura é em linguagem simples, sem siglas." ], [ 23.2, '"Explicar" mostra a explicação escrita.' ], [ 26.6, "Depois de ouvir, o funcionário pode aceitar o holerite." ] ]
    },
    "portal-ferias": {
        t: "Férias",
        p: [ [ 4.4, "Férias mostra o saldo e o histórico de férias." ], [ 8.2, '"Meu saldo" mostra quantos dias já tem direito e até quando precisa tirar.' ], [ 13.7, '"Solicitar férias" pede as datas ao RH, com a opção de vender dez dias.' ], [ 19.1, '"Férias programadas e gozadas" mostra as férias marcadas e as já tiradas, com o aviso e o recibo.' ] ]
    },
    "portal-docs": {
        t: "Documentos",
        p: [ [ 6.2, "Documentos reúne os documentos que o RH mandou: contratos, termos e comunicados." ], [ 12, "Toque no documento para ler inteiro." ], [ 15.1, '"Aceito" assina o documento. A assinatura registra data, hora, aparelho e localização.' ], [ 21.3, '"Recuso" devolve ao RH com o motivo.' ] ]
    },
    "portal-solic": {
        t: "Solicitações",
        p: [ [ 6.5, "Solicitações são os pedidos ao RH." ], [ 9.9, "Escolha o tipo: ajuste de ponto, segunda via de documento, declaração, adiantamento, folga e outros." ], [ 16.9, "No ajuste de ponto, escolha o dia." ], [ 20.1, "Escreva os horários corretos." ], [ 22.9, "E o motivo." ], [ 25, '"Enviar ao RH" manda o pedido. A resposta chega no portal.' ], [ 29.4, '"Cancelar" fecha sem enviar.' ] ]
    },
    "portal-chat": {
        t: "Chat com o RH",
        p: [ [ 6.4, "O chat com o RH é a conversa direta com o RH da empresa." ], [ 11.2, "As mensagens aparecem como num aplicativo de conversa, com o horário." ], [ 16.5, "Escreva a mensagem." ], [ 18.9, '"Enviar" manda. Perguntas simples, como o saldo do banco de horas, podem ser respondidas na hora pelo assistente.' ] ]
    },
    "portal-perfil": {
        t: "Meu perfil",
        p: [ [ 6.5, "Meu perfil mostra os dados do funcionário." ], [ 10.1, '"Pedir alteração de dados" manda ao RH a correção de endereço, telefone ou conta.' ], [ 15.7, '"Seus dados" explica como a empresa usa os dados pessoais.' ], [ 20.2, '"Baixar cópia dos meus dados" é um direito da LGPD.' ], [ 24.8, '"Pedir correção" avisa o RH de um dado errado.' ], [ 28.8, '"Seus últimos acessos" mostra quando e de qual aparelho o portal foi aberto.' ], [ 34.2, '"Lembretes de ponto" avisa no celular a hora de bater o ponto.' ], [ 38.9, '"Ligar lembretes" ativa os avisos.' ], [ 42.2, '"Celular de ponto" mostra o aparelho cadastrado para bater o ponto.' ], [ 47, '"Biometria facial" mostra se o rosto já está cadastrado e aprovado.' ], [ 52.1, '"Cadastrar meu rosto" faz o cadastro pela câmera. Depois o RH aprova.' ], [ 57.3, "Dependentes lista os dependentes cadastrados." ], [ 61.5, '"Atualizar" pede a inclusão ou a correção de um dependente.' ], [ 66, "Idioma troca o portal entre português e espanhol." ] ]
    },
    "portal-mais": {
        t: "Menu completo",
        p: [ [ 6.5, "O menu completo abre pelo botão Mais, embaixo." ], [ 10.4, 'Em "Ponto e jornada" ficam o ponto, a escala, o espelho, o banco de horas, os atestados e as horas extras.' ], [ 17.5, 'Em "Pagamentos": holerites, descontos e férias.' ], [ 21.4, 'Em "Documentos": documentos para assinar, contratos, regimento interno e comprovantes.' ], [ 27.5, 'Em "Equipe": clube de descontos e a carteirinha digital.' ], [ 31.6, 'Em "Pedidos e ajuda": agenda, solicitações, chat com o RH, reuniões, canal de ética e pesquisas.' ], [ 38.8, "O canal de ética recebe denúncias, inclusive anônimas." ], [ 43.2, '"Meu perfil" abre os dados pessoais.' ], [ 46.5, '"Sair" encerra o acesso neste celular.' ] ]
    },
    "portal-emerg": {
        t: "Contato de emergência",
        p: [ [ 7.8, "Em Meu perfil, o funcionário cadastra o contato de emergência." ], [ 12.3, "O primeiro contato é obrigatório." ], [ 15.5, "Escreva o nome." ], [ 17.6, "O parentesco." ], [ 19.8, "E o telefone com DDD." ], [ 22.7, "O segundo contato é opcional." ], [ 25.6, "Aqui vai alguma informação importante, como tipo sanguíneo ou alergia a remédio." ], [ 31.3, '"Salvar" guarda o contato. Só o RH da empresa vê.' ] ]
    },
    "rh-comport": {
        t: "Perfil comportamental",
        p: [ [ 10.6, 'Em Equipe, "Perfil comportamental" mostra quem já recebeu o questionário, quem ainda está respondendo e quem já respondeu.' ], [ 18.7, "São quarenta e seis perguntas sobre situações do dia a dia: atendimento, equipe, responsabilidade, ética, calma sob pressão, vontade de aprender, organização e foco em resultado." ], [ 30.7, '"Marcar quem não recebeu" seleciona de uma vez quem ainda não tem o questionário.' ], [ 36.3, 'Depois clique em "Enviar". A pessoa recebe a notificação e responde pelo Portal do Colaborador, no celular. Leva uns dez minutos.' ], [ 44.9, '"Ver as perguntas" mostra o questionário inteiro, do jeito que a pessoa vê.' ], [ 50, "Quando a pessoa responde, a inteligência artificial analisa sozinha. Para quem já trabalha, o resultado é destaque na função, adequado à função ou precisa desenvolver." ], [ 60.9, '"Ver análise" abre o resultado completo.' ], [ 64.4, 'Na admissão digital também aparece o botão "Enviar questionário comportamental", para avaliar antes de contratar.' ] ]
    },
    "rh-comport-res": {
        t: "Análise do perfil comportamental",
        p: [ [ 10.9, "A análise mostra a recomendação e a nota da inteligência artificial, de zero a cem, com um resumo curto." ], [ 18.1, "As barras mostram a pontuação em cada uma das oito competências." ], [ 23, "A coerência das respostas avisa se a pessoa respondeu de forma contraditória ou idealizada demais, quando todo mundo quer parecer perfeito." ], [ 32.3, "Embaixo vêm os pontos fortes, os pontos de atenção e perguntas prontas para usar na conversa de feedback." ], [ 39.6, '"Ver as respostas abertas" mostra o que a pessoa escreveu com as próprias palavras.' ], [ 45.4, '"Analisar de novo" pede uma nova análise.' ], [ 49, "Importante: não é teste psicológico. É um apoio à sua decisão, e não deve ser o único motivo para contratar, desligar ou promover alguém." ] ]
    },
    "rh-exp": {
        t: "Avaliação da experiência",
        p: [ [ 10, 'Em Avaliação de desempenho, a aba "Avaliação da experiência" acompanha quem está no período de experiência.' ], [ 17.2, "Cada funcionário com até noventa dias de casa aparece com os marcos de trinta, sessenta e noventa dias." ], [ 24.4, '"Enviar ao gerente" gera um link para o gerente avaliar pelo celular, sem precisar de login. Mande pelo WhatsApp ou por e-mail.' ], [ 32.6, "O gerente dá nota de um a cinco em pontualidade, desempenho, atendimento, qualidade do serviço, cordialidade, iniciativa, normas e organização, e diz o que recomenda." ], [ 43.7, "Quando ele responde, a nota de zero a dez aparece aqui. Sete ou mais: compensa continuar. De cinco a sete: atenção. Abaixo de cinco: não compensa." ], [ 53.7, "O Dashboard avisa quando chega uma avaliação e quando um marco está chegando sem avaliação." ] ]
    },
    "rh-exp-ver": {
        t: "Decidir depois da avaliação",
        p: [ [ 8.5, "Ao abrir a avaliação respondida, aparecem a nota, o resultado e a sugestão do sistema." ], [ 14.8, "O relatório oficial mostra a nota de cada critério, a nota final e a recomendação do gerente." ], [ 21.4, '"Baixar PDF" guarda o relatório.' ], [ 24.8, '"Prorrogar" registra a decisão e manda o termo de prorrogação para o funcionário assinar. No marco de noventa dias, o botão é "Efetivar".' ], [ 33.4, '"Encerrar no fim do prazo" registra que o contrato vai terminar na data prevista. Encerrar antes gera multa, pelos artigos 479 e 480 da CLT.' ] ]
    },
    "rh-qrloja": {
        t: "QR da loja e totem que fala",
        p: [ [ 9.3, 'Em Ponto Biométrico IA, na aba Configurar, fica o quadro "QR da loja e totem".' ], [ 16.4, "O QR da loja serve para lojas dentro de shopping, onde o GPS do celular falha." ], [ 22.5, 'Marque "Permitir bater o ponto com o QR da loja". O funcionário lê o código com o celular e depois confirma o rosto, como sempre.' ], [ 31.2, "Com a outra opção, o totem fala o nome e o horário de quem bateu o ponto. Assim a pessoa tem certeza de que registrou." ], [ 38.8, 'Clique em "Salvar".' ], [ 41, 'Logo abaixo, "Abrir a tela do QR neste aparelho" transforma um tablet ou celular velho da loja na tela do QR. No totem com câmera, o QR aparece sozinho no canto.' ] ]
    },
    "rh-qrtela": {
        t: "A tela do QR da loja",
        p: [ [ 7.7, "Esta é a tela do QR da loja. Deixe o tablet ligado na parede, perto da entrada." ], [ 13.6, "O código muda a cada 20 segundos: a barrinha azul mostra o tempo. Uma foto do QR enviada por WhatsApp não funciona depois." ], [ 22.1, 'No celular, o funcionário toca em "Bater com o QR da loja", aponta a câmera para a tela e confirma o rosto.' ], [ 29.2, 'A batida fica registrada na loja do QR, mesmo sem GPS. Para sair desta tela, toque em "Sair" no canto de cima.' ] ]
    },
    "rh-pontualidade": {
        t: "Pontualidade da semana e quem cobre outra loja",
        p: [ [ 9.2, 'No Cartão Ponto, quem bateu o ponto em outra loja ganha a etiqueta azul "cobrindo", com o nome da loja.' ], [ 15.8, "Isso acontece sozinho, pela localização ou pelo QR da loja. Não precisa ajustar nada." ], [ 22.3, 'Mais abaixo fica o quadro "Pontualidade da semana": quantos dias cada pessoa chegou no horário, com até 5 minutos de tolerância.' ], [ 30.9, "Quem fecha a semana 100% no horário ganha o selo de medalha, que também aparece no portal do funcionário. É um jeito simples de reconhecer quem é pontual." ] ]
    },
    "rh-acertou": {
        t: "A IA acertou? Questionário e experiência",
        p: [ [ 11, 'Em Equipe, Perfil comportamental, desça até o quadro "A IA acertou?".' ], [ 17.2, "Ele compara o que o questionário previu na contratação com a avaliação da experiência feita pelo gestor." ], [ 24.1, 'Se o questionário disse "recomendado" e o gestor decidiu efetivar, é um acerto. Se um disse contratar e o outro encerrar, é um erro.' ], [ 32.6, "A porcentagem no alto mostra o quanto você pode confiar no questionário nas próximas contratações." ], [ 39.7, "E quando você abre a avaliação da experiência de alguém, o sistema mostra no alto o que o questionário previu, para ajudar na decisão." ] ]
    },
    "rh-termometro": {
        t: "Termômetro do mês",
        p: [ [ 7.9, "Em Portal do Colaborador, aba Pesquisas, fica o Termômetro do mês." ], [ 12.8, "Todo dia 20 o sistema abre sozinho uma pergunta para a equipe: de 1 a 5, como foi o seu mês no trabalho? A resposta é anônima." ], [ 21.5, "As barras mostram a média de cada mês: verde é bom, laranja pede atenção e vermelho é sinal de alerta." ], [ 28.8, "Embaixo, o sistema compara com o mês anterior e diz se o clima melhorou, piorou ou está estável." ], [ 35.2, 'Se não quiser a pesquisa automática, desmarque "Abrir sozinho todo dia 20".' ], [ 40.7, '"Pesquisa eNPS" e "Nova pesquisa" abrem outras pesquisas de clima para a equipe responder pelo portal.' ] ]
    },
    "rh-donowhats": {
        t: "O dono pergunta pelo WhatsApp",
        p: [ [ 8.8, 'Em Configurações, aba Empresa, no quadro Avisos automáticos, fica a opção "O dono pergunta pelo WhatsApp".' ], [ 16.3, "Coloque até 3 números de WhatsApp de quem pode consultar." ], [ 20.9, "Crie uma senha de 4 números. Ela é pedida no WhatsApp na primeira vez." ], [ 26.3, 'Clique em "Salvar a consulta do dono".' ], [ 29.5, 'Pronto: mande para o WhatsApp da NEXUM "quem faltou hoje?" e receba a lista na hora. Também dá para perguntar quem está trabalhando, os pedidos esperando você e a estimativa da folha.' ] ]
    },
    "rh-totens": {
        t: "Totens de ponto",
        p: [ [ 9.4, 'Os totens ficam no Painel Tempo Real, no botão "Totens de ponto", e também no alto do Cartão Ponto.' ], [ 16.1, "O totem de biometria facial reconhece o rosto do funcionário, com prova de vida. O número mostra quantas batidas foram feitas hoje pelo rosto." ], [ 25.7, '"Abrir totem facial" deixa o aparelho em tela cheia, pronto para receber o ponto. Os rostos precisam estar cadastrados em Ponto Biométrico.' ], [ 34.6, "O totem de código de barras lê a carteirinha do Portal do Colaborador ou o crachá impresso." ], [ 41, '"Abrir totem com câmera" usa a câmera do celular ou do tablet da loja. Ela lê o código, bate o ponto com a data e a hora e tira uma foto de quem bateu.' ], [ 51, '"Leitor de bipagem" é para usar um leitor de código de barras USB, igual ao do caixa, ligado no computador do RH ou da loja.' ], [ 59.5, '"Imprimir crachás" gera os crachás com o código de barras de cada funcionário.' ], [ 65, "Deixe o aparelho da loja logado como gestor ou RH, com a tela ligada e com a permissão da câmera liberada." ] ]
    },
    "rh-crachas": {
        t: "Crachás com código de barras",
        p: [ [ 8.9, 'O botão "Imprimir crachás com código de barras" fica em Funcionários e também na janela dos totens.' ], [ 16, "Escolha se quer os crachás de todos os ativos ou só de uma loja." ], [ 20.9, "A lista mostra o código de cada pessoa e a versão do crachá." ], [ 25.3, 'Perdeu o crachá? "Trocar código" cria um código novo na hora. O crachá antigo para de funcionar e é recusado no totem.' ], [ 33.2, '"Gerar crachás" monta o PDF com oito crachás por folha A4, no tamanho de cartão, para recortar e plastificar.' ], [ 40.9, "O código do crachá impresso é fixo. Por isso o totem com câmera tira uma foto de quem bate o ponto, para conferir depois." ] ]
    },
    "rh-bipagem": {
        t: "Leitor de bipagem",
        p: [ [ 8.6, 'Ligue o leitor USB no computador e abra "Leitor de bipagem" na janela dos totens.' ], [ 14.5, "Escolha a loja onde o leitor está. A batida fica registrada com essa loja." ], [ 20.3, "A tela fica esperando. É só aproximar a carteirinha do Portal ou o crachá do leitor." ], [ 26.2, "Quando lê, aparece o cartão verde com o nome, se é entrada, intervalo ou saída, a hora e a data. Também tem um aviso falado." ], [ 34.4, "Se a pessoa bipar de novo logo em seguida, o sistema avisa que a batida já foi registrada e não duplica." ], [ 41.4, "Um print vencido da carteirinha, um crachá antigo ou um código de outra empresa são recusados, com o motivo na tela." ], [ 49.5, '"Regras" mostra como o código funciona. "Fechar" sai do leitor.' ] ]
    },
    "rh-ponto-codigo": {
        t: "Batidas pelo código de barras no Cartão Ponto",
        p: [ [ 8.5, 'As batidas feitas no totem de código de barras aparecem com a palavra "código" ao lado da hora.' ], [ 15.3, "Clique na batida para ver os detalhes: a origem, a loja, o aparelho e a foto tirada pelo totem com câmera." ], [ 22.6, 'O botão "Totens de ponto", no alto do Cartão Ponto, abre a janela dos totens.' ] ]
    },
    "rh-afd": {
        t: "Importar arquivo do relógio (AFD)",
        p: [ [ 8.2, 'Se a loja tem um relógio de ponto que gera o arquivo AFD, use "Importar arquivo do relógio".' ], [ 14.5, "Escolha o arquivo tirado do relógio. O NEXUM aceita o layout da Portaria 671 e o antigo, da 1510." ], [ 23.1, "O sistema encontra cada funcionário pelo CPF ou pelo PIS e mostra quantas batidas vai importar antes de gravar." ], [ 31.4, "As batidas que já existem não são duplicadas. Depois é só conferir no Cartão Ponto." ] ]
    },
    "rh-pdi": {
        t: "PDI: plano de desenvolvimento",
        p: [ [ 9.9, 'O PDI fica no menu "PDI, 9Box e conversas", na aba PDI.' ], [ 14.8, "Os números mostram quantos têm PDI, quantos ainda não têm, quantos têm objetivo atrasado e o progresso médio." ], [ 22.5, 'A tabela mostra cada plano, a quantidade de objetivos, a situação e o progresso. "Funcionário atualizou" aparece quando a pessoa marcou o andamento pelo Portal.' ], [ 32.8, 'Para criar um PDI, escolha o funcionário em "Criar PDI para".' ] ]
    },
    "rh-pdi-editar": {
        t: "Criar o PDI com ajuda da IA",
        p: [ [ 11.6, "No alto aparece a nota da última avaliação de desempenho da pessoa." ], [ 16.6, "Cada objetivo tem um título." ], [ 19.5, "O que a pessoa vai fazer para chegar lá: ações e treinamentos." ], [ 24.1, "De onde veio o objetivo, como a avaliação, uma conversa ou o 9Box." ], [ 29.3, "O prazo e o progresso em porcentagem." ], [ 32.6, "Abaixo de cada objetivo aparece o que o funcionário respondeu pelo Portal, com o comentário dele." ], [ 39.3, '"Sugerir com IA" lê a avaliação, as ocorrências e as conversas, e sugere de dois a quatro objetivos. Revise antes de salvar.' ], [ 49.2, '"Novo objetivo" inclui mais um objetivo à mão.' ], [ 53.3, '"Salvar" guarda o plano e avisa o funcionário. Ele vê tudo em "Meu desenvolvimento", no Portal.' ] ]
    },
    "rh-9box": {
        t: "Matriz 9Box",
        p: [ [ 8.4, "A aba 9Box monta a matriz com nove quadros." ], [ 12.3, "Na horizontal está o desempenho, que vem da última avaliação de desempenho. Na vertical está o potencial, que você marca." ], [ 20.2, 'No quadro "Pronto para promover" ficam as pessoas com desempenho e potencial altos.' ], [ 25.9, 'Em "Insuficiente" ficam as pessoas com desempenho e potencial baixos. O sistema sugere criar um PDI de recuperação.' ], [ 33.9, "Clique no nome para marcar o potencial e abrir ou criar o PDI da pessoa." ], [ 39.1, '"Fora da matriz" lista quem ainda não tem avaliação ou potencial marcado.' ], [ 44.5, 'Filtre por loja e use "Imprimir" para levar a matriz para a reunião.' ] ]
    },
    "rh-conversas": {
        t: "Conversas 1:1",
        p: [ [ 9.4, 'A aba "Conversas 1:1" mostra as conversas do gestor com cada pessoa.' ], [ 14.6, "Os números mostram as conversas dos últimos 30 dias, quem está há mais de 30 dias sem conversa e quem ainda não confirmou." ], [ 23.2, "A lista começa por quem está há mais tempo sem conversa. Clique na pessoa para ver o histórico." ], [ 29.5, 'Para registrar uma conversa nova, escolha o funcionário em "Registrar conversa com".' ] ]
    },
    "rh-conversa-nova": {
        t: "Registrar uma conversa 1:1",
        p: [ [ 9.9, "Coloque a data da conversa e quando será a próxima." ], [ 13.8, "Escreva como a pessoa está." ], [ 16.5, "O elogio que ela recebeu." ], [ 19.1, "E o ponto de atenção, se houver." ], [ 22.1, "Os combinados, um por linha." ], [ 24.8, "Marque esta caixa para colocar os combinados como objetivos no PDI da pessoa." ], [ 30.3, '"Salvar e enviar ao funcionário" registra a conversa. Ele lê e confirma pelo Portal. Não registre assuntos de saúde ou da vida pessoal.' ] ]
    },
    "rh-cargos": {
        t: "Cargos e salários",
        p: [ [ 8.2, "Os números mostram quantas pessoas estão dentro da faixa, abaixo do mínimo, acima do máximo e em cargo sem faixa." ], [ 16, "A tabela mostra o mínimo, o médio e o máximo de cada cargo, quantas pessoas estão nele e a situação." ], [ 23, '"Nova faixa" cadastra o mínimo, o médio e o máximo de um cargo.' ], [ 27.7, '"Editar" muda os valores. Se o mínimo ficar abaixo do piso da convenção coletiva, aparece um aviso vermelho embaixo do cargo.' ], [ 36.1, '"Cargos sem faixa" lista os cargos que ainda não têm faixa cadastrada.' ] ]
    },
    "rh-quadro": {
        t: "Quadro planejado",
        p: [ [ 8.9, "Os números mostram as pessoas planejadas, quantas estão no quadro hoje, as vagas abertas no plano e o custo por mês para completar." ], [ 17.6, "Cada linha é um cargo numa loja: o planejado, o atual e a diferença." ], [ 22.8, "Digite quantas pessoas a loja deve ter naquele cargo." ], [ 27, 'Quando falta gente, "Pedir vaga" abre o NEXUM Recrutamento com o pedido preenchido: cargo, loja e quantidade.' ], [ 34.5, '"Incluir cargo numa loja" coloca um cargo que ainda não existe naquela loja.' ], [ 39.9, '"Salvar quadro" guarda o planejamento.' ] ]
    },
    "rh-check": {
        t: "Checklist das lojas",
        p: [ [ 9.6, "O gerente responde o checklist no Portal do Colaborador, pelo celular, com fotos." ], [ 15.3, "A tabela mostra cada loja, cada checklist do dia e a nota do mês." ], [ 20.3, "O selo mostra a hora em que terminou, a nota e as pendências. Clique para ver cada item com as fotos." ], [ 27.2, '"Pendências abertas" lista os itens marcados como "não". Quando resolver, clique em "Resolvido".' ], [ 33.6, '"Modelos de checklist" muda os itens, o horário limite e quais itens pedem foto.' ], [ 39.4, "Se o checklist passar do horário sem ser feito, aparece um alerta no sino." ] ]
    },
    "rh-turnos": {
        t: "Turnos vagos",
        p: [ [ 8.3, "O sistema olha a escala dos próximos 14 dias e mostra os dias em que a loja fica abaixo do mínimo de pessoas." ], [ 16.1, '"Oferecer aos colegas" monta a oferta com o horário, o intervalo e como vai ser pago. O sistema sugere quem pode cobrir sem passar do limite de horas.' ], [ 25.9, 'Os colegas recebem o aviso no Portal e respondem "Quero cobrir" ou "Não posso".' ], [ 31.4, 'Escolha quem vai cobrir e clique em "Confirmar". O turno entra na escala da pessoa.' ], [ 37.1, '"Cancelar oferta" tira a oferta do Portal.' ] ]
    },
    "rh-reemb": {
        t: "Reembolsos",
        p: [ [ 8.2, "Os números mostram os pedidos para decidir, o valor em análise e o que foi aprovado no mês." ], [ 14.6, "Cada pedido mostra o funcionário, o tipo da despesa, o valor e a situação." ], [ 20.2, '"Ver" abre a foto do recibo que o funcionário mandou pelo Portal.' ], [ 24.6, '"Decidir" aprova ou recusa. Na aprovação, escolha se paga na folha, no código 660 do holerite, ou por PIX.' ], [ 33.1, '"Tipos e limites" define o valor máximo por mês de cada tipo de despesa.' ] ]
    },
    "rh-ferias-col": {
        t: "Férias coletivas",
        p: [ [ 8.4, 'Em Férias, o botão "Lançar férias coletivas" abre esta janela.' ], [ 13.1, "Escolha quem sai de férias: a empresa inteira ou uma loja." ], [ 17.7, "Coloque o início e a quantidade de dias. Pela lei, são no máximo dois períodos por ano, e nenhum com menos de 10 dias." ], [ 25.7, "A tabela mostra cada funcionário, o tempo de casa, a situação e o valor líquido estimado. Quem tem menos de 12 meses tira as férias proporcionais." ], [ 35.7, '"Lançar férias coletivas" registra as férias de todos e gera os avisos e os documentos.' ] ]
    },
    "portal-batida": {
        t: "O que aparece depois de bater o ponto",
        p: [ [ 9.8, "Depois de registrar o ponto, aparece o cartão da batida, com o horário e se você chegou no horário." ], [ 16.2, "Embaixo vem o seu dia: na entrada, a hora prevista de saída. Na saída para o intervalo, a hora de voltar." ], [ 23.4, "Na saída do dia, aparecem as horas trabalhadas e o saldo do banco de horas." ], [ 28.9, "Se você bateu o ponto em outra loja, o cartão avisa que você está cobrindo aquela loja." ], [ 35, 'E se a sua empresa usar, o botão "Bater com o QR da loja" lê o código do tablet da loja.' ] ]
    },
    "portal-trava": {
        t: "Aviso do intervalo e do descanso",
        p: [ [ 9.1, "Se você tentar registrar a volta antes de completar o intervalo, o portal avisa quantos minutos faltam e a hora certa de voltar." ], [ 17.5, '"Esperar" cancela, e você volta na hora certa.' ], [ 21.3, 'Se o gestor pediu para voltar antes, toque em "Registrar mesmo assim".' ], [ 26.3, "Do mesmo jeito, se você saiu muito tarde ontem, o portal avisa a hora em que terminam as 11 horas de descanso antes de registrar a entrada." ], [ 35.6, 'Com o celular com notificações ligadas, você também recebe o lembrete da volta do intervalo e o aviso "Esqueceu de registrar a saída?".' ] ]
    },
    "portal-selo": {
        t: "Selo de pontualidade e rosto atualizado",
        p: [ [ 10.6, 'Quando o reconhecimento facial tem dificuldade para confirmar você, aparece o quadro "Seu rosto mudou?".' ], [ 17.5, 'Toque em "Atualizar meu rosto", siga os movimentos pedidos, e o RH aprova a nova foto.' ], [ 23.7, "Logo abaixo fica a Pontualidade da semana: quantos dias você chegou no horário." ], [ 29.5, "Fechando a semana 100% no horário, você ganha o selo de medalha. Várias semanas seguidas formam uma sequência." ] ]
    },
    "portal-carteira-cb": {
        t: "Bater o ponto pela carteirinha",
        p: [ [ 8, 'No Início do Portal, o cartão "Bater ponto pela carteirinha" abre a carteirinha digital.' ], [ 13.9, "Abaixo da carteirinha fica o código de barras do ponto." ], [ 18.1, "O código muda a cada 30 segundos. A barra azul mostra quanto tempo falta. Por isso um print não serve." ], [ 25.2, "Mostre o código para a câmera do totem da loja ou para o leitor. O ponto é batido na hora, com a data e a hora." ], [ 32.4, "Deixe o brilho da tela alto. Se o código não aparecer, peça ao RH para ativar o seu crachá." ] ]
    },
    "portal-turno": {
        t: "Turno vago e contagem das férias",
        p: [ [ 8.3, 'Quando a loja precisa de alguém, o cartão "Turno vago" aparece no Início, com o dia, a loja, o horário e como vai ser pago.' ], [ 15.9, '"Quero cobrir" avisa o RH que você pode trabalhar. O RH confirma e o turno entra na sua escala.' ], [ 22.8, '"Não posso" recusa a oferta. Responda até o prazo que aparece no cartão.' ], [ 27.9, 'Quando faltam 60 dias ou menos para as suas férias, aparece a contagem. "Quanto vou receber" mostra a estimativa do valor.' ], [ 36.2, '"Ver na agenda" mostra as datas no calendário.' ] ]
    },
    "portal-desenv": {
        t: "Meu desenvolvimento",
        p: [ [ 8.5, 'Em "Meu desenvolvimento" ficam os objetivos combinados com o RH ou o seu gestor, com o prazo de cada um.' ], [ 15.7, 'Em "Quanto já fiz", escolha o seu progresso em cada objetivo.' ], [ 20.3, "Se quiser, escreva um comentário." ], [ 23.3, '"Salvar o meu progresso" manda para o RH.' ], [ 26.6, 'Em "Conversas com o gestor" aparece o registro de cada conversa. Leia e confirme. Se discordar de algo, escreva no comentário.' ] ]
    },
    "portal-reemb": {
        t: "Pedir reembolso",
        p: [ [ 7.4, 'Em Solicitações, o botão "Pedir reembolso" abre esta janela.' ], [ 12.2, "Tire a foto do recibo ou do cupom fiscal. A inteligência artificial lê o valor e a data. Confira." ], [ 19.2, "Confira o valor." ], [ 21.3, "Escolha o tipo: transporte, alimentação, material de trabalho, celular e internet ou outro." ], [ 27.7, "A data da despesa e onde foi." ], [ 30.7, "Explique o motivo." ], [ 33.1, '"Enviar para o RH" manda o pedido. A resposta aparece em Solicitações, e o valor vem no holerite ou por PIX.' ] ]
    },
    "portal-dinheiro": {
        t: "Meu dinheiro",
        p: [ [ 7.4, "Meu dinheiro fica no menu Mais." ], [ 10.5, 'No alto aparece o salário líquido previsto e até quando ele cai. "Ver o holerite" abre o holerite.' ], [ 17, "Abaixo, o que você tem para receber no mês: salário, adiantamento e comissão." ], [ 22.7, '"Guardado para você" mostra o décimo terceiro, as férias e o FGTS que a empresa depositou.' ], [ 29.3, '"E se eu ganhar um aumento?" simula quanto ficaria o seu salário líquido.' ], [ 34.2, "Os valores são estimados. O valor certo é o do holerite." ] ]
    },
    "portal-checkl": {
        t: "Checklist da loja (gerente)",
        p: [ [ 8.5, 'Quem tem cargo de gerente, subgerente, supervisor ou encarregado vê o "Checklist da loja" no Portal.' ], [ 15.4, 'A lista mostra os checklists do dia e o horário limite. "Começar" abre os itens.' ], [ 21, 'Para cada item, responda "Sim" ou "Não".' ], [ 24.4, "Os itens com o aviso de foto obrigatória pedem uma foto tirada na hora." ], [ 29.8, 'Se responder "Não", escreva o que aconteceu. O item vira uma pendência para o RH.' ], [ 35.5, '"Continuar depois" guarda o que já foi feito.' ], [ 39.1, '"Concluir checklist" manda para o RH com a nota.' ] ]
    },
    "pay-entrar": {
        t: "Entrar no NEXUM PAY",
        p: [ [ 8.9, "O NEXUM PAY abre pelo botão de pagamento do NEXUM RH ou direto no endereço do PAY, no computador ou no celular." ], [ 17.4, "Entre com o e-mail, o CNPJ ou o CPF cadastrado." ], [ 22, "Digite a senha. O olho mostra o que você digitou." ], [ 25.8, '"Lembrar meu acesso" guarda o seu acesso neste aparelho. Esqueceu a senha? Use o link ao lado.' ], [ 31.9, 'Toque em "Entrar". Por segurança, o NEXUM PAY pode pedir um código enviado para o seu e-mail.' ], [ 38.6, "Os pagamentos são processados pelo Asaas, instituição autorizada pelo Banco Central." ] ]
    },
    "pay-inicio": {
        t: "A tela inicial do NEXUM PAY",
        p: [ [ 8.4, 'No alto aparece a empresa. Se você cuida de mais de uma, "Trocar" mostra todas.' ], [ 14.2, "O cartão do plano mostra até quando o acesso está liberado e a mensalidade. A barra vermelha avisa quando há cobrança vencida." ], [ 22.6, "O Saldo NEXUM mostra quanto você tem guardado e quantas mensalidades ele paga." ], [ 28.5, 'Se houver cobrança atrasada, aparece o quadro com o valor e o botão "Negociar".' ], [ 34.1, 'Em "Em aberto" ficam as mensalidades a pagar. "Pagar" abre o pagamento. Pagando até alguns dias antes do vencimento, você ganha desconto.' ], [ 43.3, '"Pagar vários meses" paga adiantado com desconto. "Pagamento automático" liga o PIX Automático ou o cartão.' ], [ 50.8, "A linha do tempo mostra as próximas datas: o último dia do desconto e o vencimento." ] ]
    },
    "pay-pagar": {
        t: "Pagar uma mensalidade",
        p: [ [ 7.8, "No alto aparece o valor e o vencimento." ], [ 11.2, 'Tem um cupom? Digite o código e toque em "Aplicar". O desconto entra na hora.' ], [ 16.6, "Escolha como pagar. O PIX libera o acesso na hora." ], [ 20.6, "O cartão de crédito é pago num ambiente seguro. Você pode salvar o cartão para pagar com um toque nas próximas vezes." ], [ 28.6, "O boleto leva de 1 a 2 dias úteis para compensar. O carnê gera os boletos mensais de uma vez." ], [ 35.6, 'No PIX, leia o QR Code no app do banco ou toque em "Copiar código PIX" e cole no app.' ], [ 42.1, "O pagamento é conferido sozinho. Quando cai, o acesso é liberado e o comprovante fica em Documentos." ] ]
    },
    "pay-contestar": {
        t: "Contestar uma cobrança",
        p: [ [ 7.1, 'Na tela de pagamento, o link "Algo errado nesta cobrança?" abre esta janela.' ], [ 12.5, "Escolha o motivo: valor diferente do combinado, já paguei, cobrança em dobro, não reconheço ou outro motivo." ], [ 19.8, "Se quiser, conte o que aconteceu." ], [ 22.8, '"Enviar para a NEXUM" abre um atendimento com protocolo. Depois você pode mandar o comprovante ou um print pelo atendimento.' ] ]
    },
    "pay-saldo": {
        t: "Saldo NEXUM",
        p: [ [ 6.9, 'Na tela inicial, "Adicionar" no quadro do Saldo NEXUM abre esta tela.' ], [ 12, "Escolha quanto quer colocar: o valor de 1, 3, 6 ou 12 mensalidades, ou outro valor." ], [ 18.3, "Colocando 6 ou 12 meses, você ganha um bônus em cima do valor." ], [ 23.3, '"Gerar pagamento" cria o PIX, o boleto ou o cartão. O PIX cai na hora.' ], [ 28.7, "O saldo só pode ser usado nos serviços da NEXUM." ] ]
    },
    "pay-extrato": {
        t: "Extrato do Saldo e pagamento no vencimento",
        p: [ [ 9.1, "No alto aparece o saldo e quantas mensalidades ele paga." ], [ 13.7, 'Com "Pagar com o saldo no vencimento" ligado, a mensalidade sai do saldo no dia do vencimento, sem você precisar fazer nada.' ], [ 22.5, '"Últimos movimentos" mostra as entradas, com o bônus, e as mensalidades pagas com o saldo.' ], [ 28.8, '"Extrato" baixa a lista em PDF. "Como funciona" explica as regras do saldo.' ] ]
    },
    "pay-automatico": {
        t: "Pagamento automático",
        p: [ [ 8.4, "Escolha o PIX Automático, que não precisa de cartão." ], [ 12.6, "Você autoriza uma vez no app do seu banco, e a mensalidade cai sozinha todo mês. É um recurso do Banco Central, processado pelo Asaas." ], [ 21.6, '"Ligar o PIX Automático" mostra o QR Code da autorização. Leia no app do banco e confirme.' ], [ 28.5, 'Ou escolha "Cartão de crédito" para a mensalidade ser cobrada no cartão todo mês.' ] ]
    },
    "pay-varios": {
        t: "Pagar vários meses com desconto",
        p: [ [ 6.9, "Escolha quantos meses quer pagar agora." ], [ 10.3, "Quanto mais meses, maior o desconto: 3, 6 ou 12 meses, com o valor já calculado." ], [ 16.3, '"Gerar a cobrança" cria o pagamento por PIX, boleto ou cartão. O acesso é liberado pelo número de meses pagos.' ], [ 24, "Quando há aviso de reajuste, pagar meses adiantados antes da data mantém o valor de hoje." ] ]
    },
    "pay-negociar": {
        t: "Negociar uma cobrança atrasada",
        p: [ [ 5.7, "No alto aparece o total em atraso e quantas cobranças estão vencidas." ], [ 11, "Escolha como quer pagar: à vista ou parcelado." ], [ 14.8, "As parcelas aparecem com o valor por mês." ], [ 18.5, "Se quiser, escreva uma mensagem." ], [ 21.6, '"Enviar pedido de negociação" manda para a NEXUM, que responde em até 1 dia útil.' ] ]
    },
    "pay-empresas": {
        t: "Várias empresas numa conta",
        p: [ [ 6.8, 'Na tela inicial, "Trocar" mostra todas as empresas ligadas ao seu login.' ], [ 12, "Cada empresa mostra o que está em aberto e a situação: em dia, em atraso ou quantos dias faltam para vencer." ], [ 19.4, "Toque numa empresa para ver e pagar as cobranças dela." ], [ 23.5, "Embaixo aparece o total em aberto de todas as empresas." ] ]
    },
    "pay-plano": {
        t: "Meu plano",
        p: [ [ 5, "A aba Plano mostra o plano atual, quantos funcionários você usa do limite e a mensalidade." ], [ 11.3, "No plano fidelidade aparece o mês em que você está, até quando vai e quanto já economizou." ], [ 17.6, 'Em "Planos" ficam todos os planos, com o preço normal e o preço na fidelidade.' ], [ 23, '"Mudar" abre a proposta da troca de plano para você conferir e aceitar. Só o administrador da empresa muda o plano.' ] ]
    },
    "pay-docs": {
        t: "Documentos, comprovantes e quitação",
        p: [ [ 10, '"O que paguei" mostra um gráfico com o valor pago em cada mês. Toque numa barra para ver o detalhe, e use as setas para trocar o ano.' ], [ 18.4, "A declaração de quitação comprova que o ano está pago. Ela tem um código para conferir e pode ser baixada em PDF ou mandada por e-mail." ], [ 27.9, "O extrato do ano sai em PDF." ], [ 31.1, '"Mandar para o meu contador" envia o extrato por e-mail.' ], [ 35.2, 'Em "Contratos assinados" ficam o contrato e os termos que você aceitou.' ], [ 40.2, 'Em "Comprovantes", cada pagamento tem o PDF e o botão "Enviar", que compartilha pelo WhatsApp.' ], [ 47, "E as notas fiscais de cada pagamento." ] ]
    },
    "pay-mais": {
        t: "Mais: pessoas, indicação, segurança e avisos",
        p: [ [ 9.1, 'Em "Aparência", escolha o tema escuro, claro ou automático.' ], [ 13.6, '"Suporte" abre o atendimento com protocolo, assistente e atendente.' ], [ 18.8, 'Em "Quem pode ver e pagar", convide o financeiro ou o contador pelo e-mail.' ], [ 24, 'Escolha "Ver e pagar" para o financeiro ou "Só ver" para o contador, e toque em "Mandar convite".' ], [ 30.3, 'Em "Indique e ganhe", mande o seu link. Cada empresa que assinar com o seu código dá um mês grátis.' ], [ 36.9, 'Em "Segurança", ligue o PIN de 4 números e a digital ou o rosto para entrar mais rápido.' ], [ 43.2, 'Em "Agenda", coloque os vencimentos no Google Agenda ou na agenda do iPhone.' ], [ 48.6, '"Instalar e ligar os avisos" coloca o NEXUM PAY na tela do celular e avisa antes de vencer e quando o pagamento for confirmado.' ] ]
    }
}, CURSO_GESTOR = new Set([ "rh-dash", "rh-dono", "rh-alertas", "rh-colab", "rh-tempo", "rh-ponto", "rh-bh", "rh-sug-folga", "rh-atest", "rh-ferias", "rh-chat", "rh-com", "rh-escdom", "rh-relat", "rh-desfazer", "rh-emerg", "rh-trein", "rh-calendario", "rh-voz", "rh-escala", "rh-lojas" ]);

{
    const a = cursoAulas;
    cursoAulas = function() {
        const o = a.apply(this, arguments);
        return S.user && "gestor" === S.user.role ? o.filter(a => "rh" !== a.mod || a.quiz || CURSO_GESTOR.has(a.id)) : o;
    };
}

function cursoBuscar(a) {
    const o = a => String(a || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""), e = o(a).split(/\s+/).filter(a => a.length > 1);
    if (!e.length) return [];
    const r = CURSO_IDX, s = cursoAulas(), t = [];
    return s.forEach((a, s) => {
        const i = r[a.id];
        if (!i) return;
        const n = o(i.t);
        i.p.forEach(([r, i]) => {
            const d = o(i);
            let c = 0;
            for (const a of e) {
                const o = n.includes(a);
                if (d.includes(a)) c += 2 + (o ? 3 : 0); else {
                    if (!o) {
                        c = -1;
                        break;
                    }
                    c += 1;
                }
            }
            c > 0 && t.push({
                a: a,
                i: s,
                t: r,
                txt: i,
                s: c
            });
        });
    }), t.sort((a, o) => o.s - a.s || a.i - o.i || a.t - o.t).slice(0, 12);
}

let _csIrT = 0, CS_P = null;

function csParar(a) {
    if (!CS_P) return;
    const o = CS_P;
    CS_P = null, clearInterval(o.cont), document.removeEventListener("visibilitychange", o.vis);
    try {
        o.livre || o.fim || (CURSO.eu.pos[o.id] = Math.max(CURSO.eu.pos[o.id] || 0, Math.floor(o.max))), 
        o.v.pause(), o.v.removeAttribute("src"), o.v.load();
    } catch (a) {
        self.__eng && __eng(a);
    }
    !1 !== a && cursoSalvar(!0);
}

function csLista(a, o) {
    const e = cursoAulas(), r = CURSO.eu, s = a => !!r.feitas[a.id], t = e.find(a => !s(a));
    let i = "";
    return e.map((a, r) => {
        const n = s(a) || a === t, d = a.id === o ? "agora" : s(a) ? "ok" : n ? "lib" : "bloq";
        return `${a.mod !== i ? (i = a.mod, `<li class="cs-mh">${esc(CURSO_MODS[a.mod] || a.mod)}</li>`) : ""}<li class="cs-${d}"><button ${n ? `data-cs="${a.id}"` : "disabled"} aria-label="Aula ${r + 1}: ${esc(a.titulo)}${n ? "" : " (bloqueada)"}"${a.id === o ? ' aria-current="true"' : ""}><span class="cs-i">${"ok" === d ? "✓" : "bloq" === d ? '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>' : a.quiz ? "?" : r + 1}</span><span class="cs-t"><b>${esc(a.titulo)}</b><small>${a.quiz ? "quiz" : cursoDur(a.dur)}${csAtualizada(a) ? ' · <em class="cs-nv">nova versão</em>' : csNova(a, e) ? ' · <em class="cs-nv">aula nova</em>' : ""}</small></span></button></li>`;
    }).join("");
}

async function vCurso(a) {
    if (csParar(!1), a.innerHTML = '<div class="panel"><p class="hint">Carregando o treinamento…</p></div>', 
    await cursoCarregar(), "curso" !== S.view) return;
    const o = cursoAulas(), e = CURSO.eu, r = a => !!e.feitas[a.id];
    if (!o.length) return void (a.innerHTML = '<div class="panel empty"><b>As aulas ainda não foram publicadas.</b></div>');
    const s = o.find(a => !r(a)), t = cursoResumo(CURSO.doc, e), i = o.filter(r).length, n = Math.round(i / o.length * 100), d = o.filter(a => !r(a)).reduce((a, o) => a + (o.dur || 0), 0);
    a.innerHTML = `<div class="cs">\n    <section class="panel cs-top"><div class="cs-tx"><h2>${i >= o.length ? "Treinamento concluído" : i ? "Continue o treinamento" : "Comece o treinamento do sistema"}</h2>\n      <p class="hint" style="margin:0">${i >= o.length ? "Você assistiu todas as aulas. Pode rever qualquer uma quando quiser." : `Aulas curtas com a voz explicando cada tela, em ordem: a próxima libera quando a atual termina. Faltam cerca de ${Math.max(1, Math.round(d / 60))} min.`}${S.user && "gestor" === S.user.role ? " Trilha do gestor: só as aulas do que você usa no dia a dia." : ""}</p>\n      <div class="cs-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${n}" aria-label="Seu progresso"><i style="width:${n}%"></i></div><div class="cs-num"><b>${i} de ${o.length}</b> aulas · ${n}%</div>\n      ${t.porUser.length > 1 ? `<div class="hint" style="margin-top:6px">Na empresa: ${t.porUser.filter(a => a.feitas).map(a => `${esc((a.nome || a.email || "usuário").split(" ")[0])} ${a.feitas}/${o.length}`).join(" · ")}</div>` : ""}</div>\n      ${s ? "" : '<button class="btn" id="cs-cert">Baixar certificado</button>'}</section>\n    ${csFaixaNovas(o)}\n    <section class="panel" id="cs-bus"><input class="inp" id="cs-q" type="search" placeholder="Buscar nas aulas: férias, atestado, banco de horas…" aria-label="Buscar nas aulas"><div id="cs-res"></div></section>\n    <div class="cs-grid"><section class="panel cs-palco" id="cs-palco"></section>\n      <aside class="panel cs-lado"><h2 style="margin:0 0 10px;font-size:17px">Aulas</h2><ol class="cs-l cs-ls" id="cs-ls"></ol></aside></div></div>`;
    const c = $("#cs-cert", a);
    c && (c.onclick = cursoCertificado), $$("[data-csn]", a).forEach(a => a.onclick = () => {
        cursoAbrir(a.dataset.csn);
        const o = $("#cs-palco");
        o && o.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    });
    const m = $("#cs-res", a);
    let l;
    $("#cs-q", a).oninput = a => {
        clearTimeout(l), l = setTimeout(() => {
            const o = cursoBuscar(a.target.value);
            m.innerHTML = a.target.value.trim() ? o.length ? `<ul class="list" style="margin-top:10px">${o.map(a => {
                return `<li><div class="t" style="flex:1;min-width:0"><div><b>Aula ${a.i + 1}: ${esc(a.a.titulo)}</b> <span class="hint">em ${o = a.t, 
                `${Math.floor(o / 60)}:${String(Math.floor(o % 60)).padStart(2, "0")}`}</span></div><div>${esc(a.txt)}</div></div>${e.feitas[a.a.id] ? `<button class="btn sm" data-csb="${a.a.id}" data-cst="${a.t}">Ver este trecho</button>` : '<span class="hint" style="white-space:nowrap">Libera na sua vez</span>'}</li>`;
                var o;
            }).join("")}</ul>` : '<p class="hint" style="margin:10px 0 0">Nada encontrado. Tente outra palavra.</p>' : "", 
            $$("[data-csb]", m).forEach(a => a.onclick = () => {
                _csIrT = +a.dataset.cst, cursoAbrir(a.dataset.csb), $("#cs-palco").scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });
            });
        }, 200);
    };
    const u = _csIrT;
    _csIrT = 0;
    const p = CS_SEL && o.find(a => a.id === CS_SEL && !a.quiz && (r(a) || a === s)) || (s && !s.quiz ? s : o.filter(a => !a.quiz).slice(-1)[0]);
    CS_SEL = null, csTocar(p.id, {
        auto: !1,
        ir: u
    }), cursoDuvidasColab(a).catch(a => console.warn(a)), cursoReunioes(a.querySelector(".cs"), "curso").catch(__e => {
        self.__eng && __eng(__e);
    });
}

let CS_SEL = null;

const csAtualizada = a => !!(a && a.v && CURSO && CURSO.eu.feitas[a.id] && CURSO.eu.vers && CURSO.eu.vers[a.id] && CURSO.eu.vers[a.id] !== a.v), csNova = (a, o) => !a.quiz && CURSO && !CURSO.eu.feitas[a.id] && o.slice(o.indexOf(a) + 1).some(a => CURSO.eu.feitas[a.id]);

function csFaixaNovas(a) {
    const o = a.filter(csAtualizada), e = a.filter(o => csNova(o, a));
    if (!o.length && !e.length) return "";
    return `<section class="panel cs-novas" id="cs-novas"><div><b>O sistema mudou: ${[ e.length && `${e.length} aula${e.length > 1 ? "s novas" : " nova"}`, o.length && `${o.length} aula${o.length > 1 ? "s foram atualizadas" : " foi atualizada"}` ].filter(Boolean).join(" e ")}.</b><span>Assista só o que mudou${e.length ? ". As aulas novas entram na sua sequência" : ""}.</span></div><div class="cs-nl">${[ ...e, ...o ].slice(0, 6).map(a => `<button class="btn sm ${csAtualizada(a) ? "sec" : ""}" data-csn="${a.id}">${esc(a.titulo)}</button>`).join("")}</div></section>`;
}

{
    const a = cursoCarregar;
    cursoCarregar = async function() {
        const o = await a.apply(this, arguments);
        try {
            const a = CURSO.eu;
            a.vers = a.vers || {};
            let o = !1;
            CURSO_CAT.forEach(e => {
                e.v && a.feitas[e.id] && !a.vers[e.id] && (a.vers[e.id] = e.v, o = !0);
            }), o && cursoSalvar(!1);
        } catch (a) {
            self.__eng && __eng(a);
        }
        return o;
    };
}

function cursoAbrir(a) {
    const o = cursoAulas(), e = o.findIndex(o => o.id === a), r = o[e];
    if (!r || !CURSO) return;
    if (!CURSO.eu.feitas[a] && o.slice(0, e).some(a => !CURSO.eu.feitas[a.id])) return void toast("Assista as aulas anteriores primeiro.", !0);
    if (r.quiz) return csParar(), cursoQuiz(r, e, o);
    if ("curso" !== S.view || !$("#cs-palco")) return CS_SEL = a, void go("curso");
    const s = _csIrT;
    _csIrT = 0, csTocar(a, {
        auto: !0,
        ir: s
    });
}

function csTocar(a, {auto: o, ir: e} = {}) {
    csParar(!1);
    const r = cursoAulas(), s = r.findIndex(o => o.id === a), t = r[s], i = CURSO.eu, n = $("#cs-palco"), d = $("#cs-ls");
    if (!t || !n) return;
    const c = s + 1 >= r.length, m = r[s + 1];
    d.innerHTML = csLista(d, a), $$("[data-cs]", d).forEach(a => a.onclick = () => cursoAbrir(a.dataset.cs));
    const l = $("[aria-current]", d);
    if (l) {
        const a = l.closest("li");
        d.scrollTop = Math.max(0, a.offsetTop - d.offsetTop - 60);
    }
    const u = {
        id: a,
        livre: !!i.feitas[a],
        max: i.feitas[a] ? 1e9 : i.pos[a] || 0,
        fim: !1,
        cont: null,
        base: 0
    };
    n.innerHTML = `<h2 class="cs-tt">Aula ${s + 1} de ${r.length}: ${esc(t.titulo)}</h2>\n    <div class="cs-pl"><video id="cs-v" playsinline preload="auto" disablepictureinpicture controlslist="nodownload noplaybackrate"></video>\n      <div class="cs-ct"><button class="btn sm" id="cs-pp" aria-label="Reproduzir">▶</button><div class="cs-pb" aria-hidden="true"><i id="cs-pbi"></i><s id="cs-pbm"></s></div><span id="cs-tm" class="hint">0:00</span>\n      <button class="btn sec sm" id="cs-rw" aria-label="Assistir de novo" title="Assistir de novo" ${u.livre ? "" : "hidden"}>↺</button><button class="btn sec sm" id="cs-vol" aria-label="Desligar o som">🔊</button><button class="btn sec sm" id="cs-fs" aria-label="Tela cheia">⛶</button></div>\n      <div class="cs-cont" id="cs-cont" hidden><span id="cs-cont-t"></span><button class="btn sec sm" id="cs-cont-rw">Assistir de novo</button><button class="btn sm" id="cs-cont-go">Ir agora</button><button class="btn ghost sm" id="cs-cont-x">Ficar nesta aula</button></div></div>\n    <p class="hint" id="cs-msg" style="margin:10px 0">${u.livre ? "Aula já concluída: pode avançar, voltar e assistir de novo." : "Assista até o fim para liberar a próxima aula. Não é possível adiantar."}</p>\n    <div class="cs-acts"><button class="btn sec" id="cs-dv">Tenho uma dúvida</button><span style="flex:1"></span><button class="btn" id="cs-nx" ${u.livre ? "" : "disabled"}>${c ? "Concluir" : m && m.quiz ? "Fazer o quiz" : "Próxima aula"}</button></div>`;
    const p = $("#cs-v"), v = $("#cs-pp"), h = $("#cs-nx"), g = a => `${Math.floor(a / 60)}:${String(Math.floor(a % 60)).padStart(2, "0")}`;
    u.v = p, CS_P = u;
    const f = () => {
        clearInterval(u.cont), u.cont = null;
        const a = $("#cs-cont");
        a && (a.hidden = !0);
    };
    p.src = CURSO_BASES[0] + a + ".mp4", p.onerror = () => {
        u.base + 1 < CURSO_BASES.length ? (u.base++, p.src = CURSO_BASES[u.base] + a + ".mp4") : $("#cs-msg").textContent = "Não foi possível carregar o vídeo. Confira a internet e tente de novo.";
    }, p.onloadedmetadata = () => {
        if (e > 0 && u.livre) return p.currentTime = Math.max(0, Math.min(e - .3, (p.duration || e) - 1)), 
        void p.play().catch(__e => {
            self.__eng && __eng(__e);
        });
        !u.livre && u.max > 2 && u.max < p.duration - 2 && (p.currentTime = Math.max(0, u.max - 2), 
        $("#cs-msg").textContent = "Continuando de onde você parou.");
    };
    const b = () => {
        v.textContent = p.paused ? "▶" : "❚❚", v.setAttribute("aria-label", p.paused ? "Reproduzir" : "Pausar");
    };
    v.onclick = () => {
        f(), p.paused ? p.play().catch(__e => {
            self.__eng && __eng(__e);
        }) : p.pause();
    }, p.onclick = v.onclick, p.onplay = b, p.onpause = b, p.onratechange = () => {
        u.livre || 1 === p.playbackRate || (p.playbackRate = 1);
    }, p.onseeking = () => {
        !u.livre && p.currentTime > u.max + .6 && (p.currentTime = u.max);
    }, p.ontimeupdate = () => {
        if (!p.isConnected || CS_P !== u) return;
        !p.seeking && p.currentTime <= u.max + 1.5 && (u.max = Math.max(u.max, p.currentTime));
        const o = p.duration || t.dur || 1;
        $("#cs-pbi").style.width = p.currentTime / o * 100 + "%", $("#cs-pbm").style.width = Math.min(u.max, o) / o * 100 + "%", 
        $("#cs-tm").textContent = `${g(p.currentTime)} / ${g(o)}`, u.livre || (i.pos[a] = Math.floor(u.max), 
        i.ultimaAula = a, cursoSalvar(!1));
    };
    const q = () => {
        f(), p.currentTime = 0, p.play().catch(__e => {
            self.__eng && __eng(__e);
        }), $("#cs-msg").textContent = "Assistindo de novo.";
    }, E = () => {
        if (f(), c) return csParar(), void vCurso($("#view"));
        m.quiz ? (csParar(), cursoQuiz(m, s + 1, r)) : csTocar(m.id, {
            auto: !0
        });
    };
    p.onended = () => {
        if (b(), !u.livre && u.max < (p.duration || 0) - 2) return void (p.currentTime = u.max);
        const o = t.v && i.vers && i.vers[a] && i.vers[a] !== t.v;
        if (t.v && (i.vers = i.vers || {}, i.vers[a] = t.v), u.livre ? o && cursoSalvar(!0) : (u.fim = !0, 
        u.livre = !0, i.feitas[a] = (new Date).toISOString(), delete i.pos[a], i.ultimaAula = a, 
        cursoSalvar(!0)), h.disabled = !1, $("#cs-rw").hidden = !1, d.innerHTML = csLista(d, a), 
        $$("[data-cs]", d).forEach(a => a.onclick = () => cursoAbrir(a.dataset.cs)), c) return $("#cs-msg").textContent = "Parabéns: você concluiu todo o treinamento! Pode assistir de novo quando quiser.", 
        void toast("Treinamento concluído. Obrigado!");
        $("#cs-msg").textContent = "Aula concluída.";
        let e = 5;
        const r = $("#cs-cont"), s = $("#cs-cont-t");
        r.hidden = !1;
        const n = m.quiz ? "Quiz" : "Próxima aula";
        s.textContent = `${n} em ${e} s`, u.cont = setInterval(() => {
            e--, e <= 0 ? E() : s.textContent = `${n} em ${e} s`;
        }, 1e3);
    }, $("#cs-rw").onclick = q, $("#cs-cont-rw").onclick = q, $("#cs-cont-go").onclick = E, 
    $("#cs-cont-x").onclick = () => {
        f(), $("#cs-msg").textContent = "Quando quiser, clique em Próxima aula.";
    }, h.onclick = E, $("#cs-dv").onclick = () => {
        p.pause(), f(), cursoDuvida(t, s + 1);
    }, $("#cs-vol").onclick = () => {
        p.muted = !p.muted, $("#cs-vol").textContent = p.muted ? "🔇" : "🔊", $("#cs-vol").setAttribute("aria-label", p.muted ? "Ligar o som" : "Desligar o som");
    }, $("#cs-fs").onclick = () => {
        const a = $(".cs-pl");
        try {
            document.fullscreenElement ? document.exitFullscreen() : (a.requestFullscreen || a.webkitRequestFullscreen).call(a);
        } catch (a) {
            self.__eng && __eng(a);
        }
    }, u.vis = () => {
        document.hidden && !p.paused && p.pause();
    }, document.addEventListener("visibilitychange", u.vis), o && p.play().catch(__e => {
        self.__eng && __eng(__e);
    });
}

{
    const a = go;
    go = function(o) {
        return "curso" !== o && csParar(), a.apply(this, arguments);
    };
}

!function() {
    const a = document.createElement("style");
    a.textContent = "\n  .cs-grid{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:14px;align-items:start}\n  .cs-palco .cs-tt{font-size:18px;margin:0 0 12px}.cs-acts{display:flex;gap:8px;align-items:center;flex-wrap:wrap}\n  .cs-lado{position:sticky;top:12px}.cs-ls{max-height:calc(100vh - 220px);overflow:auto;padding-right:4px}\n  .cs-ls .cs-mh{font-size:12px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--mut,#6b7a90);margin:8px 2px 0}.cs-ls .cs-mh:first-child{margin-top:0}\n  .cs-ls .cs-t small{white-space:nowrap}\n  .cs-novas{display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap;border-left:4px solid #f26a1b}.cs-novas>div:first-child{display:grid;gap:2px}.cs-novas span{font-size:13px;color:var(--mut,#6b7a90)}.cs-nl{display:flex;gap:6px;flex-wrap:wrap}\n  .cs-nv{font-style:normal;color:#f26a1b;font-weight:700}\n  @media (max-width:980px){.cs-grid{grid-template-columns:1fr}.cs-lado{position:static}.cs-ls{max-height:420px}}", 
    document.head.appendChild(a);
}();
