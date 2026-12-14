
// Vetor de tarefas
let tarefas = JSON.parse(localStorage.getItem("tarefas")) || []
let idEdicao = null

// GRÁFICO
const ctx = document.getElementById("meuGrafico")

let grafico = new Chart(ctx, {
    type: "pie",

    data: {
        labels: ["A fazer", "Em andamento", "Concluídas"],

        datasets: [{
            data: [0, 0, 0],
            backgroundColor: [
                "#ffa366",
                "#f3d94e",
                "#90f886"
            ]
        }]
    },

    options: {
        responsive: true
    }
})


// SALVAR NO LOCALSTORAGE
function salvar() {

    localStorage.setItem("tarefas", JSON.stringify(tarefas))

}


// CADASTRAR OU EDITAR
document.getElementById("cadastro").addEventListener("submit", function(event) {

    event.preventDefault()

    // Pegando os valores do formulário
    let titulo = document.getElementById("titulo").value
    let descricao = document.getElementById("descricao").value
    let prioridade = Number(document.getElementById("prioridade").value)
    let prazo = document.getElementById("prazo").value


    // VERIFICAR SE ESTÁ EDITANDO
    if (idEdicao !== null) {

        let tarefa = tarefas.find(t => t.id === idEdicao)

        tarefa.titulo = titulo
        tarefa.descricao = descricao
        tarefa.prioridade = prioridade
        tarefa.prazo = prazo

        idEdicao = null

        document.getElementById("tituloForm").textContent = "Cadastrar tarefa"
        document.getElementById("botaoCadastrar").textContent = "Cadastrar"

    }

    // SE NÃO ESTIVER EDITANDO, CADASTRAR NOVA
    else {

        // Gerar id único para cada tarefa
        let id = 1

        if (tarefas.length > 0) {

            id = Math.max(...tarefas.map(t => t.id)) + 1 //ver o maior id existente, para garantir que não repita id após atualizar a página

        }

        // Criar objeto novaTarefa
        let novaTarefa = {

            id: id,
            titulo: titulo,
            descricao: descricao,
            prioridade: prioridade,
            prazo: prazo,
            situacao: "fazer"

        }

        tarefas.push(novaTarefa)

    }


    // ATUALIZANDO DADOS
    salvar()

    mostrarTarefas()

    document.getElementById("cadastro").reset()

})


// MOSTRAR TAREFAS

function mostrarTarefas() {

    // Limpar as colunas antes de criar novamente
    document.getElementById("fazer").innerHTML = `
        <h2>A fazer</h2>
        <h3>Quantidade: <span id="qFazer">0</span></h3>
    `

    document.getElementById("fazendo").innerHTML = `
        <h2>Em andamento</h2>
        <h3>Quantidade: <span id="qFazendo">0</span></h3>
    `

    document.getElementById("feito").innerHTML = `
        <h2>Concluídas</h2>
        <h3>Quantidade: <span id="qFeito">0</span></h3>
    `

    tarefas.forEach(function(tarefa) {

        // Criar cartão
        let cartao = document.createElement("nav")

        cartao.id = "tarefa" + tarefa.id


        // Identificar prioridade
        let nomePrioridade = ""

        if (tarefa.prioridade == 1) {
            nomePrioridade = "Baixa"
        }

        else if (tarefa.prioridade == 2) {
            nomePrioridade = "Média"
        }

        else {
            nomePrioridade = "Alta"
        }


        // Classe da prioridade

        let classePrioridade = ""

        if (tarefa.prioridade == 1) {
            classePrioridade = "baixa"
        }

        else if (tarefa.prioridade == 2) {
            classePrioridade = "media"
        }

        else {
            classePrioridade = "alta"
        }


        // Mostrar o prazo no formato brasileiro
        let prazoFormatado = tarefa.prazo.split("-").reverse().join("/")


        // Informações do cartão
        let titulo = document.createElement("h3")
        titulo.textContent = tarefa.titulo

        let descricao = document.createElement("p")
        descricao.textContent = tarefa.descricao

        let prioridade = document.createElement("p")
        prioridade.textContent = "Prioridade: " + nomePrioridade
        prioridade.className = classePrioridade

        let prazo = document.createElement("p")
        prazo.textContent = "Prazo: " + prazoFormatado


        cartao.appendChild(titulo)
        cartao.appendChild(descricao)
        cartao.appendChild(prioridade)
        cartao.appendChild(prazo)


        // BOTÃO EDITAR
        let botaoEditar = document.createElement("button")

        botaoEditar.textContent = "Editar"

        botaoEditar.onclick = function() {
            editar(tarefa.id)
        }

        cartao.appendChild(botaoEditar)


        // BOTÃO EXCLUIR
        let botaoExcluir = document.createElement("button")

        botaoExcluir.textContent = "Excluir"

        botaoExcluir.onclick = function() {
            excluir(tarefa.id)
        }

        cartao.appendChild(botaoExcluir)

        let quebra_linha = document.createElement("br")
        cartao.appendChild(quebra_linha)

        // BOTÕES DE MOVIMENTAÇÃO
        let situacoes = [
            { nome: "A fazer", valor: "fazer" },
            { nome: "Em andamento", valor: "fazendo" },
            { nome: "Concluída", valor: "feito" }
        ]


        situacoes.forEach(function(situacao) {

            let botaoMover = document.createElement("button")

            botaoMover.textContent = situacao.nome

            // Não permitir selecionar a situação atual
            if (tarefa.situacao === situacao.valor) {

                botaoMover.disabled = true

            }

            botaoMover.onclick = function() {

                mover(tarefa.id, situacao.valor)

            }

            cartao.appendChild(botaoMover)

        })


        // COLOCAR CARTÃO NA COLUNA CORRETA
        if (tarefa.situacao === "fazer") {

            document.getElementById("fazer").appendChild(cartao)

        }

        else if (tarefa.situacao === "fazendo") {

            document.getElementById("fazendo").appendChild(cartao)

        }

        else if (tarefa.situacao === "feito") {

            document.getElementById("feito").appendChild(cartao)

        }

    })


    // ATUALIZAR INDICADORES E GRÁFICO
    atualizarIndicadores()

}


