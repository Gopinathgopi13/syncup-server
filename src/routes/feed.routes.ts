import { Router } from "express";
import * as feedController from "../controllers/feed.controller";

const router = Router();

router.get("/", feedController.getFeed);
router.post("/", feedController.createFeed);

export default router;
