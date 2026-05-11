import { Router, type IRouter } from "express";
import healthRouter from "./health";
import translateRouter from "./translate";
import captureEmailRouter from "./captureEmail";
import adminEmailsRouter from "./admin/emails";
import reportsRouter from "./reports";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/translate", translateRouter);
router.use("/capture-email", captureEmailRouter);
router.use("/admin/emails", adminEmailsRouter);
router.use("/reports", reportsRouter);

export default router;
