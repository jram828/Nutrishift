import { Router } from "express";
import { changePasswordHandler, loginHandler, loginHandlerGoogle, recoverPasswordHandler } from '../handlers/loginHandler.js'

const loginRouter = Router();

loginRouter.get("/", loginHandler);
loginRouter.get("/google", loginHandlerGoogle);
loginRouter.get("/password", recoverPasswordHandler);
loginRouter.post("/password", changePasswordHandler);

export default loginRouter