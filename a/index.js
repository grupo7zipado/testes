// IMPROTS
// BROKER MQTT
const aedes = require('aedes')();
// CRIA AS PORTAS DE ACESSO 
const net = require('net');
// CRIA O SERVIÇO WS
const ws = require("ws");
// CRIA O SERVIÇO HTTP
const http = require("http");

const initDB = require("../db");

const Main = async ()=>{
  const db = await initDB();

//   await db.exec(`
//     INSERT INTO 
// 	usuarios(usu_nome, usu_nascimento)
// VALUES
// 	("José Manga", "2001-12-25"),
// 	("Arnaldo Miguel da Silva", "2000-04-01"),
//     ("Bruno Henrique dos Santos", "1998-07-15"),
//     ("Camila Fernanda Oliveira", "2001-12-03"),
//     ("Diego Rafael Lima", "1995-09-27"),
//     ("Eduarda Cristina Mendes", "1999-06-10"),
//     ("Fernando Augusto Pereira", "2002-02-18"),
//     ("Gabriela Nunes de Souza", "1997-11-22"),
//     ("Henrique Matheus Rocha", "2000-08-05"),
//     ("Isabela Vitória Cardoso", "1996-05-30")
// ;

// INSERT INTO 
// 	esp(esp_mac)
// VALUES
// 	("00:14:22:01:23:45"), 
// 	("A2:B4:C6:D8:E0:F2"),  
//     ("1A:2B:3C:4D:5E:6F"),   
//     ("3E:7F:9A:BC:DE:F0"),  
//     ("10:32:54:76:98:BA"),  
//     ("5C:AF:3E:8D:91:02"),  
//     ("D0:57:92:1B:3C:4E"),  
//     ("FA:CE:12:34:56:78"),  
//     ("7B:3D:5F:8A:92:AC"),  
//     ("C4:D2:E1:F0:3B:9A")  
// ;


// INSERT INTO 
// 	usuariosEsp( usu_id, esp_id)
// VALUES
// 	(1,1),
// 	(2,2),
// 	(3,3),
// 	(4,4),
// 	(5,5),
// 	(6,6),
// 	(7,7),
// 	(8,8),
// 	(9,9),
// 	(10,10)
// ;  
//   `)

  // Porta do broker MQTT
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
      const [esp_mac, action] = packet.topic.split('/');

      if (client) {
        if (action === "temperatura" || action === "bpm" || action === "oxigenacao") {
          try {
              if (!(client.id && packet.payload)) {
                  throw new Error('Erro de client e payload');
              }

              const data = JSON.parse(packet.payload.toString());

              if (!(data && data.use_id && data.dados_tipo && data.dados_valor && data.dados_generate)) {
                  throw new Error('Dado Inválido');
              }
              const dados_generate = new Date().toISOString();

              // 🔹 Insere os dados no banco
              const sql = "INSERT INTO dados (use_id, dados_tipo, dados_valor, dados_generate) VALUES (?, ?, ?, ?);";
              const dados = [data.use_id, data.dados_tipo, data.dados_valor, dados_generate ];
              await db.run(sql, dados)
              
              console.log(`✅ Dado inserido no banco: ${res}`);

          } catch (error) {
              console.log(`❌ Erro: ${error.message}`);
          }
        }

      }
  });


    
  // Evento de inscrição em tópicos
  aedes.on('subscribe', (subscriptions, client) => {
    console.log(`Cliente inscrito: ${client.id} | Tópicos: ${subscriptions.map(s => s.topic).join(', ')}`);
  });
    
  // Inicia o servidor
  server.listen(PORT_MQTT, () => {
    console.log(`Broker MQTT rodando na porta ${PORT_MQTT}`);
  });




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

Main()