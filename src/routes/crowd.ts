import { Router } from 'express';
import CrowdController from '../controllers/crowd';

const router: Router = Router();

// Get crowd level
router.get("/get", CrowdController.getCrowdLevel);

// Update crowd level
router.post("/update", CrowdController.updateCrowdLevel);

export default router;
