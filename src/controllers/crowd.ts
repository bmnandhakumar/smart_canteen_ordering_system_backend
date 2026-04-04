import { Request, Response } from "express";
import { CrowdService } from "../models/crowd_service_model";

class CrowdController {
  // Update or create crowd level
  static async updateCrowdLevel(req: Request, res: Response): Promise<Response> {
    try {
      const { people, level } = req.body;

      console.log("Received crowd update:", { people, level });

      if (people === undefined || !level) {
        return res.status(400).json({
          success: false,
          message: "people and level are required"
        });
      }

      // Find existing document or create new one (upsert)
      const crowdData = await CrowdService.findOneAndUpdate(
        {}, // empty filter finds first document
        { people, level },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );

      return res.status(200).json({
        success: true,
        data: {
          people: crowdData.people,
          level: crowdData.level
        }
      });

    } catch (error) {
      console.error("Error updating crowd level:", error);
      return res.status(500).json({
        success: false,
        message: "Internal server error"
      });
    }
  }

  // Get current crowd level
  static async getCrowdLevel(_req: Request, res: Response): Promise<Response> {
    try {
      const crowdData = await CrowdService.findOne().sort({ updated_at: -1 });

      if (!crowdData) {
        return res.status(200).json({
          success: true,
          data: {
            people: 0,
            level: "LOW"
          }
        });
      }

      return res.status(200).json({
        success: true,
        data: {
          people: crowdData.people,
          level: crowdData.level
        }
      });

    } catch (error) {
      console.error("Error fetching crowd level:", error);
      return res.status(500).json({
        success: false,
        message: "Internal server error"
      });
    }
  }
}

export default CrowdController;
