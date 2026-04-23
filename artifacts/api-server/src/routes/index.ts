import { Router, type IRouter } from "express";
import healthRouter from "./health";
import translateRouter from "./translate";
import captureEmailRouter from "./captureEmail";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/translate", translateRouter);
router.use("/capture-email", captureEmailRouter);

export default router;
