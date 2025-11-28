/*
    --- BIBLIOTECAS ---
*/ 

// Broker MQTT
import Aedes from "aedes";
// Conexão TCP
import Net from "net";
// Conexão MQTT para WS
import { WebSocketServer , WebSocket } from "ws";
// Base para WebSocket
import Http from "http";
// Fluxo entre camadas
import { Duplex } from "stream";

/*
    --- BANCO DE DADOS ---
*/
import { initDB } from "../db.js";


/*
    --- VARIÁVEIS DE SETUP ---
*/
// PORTAS
const PORT_MQTT = 1883;
const PORT_WS = 9001;
// BROKER MQTT
const Broker = Aedes();



/*
    --- MAIN ---
*/
const Main = ()=>{


    /*
        --- Setup ---
    */

    //Cria o serviço do Broker MQTT
    const ServerMqtt = Net.createServer(Broker.handle);

    //Cria o serviço HTTP
    const ServerHttp = Http.createServer();
    
    //Adiciona camada do WebSocket
    // const ServerWS = new WebSocket.Server({ server: ServerHttp })
    const ServerWS = new WebSocketServer({ server: ServerHttp});

    //Banco de dados
    const db = initDB();;

    //Insert dos dados no banco
    const SqlInsertDados = "INSERT INTO dados( use_id, dados_tipo, dados_valor, dados_generate) VALUES ( ?, ?, ?, ? );";


    /*
        --- Eventos Broker MQTT ---
    */
    
    //Evento de Conexão
    Broker.on( "client", (cliente)=>{
        console.log(`Cliente conectado: ${cliente.id}`)
    });

    //Evento de Desconexão
    Broker.on("clientDisconnect", (cliente)=>{
        console.log(`Cliente desconectado: ${cliente.id}`);
    });

    //Evento de Publish - Mensagem Enviada
    Broker.on("publish", (packet, client)=>{

        //Separa o tópico
        const [ esp_mac, tipo ] = packet.topic.split("/");

        //Verifica se é de um tópico de dados
        if( tipo === "temperatura" || tipo === "bpm" || tipo === "oxigenacao"){
            
            //Verifica se existe uma mensagem
            if(!packet.payload || packet.payload.length === 0){
                console.log(`Payload vazio`);
                return;
            }

            //Formata a mensagem em JSON
            const dados = JSON.parse(packet.payload.toString());

            //Verifica se os dados estão formatados
            if(!(dados.use_id && dados.dados_tipo && dados.dados_valor && dados.dados_generate)){
                console.log("Dados invalidos");
                return;
            }

            //Cria a array para enviar ao banco
            const data = [ dados.use_id, dados.dados_tipo, dados.dados_valor, new Date().toISOString()]

            try {
                //Registra os dados no banco
                const stmt = db.prepare(SqlInsertDados);
                stmt.run(data)
            } catch (error) {
                console.log(error);
            }

            //Logzinho
            console.log("Dados inseridos com sucesso");
        }
    });

    //Evento de Subscrição
    Broker.on("subscribe", (subscriptions, client)=>{
        console.log(`Cliente inscrito: ${client.id} | Tópicos: ${subscriptions.map(s => s.topic).join(', ')}`)
    });

    /*
        --- WebSocket ---
    */

    //Evento de conexão WS
    ServerWS.on("connection", (con) => {

        //Cria um canal de via dupla ponte entre WS <---> Broker
        const duplex = new Duplex({

            //Leitura, não faz nada mais obrigatória
            read(size) {},
            
            //Replica os dados do Broker no WS 
            write (chunk, encoding, callback) {
                con.send(chunk, encoding, callback);
            },

        });

        //Tudo que chega do  Broker é enviado ao WS
        duplex.on("data", (data) => con.send(data));

        //Tudo que  chega no WS é enviado ao Broker
        con.on("message", (msg) => duplex.push(msg));

        //Se a conexão com WS for encerada encera com o WS
        con.on("close", ()=> duplex.push(null))

        //Passa o duplex para o broker
        Broker.handle(duplex);

    });


    /*
        --- Inicia os Serviços ---
    */

    // Inicia o serviço do Broker MQTT
    ServerMqtt.listen(PORT_MQTT, () => {
        console.log(`Broker MQTT rodando na porta ${PORT_MQTT}`);
    });

    // Inicia o serviço do WS
    ServerHttp.listen(PORT_WS, () => {
        console.log(` WebSocket rodando na porta ${PORT_WS}`)
    });

    
};

Main();