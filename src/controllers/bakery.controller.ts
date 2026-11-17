import { T } from "../libs/types/common";
import { NextFunction, Request, Response } from "express";

const bakeryController: T = {};

bakeryController.goHome = (req: Request, res: Response) => {
  try {
    console.log("goHome");
    res.render("home");
  } catch (err) {
    console.log("Error in goHome:", err);
    res.redirect("/admin");
  }
};

export default bakeryController;
