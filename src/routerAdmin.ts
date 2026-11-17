import express from "express";
import bakeryController from "./controllers/bakery.controller";
const routerAdmin = express.Router();

/* Bakery Routes */
routerAdmin.get("/", bakeryController.goHome)


export default routerAdmin;