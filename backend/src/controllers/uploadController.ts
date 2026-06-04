import { distributeUpload, getLatestDistribution } from "../services/distributionService.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { HttpError } from "../utils/httpError.js";

export const distributeFile = asyncHandler(async (request, response) => {
  if (!request.admin) {
    throw new HttpError(401, "Authentication required");
  }

  if (!request.file) {
    throw new HttpError(400, "Please upload a CSV, XLSX, or XLS file");
  }

  const result = await distributeUpload(request.file, request.admin.id);
  response.status(201).json(result);
});

export const latestDistribution = asyncHandler(async (_request, response) => {
  const result = await getLatestDistribution();
  response.status(200).json({ distribution: result });
});
