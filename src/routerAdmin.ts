import express from "express";
import bakeryController from "./controllers/bakery.controller";
import makeUploader from "./libs/utils/uploader";
const routerAdmin = express.Router();

/* Bakery Routes */
routerAdmin.post("/login", bakeryController.processLogin);

routerAdmin
  .post(
    "/signup",
    makeUploader("members").single("memberImage"),
    bakeryController.processSignup,
  );
// routerAdmin.get("/logout", bakeryController.logout);

export default routerAdmin;
