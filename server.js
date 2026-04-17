const http = require("http");
const fs = require("fs");
const path = require("path");

let tarefas = [
  { id: 1, titulo: "Estudar Node.js", concluida: false },
  { id: 2, titulo: "Fazer integração com fetch", concluida: true }
];

let proximoId = 3;

// Lê o body da requisição e transforma em JSON
function lerBody(req) {
  return new Promise((resolve, reject) => {
    let dados = "";

    req.on("data", (chunk) => {
      dados += chunk.toString();
    });

    req.on("end", () => {
      try {
        resolve(dados ? JSON.parse(dados) : {});
      } catch (erro) {
        reject(new Error("JSON inválido"));
      }
    });

    req.on("error", reject);
  });
}

// Envia resposta JSON
function enviarJson(res, statusCode, dados) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8"
  });
  res.end(JSON.stringify(dados));
}

// Serve arquivos do front
function servirArquivo(res, nomeArquivo, tipoConteudo) {
  const caminho = path.join(__dirname, "public", nomeArquivo);

  fs.readFile(caminho, (erro, conteudo) => {
    if (erro) {
      enviarJson(res, 500, { erro: "Erro ao carregar arquivo" });
      return;
    }

    res.writeHead(200, {
      "Content-Type": tipoConteudo
    });
    res.end(conteudo);
  });
}

// Verifica rota PUT /tarefas/:id/concluir
function ehRotaConcluir(pathname) {
  const partes = pathname.split("/").filter(Boolean);
  return (
    partes.length === 3 &&
    partes[0] === "tarefas" &&
    !isNaN(Number(partes[1])) &&
    partes[2] === "concluir"
  );
}

// Verifica rota DELETE /tarefas/:id
function ehRotaExcluir(pathname) {
  const partes = pathname.split("/").filter(Boolean);
  return (
    partes.length === 2 &&
    partes[0] === "tarefas" &&
    !isNaN(Number(partes[1]))
  );
}

const servidor = http.createServer(async (req, res) => {
  // CORS básico
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }

  const url = new URL(req.url, `http://${req.headers.host}`);
  const pathname = url.pathname;
  const metodo = req.method;

  try {
    // FRONT
    if (metodo === "GET" && pathname === "/") {
      servirArquivo(res, "index.html", "text/html; charset=utf-8");
      return;
    }

    if (metodo === "GET" && pathname === "/style.css") {
      servirArquivo(res, "style.css", "text/css; charset=utf-8");
      return;
    }

    if (metodo === "GET" && pathname === "/script.js") {
      servirArquivo(res, "script.js", "application/javascript; charset=utf-8");
      return;
    }

    // API
    if (metodo === "GET" && pathname === "/tarefas") {
      enviarJson(res, 200, tarefas);
      return;
    }

    if (metodo === "POST" && pathname === "/tarefas") {
      const body = await lerBody(req);

      if (!body.titulo || typeof body.titulo !== "string" || !body.titulo.trim()) {
        enviarJson(res, 400, { erro: "O título da tarefa é obrigatório" });
        return;
      }

      const novaTarefa = {
        id: proximoId++,
        titulo: body.titulo.trim(),
        concluida: false
      };

      tarefas.push(novaTarefa);

      enviarJson(res, 201, novaTarefa);
      return;
    }

    if (metodo === "PUT" && ehRotaConcluir(pathname)) {
      const partes = pathname.split("/").filter(Boolean);
      const id = Number(partes[1]);

      const tarefa = tarefas.find((t) => t.id === id);

      if (!tarefa) {
        enviarJson(res, 404, { erro: "Tarefa não encontrada" });
        return;
      }

      tarefa.concluida = true;

      enviarJson(res, 200, tarefa);
      return;
    }

    if (metodo === "DELETE" && ehRotaExcluir(pathname)) {
      const partes = pathname.split("/").filter(Boolean);
      const id = Number(partes[1]);

      const indice = tarefas.findIndex((t) => t.id === id);

      if (indice === -1) {
        enviarJson(res, 404, { erro: "Tarefa não encontrada" });
        return;
      }

      const removida = tarefas.splice(indice, 1)[0];

      enviarJson(res, 200, {
        mensagem: "Tarefa removida com sucesso",
        tarefa: removida
      });
      return;
    }

    enviarJson(res, 404, { erro: "Rota não encontrada" });
  } catch (erro) {
    if (erro.message === "JSON inválido") {
      enviarJson(res, 400, { erro: "JSON inválido" });
      return;
    }

    enviarJson(res, 500, { erro: "Erro interno do servidor" });
  }
});

servidor.listen(3001, () => {
  console.log("Servidor rodando em http://localhost:3001");
});