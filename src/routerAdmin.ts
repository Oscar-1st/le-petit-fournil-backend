import express from "express";
import bakeryController from "./controllers/bakery.controller";
import makeUploader from "./libs/utils/uploader";
import productController from "./controllers/product.controller";
const routerAdmin = express.Router();

/* Bakery Routes */
routerAdmin.get("/", bakeryController.goHome);
routerAdmin.get("/login", bakeryController.getLogin);
routerAdmin.post("/login", bakeryController.processLogin);
routerAdmin.get("/signup", bakeryController.getSignup);
routerAdmin.post(
  "/signup",
  makeUploader("members").single("memberImage"),
  bakeryController.processSignup,
);
routerAdmin.get("/logout", bakeryController.logout);

/** Product */
routerAdmin.post(
  "/product/create",
  bakeryController.verifyBaker,
  makeUploader("products").array("productImages", 5),
  productController.createNewProduct,
);

routerAdmin.get(
  "/product/all",
  bakeryController.verifyBaker,
  productController.getAllProducts,
);

routerAdmin.post(
  "/product/:id",
  bakeryController.verifyBaker,
  productController.updateChosenProduct,
);

/** User  */
routerAdmin.get(
  "/user/all",
  bakeryController.verifyBaker,
  bakeryController.getUsers,
);

routerAdmin.post(
  "/user/edit",
  bakeryController.verifyBaker,
  bakeryController.updateChosenUser,
);

/** Bakery Atmosphere */
routerAdmin.post(
  "/bakery/seasonal-mood",
  bakeryController.verifyBaker,
  bakeryController.updateSeasonalMood,
);

export default routerAdmin;
