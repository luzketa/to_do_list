const form = document.getElementById("form-tarefa");
const inputTitulo = document.getElementById("titulo");
const listaTarefas = document.getElementById("lista-tarefas");
const mensagem = document.getElementById("mensagem");

// Busca todas as tarefas da API
async function carregarTarefas() {
  try {
    limparMensagem();

    const resposta = await fetch("/tarefas");

    if (!resposta.ok) {
      throw new Error("Não foi possível carregar as tarefas");
    }

    const tarefas = await resposta.json();
    renderizarTarefas(tarefas);
  } catch (erro) {
    mostrarMensagem(erro.message, true);
  }
}

// Cria uma nova tarefa via API
async function criarTarefa(titulo) {
  try {
    limparMensagem();

    const resposta = await fetch("/tarefas", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ titulo })
    });

    if (!resposta.ok) {
      const erroApi = await resposta.json();
      throw new Error(erroApi.erro || "Erro ao criar tarefa");
    }

    mostrarMensagem("Tarefa criada com sucesso");
    await carregarTarefas();
  } catch (erro) {
    mostrarMensagem(erro.message, true);
  }
}

// Conclui tarefa via API
async function concluirTarefa(id) {
  try {
    limparMensagem();

    const resposta = await fetch(`/tarefas/${id}/concluir`, {
      method: "PUT"
    });

    if (!resposta.ok) {
      const erroApi = await resposta.json();
      throw new Error(erroApi.erro || "Erro ao concluir tarefa");
    }

    mostrarMensagem("Tarefa concluída com sucesso");
    await carregarTarefas();
  } catch (erro) {
    mostrarMensagem(erro.message, true);
  }
}

// Remove tarefa via API
async function removerTarefa(id) {
  try {
    limparMensagem();

    const resposta = await fetch(`/tarefas/${id}`, {
      method: "DELETE"
    });

    if (!resposta.ok) {
      const erroApi = await resposta.json();
      throw new Error(erroApi.erro || "Erro ao remover tarefa");
    }

    mostrarMensagem("Tarefa removida com sucesso");
    await carregarTarefas();
  } catch (erro) {
    mostrarMensagem(erro.message, true);
  }
}

// Renderiza a lista no HTML
function renderizarTarefas(tarefas) {
  listaTarefas.innerHTML = "";

  if (tarefas.length === 0) {
    listaTarefas.innerHTML = `<li class="vazia">Nenhuma tarefa cadastrada.</li>`;
    return;
  }

  tarefas.forEach((tarefa) => {
    const li = document.createElement("li");
    li.className = tarefa.concluida ? "tarefa concluida" : "tarefa";

    const span = document.createElement("span");
    span.textContent = tarefa.titulo;

    const acoes = document.createElement("div");
    acoes.className = "acoes";

    if (!tarefa.concluida) {
      const botaoConcluir = document.createElement("button");
      botaoConcluir.textContent = "Concluir";
      botaoConcluir.addEventListener("click", () => concluirTarefa(tarefa.id));
      acoes.appendChild(botaoConcluir);
    }

    const botaoRemover = document.createElement("button");
    botaoRemover.textContent = "Remover";
    botaoRemover.className = "remover";
    botaoRemover.addEventListener("click", () => removerTarefa(tarefa.id));
    acoes.appendChild(botaoRemover);

    li.appendChild(span);
    li.appendChild(acoes);
    listaTarefas.appendChild(li);
  });
}

// Mensagens na tela
function mostrarMensagem(texto, erro = false) {
  mensagem.textContent = texto;
  mensagem.className = erro ? "mensagem erro" : "mensagem sucesso";
}

function limparMensagem() {
  mensagem.textContent = "";
  mensagem.className = "mensagem";
}

// Evento de submit do formulário
form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const titulo = inputTitulo.value.trim();

  if (!titulo) {
    mostrarMensagem("Digite um título para a tarefa", true);
    return;
  }

  await criarTarefa(titulo);

  inputTitulo.value = "";
  inputTitulo.focus();
});

// Carrega as tarefas ao abrir a página
carregarTarefas();