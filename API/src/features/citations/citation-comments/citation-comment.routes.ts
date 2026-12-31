
import { Router } from "express";
import * as citationCommentController from "./citation-comment.controller";
import { requireAuthentication } from "../../../middleware/request-auth.middleware";

const router = Router();

router.post(
    "/comment",
    requireAuthentication,
    citationCommentController.createCitationComment
);

export default router;
