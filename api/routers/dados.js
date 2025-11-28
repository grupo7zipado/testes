// Imports
import express from "express";
import { AllDataUser, LastDataUsers } from "../controllers/dadosControllers.js";

// Cria as rotas
const dadosRouter = express.Router();

// Associa funções às rotas
dadosRouter.get("/allDataUser/:usu_id", AllDataUser);
dadosRouter.get("/lastDataUsers", LastDataUsers);

// Exporta
export { dadosRouter };
