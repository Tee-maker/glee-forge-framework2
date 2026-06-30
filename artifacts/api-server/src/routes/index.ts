import { Router, type IRouter } from "express";
import healthRouter from "./health";
import incidentsRouter from "./incidents";
import hotspotsRouter from "./hotspots";
import analyticsRouter from "./analytics";
import predictionsRouter from "./predictions";
import patrolsRouter from "./patrols";

const router: IRouter = Router();

router.use(healthRouter);
router.use(incidentsRouter);
router.use(hotspotsRouter);
router.use(analyticsRouter);
router.use(predictionsRouter);
router.use(patrolsRouter);

export default router;
