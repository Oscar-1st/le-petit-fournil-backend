import { T } from "../libs/types/common";
import { NextFunction, Request, Response } from "express";
import { AdminRequest, LoginInput, MemberInput } from "../libs/types/member";
import Errors, { HttpCode, Message } from "../libs/Error";
import { MemberType } from "../libs/enums/member.enum";
import MemberService from "../models/Member.service";

const bakeryController: T = {};
const memberService = new MemberService();

bakeryController.goHome = (req: Request, res: Response) => {
  try {
    console.log("goHome");
    res.render("home");
  } catch (err) {
    console.log("Error, goHome:", err);
    res.redirect("/admin");
  }
};

bakeryController.getSignup = (req: Request, res: Response) => {
  try {
    console.log("getSignup");
    res.render("signup");
  } catch (err) {
    console.log("Error, getSignup:", err);
    res.redirect("/admin");
  }
};

bakeryController.getLogin = (req: Request, res: Response) => {
  try {
    console.log("getLogin");
    res.render("login");
  } catch (err) {
    console.log("Error, getLogin:", err);
    res.redirect("/admin");
  }
};

bakeryController.processSignup = async (req: AdminRequest, res: Response) => {
  try {
    console.log("processSignup");
    const file = req.file;
    if (!file)
      throw new Errors(HttpCode.BAD_REQUEST, Message.SOMETHING_WENT_WRONG);

    const newMember: MemberInput = req.body;
    newMember.memberImage = file?.path;
    newMember.memberType = MemberType.BAKERY;
    const result = await memberService.processSignup(newMember);

    req.session.member = result;
    req.session.save(function () {
      if (req.headers.accept?.includes("application/json")) {
        res.send(result);
      } else {
        res.redirect("/admin/product/all");
      }
    });
  } catch (err) {
    console.log("Error in processSignup:", err);
    const message =
      err instanceof Errors ? err.message : Message.SOMETHING_WENT_WRONG;
    res.redirect(
      `/admin/signup?alert=${encodeURIComponent(message)}&alertType=error`,
    );
  }
};

bakeryController.processLogin = async (req: AdminRequest, res: Response) => {
  try {
    console.log("Login Page");
    const input: LoginInput = req.body;
    const result = await memberService.processLogin(input);

    req.session.member = result;
    console.log("req.session.member:", req.session.member);
    req.session.save(function () {
      if (req.headers.accept?.includes("application/json")) {
        res.send(result);
      } else {
        res.redirect("/admin/product/all");
      }
    });
  } catch (err) {
    console.log("Error in processLogin:", err);
    const message =
      err instanceof Errors ? err.message : Message.SOMETHING_WENT_WRONG;
    res.redirect(
      `/admin/login?alert=${encodeURIComponent(message)}&alertType=error`,
    );
  }
};

bakeryController.logout = async (req: AdminRequest, res: Response) => {
  try {
    console.log("Logout");
    req.session.destroy(function () {
      res.redirect(
        `/admin?alert=${encodeURIComponent("You have been signed out.")}&alertType=info`,
      );
    });
  } catch (err) {
    console.log("Error in logout:", err);
    res.send(err);
    res.redirect("/admin");
  }
};

bakeryController.verifyBaker = (
  req: AdminRequest,
  res: Response,
  next: NextFunction,
) => {
  if (req.session?.member?.memberType === MemberType.BAKERY) {
    req.member = req.session.member;
    next();
  } else {
    const message = Message.NOT_AUTHENTICATED;
    res.redirect(
      `/admin/login?alert=${encodeURIComponent(message)}&alertType=warning`,
    );
  }
};

bakeryController.getUsers = async (req: Request, res: Response) => {
  try {
    console.log("getUsers");
    const result = await memberService.getUsers();

    res.render("users", { users: result });
  } catch (error) {
    console.log("Error in getUsers:", error);
    res.redirect("/admin/login");
  }
};

bakeryController.updateChosenUser = async (req: Request, res: Response) => {
  try {
    console.log("updateChosenUser"); 
    const result = await memberService.updateChosenUser(req.body);

    res.status(HttpCode.OK).json({ data: result });
  } catch (err) {
    console.log("Error in updateChosenUser:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

bakeryController.updateSeasonalMood = async (
  req: AdminRequest,
  res: Response,
) => {
  try {
    console.log("updateSeasonalMood");
    const seasonalMood = String(req.body.seasonalMood || "auto");
    const result = await memberService.updateSeasonalMood(
      req.member,
      seasonalMood,
    );

    req.session.member = result;
    req.session.save(() => {
      res.status(HttpCode.OK).json({ data: result });
    });
  } catch (err) {
    console.log("Error in updateSeasonalMood:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

export default bakeryController;
