import express from "express";
import cors from "cors";
import path from "path";
import cookieParser from "cookie-parser";
import { MORGAN_FORMAT } from "./libs/config";
import morgan from "morgan";
import session from "express-session";
import ConnectMongoDB from "connect-mongodb-session";
import routerAdmin from "./routerAdmin";
import router from "./router";

//TCP-2
const MongoDBStore = ConnectMongoDB(session);
const store = new MongoDBStore({
  uri: String(process.env.MONGO_URL),
  collection: "sessions",
});

/** 1-ENTRANCE **/
const app = express();
app.use(express.static(path.join(__dirname, "public")));
app.use("/uploads", express.static("./uploads"));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());
app.use(
  cors({
    credentials: true,
    origin: true,
  }),
);
app.use(morgan(MORGAN_FORMAT));

/** 2-SESSIONS **/
app.use(
  session({
    secret: String(process.env.SESSION_SECRET),
    cookie: {
      maxAge: 1000 * 3600 * 3, //3h
    },
    store: store,
    resave: true, // resave session exprire
    saveUninitialized: true, // save new session
  }),
);

app.use(function (req, res, next) {
  const sessionInstance = req.session as any;
  res.locals.member = sessionInstance.member;
  next();
});

/** 3-VIEWS **/
app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");

/** 4-ROUTERS **/
app.use("/admin", routerAdmin);
app.use("/", router);

export default app;