// EDITAR TAREFA
function editar(id) {

    let tarefa = tarefas.find(t => t.id === id)

    // Carregar informações antigas no formulário
    document.getElementById("titulo").value = tarefa.titulo

    document.getElementById("descricao").value = tarefa.descricao

    document.getElementById("prioridade").value = tarefa.prioridade

    document.getElementById("prazo").value = tarefa.prazo


    // Guardar o ID que está sendo editado
    idEdicao = id


    // Alterar identificação do formulário
    document.getElementById("tituloForm").textContent = "Editar tarefa"

    document.getElementById("botaoCadastrar").textContent = "Salvar alterações"


    // Levar o formulário para a tela
    document.getElementById("p1").scrollIntoView({
        behavior: "smooth"
    })

}


// EXCLUIR TAREFA
function excluir(id) {

    if (confirm("Deseja realmente excluir esta tarefa?")) {

        // Procurar a posição da tarefa no vetor
        let posicao = tarefas.findIndex(t => t.id === id)

        // Remover do vetor
        tarefas.splice(posicao, 1)


        salvar()

        mostrarTarefas()

    }

}


// MOVER TAREFA
function mover(id, novaSituacao) {

    let tarefa = tarefas.find(t => t.id === id)

    // Alterar situação
    tarefa.situacao = novaSituacao

    salvar()

    mostrarTarefas()

}


// ATYUALIZAR INDICADORES
function atualizarIndicadores() {

    let fazer = 0
    let fazendo = 0
    let feito = 0


    // Contar a quantidade de tarefas de cada situação
    tarefas.forEach(function(tarefa) {

        if (tarefa.situacao === "fazer") {
            fazer++
        }

        else if (tarefa.situacao === "fazendo") {
            fazendo++
        }

        else if (tarefa.situacao === "feito") {
            feito++
        }

    })


    // Mostrar quantidades
    document.getElementById("qFazer").textContent = fazer

    document.getElementById("qFazendo").textContent = fazendo

    document.getElementById("qFeito").textContent = feito


    // Atualizar gráfico
    atualizarGrafico(fazer, fazendo, feito)

}

// ATUALIZAR GRÁFICO
function atualizarGrafico(fazer, fazendo, feito) {

    grafico.data.datasets[0].data = [
        fazer,
        fazendo,
        feito
    ]

    grafico.update()

}

// INICIAR A APLICAÇÃO
mostrarTarefas()
