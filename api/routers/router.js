// Imports das rotas
import { dadosRouter } from "./dados.js";
// import { espRouter } from "./esp.js";
// import { usuariosEspRouter } from "./usuariosEsp.js";
// import { usuariosRouter } from "./usuarios.js";

// Express
import express from "express";

// cria o router
const router = express.Router();

// recebe todas as rotas
router.use("/", dadosRouter);
// router.use("/", usuariosRouter);
// router.use("/", espRouter);
// router.use("/", usuariosEspRouter);

// exporta em ESM
export { router };
