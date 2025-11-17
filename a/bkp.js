// IMPORTS
import aedes from "aedes";
import ws from "ws";
import http from "http";
import net from "net";
import { Duplex } from "stream";
import { initDB } from "../db.js";

// FUNÇÃO PRINCIPAL
async function main() {

  const PORT_MQTT = 1883;
  const WS_PORT =  9001;
  // Cria o servidor MQTT
  const server = net.createServer(aedes.handle);

  // Evento de conexão no broker
  aedes.on('client', (client) => {
    console.log(`Cliente conectado: ${client.id} | Conexão: ${JSON.stringify(client.connDetails)}`);
  });
    



  // Evento de desconexão
  aedes.on('clientDisconnect', (client) => {
    console.log(`Cliente desconectado: ${client.id} | Conexão: ${JSON.stringify(client.connDetails)}`);
  });

  aedes.on('publish', async (packet, client) => {
      // const [esp_mac, action] = packet.topic.split('/');

      // if (client) {
      //   console.log(
      //   'Novo Publish Recebido:\n' +
      //   `Cliente: ${client ? client.id : 'Interno/Retain'}\n` +
      //   `Conexão: ${client && client.connDetails ? JSON.stringify(client.connDetails) : 'N/A'}\n` +
      //   `Tópico: ${packet.topic}\n` +
      //   `Payload: ${packet.payload.toString()}`
      //   );
      //   if (action === "temperatura" || action === "bpm" || action === "oxigenacao") {
      //     try {
      //         if (!(client.id && packet.payload)) {
      //             throw new Error('Erro de client e payload');
      //         }

      //         const data = JSON.parse(packet.payload.toString());

      //         if (!(data && data.use_id && data.dados_tipo && data.dados_valor && data.dados_generate)) {
      //             throw new Error('Dado Inválido');
      //         }
      //     const dados_generate = new Date( data.dados_generate*1000);
      //         // 🔹 Insere os dados no banco
      //         const sql = "INSERT INTO dados (use_id, dados_tipo, dados_valor, dados_generate) VALUES (?, ?, ?, ?);";
      //         const dados = [data.use_id, data.dados_tipo, data.dados_valor, dados_generate ];
              
      //         const res = await db.query(sql, dados);
      //         console.log(`✅ Dado inserido no banco: ${res}`);

      //     } catch (error) {
      //         console.log(`❌ Erro: ${error.message}`);
      //     }
      //   }

      // }
  });


    
  // Evento de inscrição em tópicos
  aedes.on('subscribe', (subscriptions, client) => {
    console.log(`Cliente inscrito: ${client.id} | Tópicos: ${subscriptions.map(s => s.topic).join(', ')}`);
  });
    
  // Inicia o servidor
  server.listen(PORT_MQTT, () => {
    console.log(`Broker MQTT rodando na porta ${PORT_MQTT}`);
  });




  // const db = await initDB();
  // const broker = aedes();

  // // Servidor MQTT TCP
  // const tcpServer = net.createServer(broker.handle);

  // tcpServer.listen(1883, () => {
  //   console.log("📡 Broker MQTT (TCP) rodando na porta 1883");
  // });

  // // Logs de conexão/desconexão
  // broker.on("client", (client) => {
  //   console.log(`🟢 Cliente conectado: ${client?.id || "Desconhecido"}`);
  // });

  // broker.on("clientDisconnect", (client) => {
  //   console.log(`🔴 Cliente desconectado: ${client?.id || "Desconhecido"}`);
  // });

  // // Log de inscrição
  // broker.on("subscribe", (subscriptions, client) => {
  //   const topics = subscriptions.map((s) => s.topic).join(", ");
  //   console.log(`📬 Cliente ${client?.id || "?"} inscrito em: ${topics}`);
  // });

  // // Evento de publicação
  // broker.on("publish", async (packet, client) => {
  //   if (!client) return; // Ignora mensagens internas do broker

  //   const [esp_mac, action] = packet.topic.split("/");

  //   console.log(
  //     `📨 Publish de ${client.id} | Tópico: ${packet.topic} | Payload: ${packet.payload.toString()}`
  //   );

  //   // Exemplo: tratamento de inserção no banco
  //   // (mantive o seu trecho comentado para você habilitar quando quiser)
  //   /*
  //   if (["temperatura", "bpm", "oxigenacao"].includes(action)) {
  //     try {
  //       const data = JSON.parse(packet.payload.toString());

  //       if (!(data?.use_id && data?.dados_tipo && data?.dados_valor && data?.dados_generate)) {
  //         throw new Error("Dado inválido");
  //       }

  //       const dados_generate = new Date(data.dados_generate * 1000);
  //       const sql = "INSERT INTO dados (use_id, dados_tipo, dados_valor, dados_generate) VALUES (?, ?, ?, ?)";
  //       const params = [data.use_id, data.dados_tipo, data.dados_valor, dados_generate];

  //       await db.query(sql, params);
  //       console.log("✅ Dado inserido com sucesso");
  //     } catch (error) {
  //       console.error("❌ Erro ao inserir dado:", error.message);
  //     }
  //   }
  //   */
  // });

  // // Servidor HTTP + WebSocket para MQTT
  // const httpServer = http.createServer();
  // const wss = new ws.Server({ server: httpServer });

  // wss.on("connection", (socket) => {
  //   const duplex = new Duplex({
  //     read() {},
  //     write(chunk, encoding, callback) {
  //       socket.send(chunk, encoding, callback);
  //     },
  //   });

  //   socket.on("message", (msg) => duplex.push(msg));
  //   socket.on("close", () => duplex.push(null));
  //   socket.on("error", (err) => console.error("⚠️ Erro WS:", err));

  //   broker.handle(duplex);
  // });

  // httpServer.listen(9001, () => {
  //   console.log("🌐 Broker MQTT (WebSocket) rodando na porta 9001");
  // });
  // Servidor HTTP + WebSockets para MQTT
  const httpServer = http.createServer();
  const wss = new ws.Server({ server: httpServer });

  wss.on("connection", (ws) => {
    const stream = require("stream");
    const duplex = new stream.Duplex({
      read(size) {},
      write(chunk, encoding, callback) {
        ws.send(chunk, encoding, callback);
      },
    });

    duplex.on("data", (data) => ws.send(data));
    ws.on("message", (msg) => duplex.push(msg));
    ws.on("close", () => duplex.push(null));

    aedes.handle(duplex);
  });

  httpServer.listen(WS_PORT, () => {
    console.log(`Broker MQTT WebSocket rodando na porta ${WS_PORT}`);
  });
}

main().catch((err) => {
  console.error("❌ Erro fatal:", err);
});
