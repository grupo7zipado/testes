// Imports (ESM)
import cors from "cors";
import express from "express";

// Rotas
import {router} from "./routers/router.js";

const app = express();
app.use(cors());
app.use(express.json());
app.use(router);

//porta que o node vai roda
const porta = 3333;

app.listen(porta, () => {
    console.log('Servidor iniciado na porta ' + porta); 
});