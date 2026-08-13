import { Router, Request, Response, NextFunction } from "express";
import prisma from "../lib/prisma";

const router = Router();

router.post(
  "/:id/vote",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const postId = parseInt(req.params.id as string, 10);
      const userId = 1;

      // Validate post ID
      if (isNaN(postId)) {
        return res.status(400).json({
          error: "invalid post id",
        });
      }

      // Create vote and increment score atomically
      const [post] = await prisma.$transaction([
        prisma.post.update({
          where: {
            id: postId,
          },
          data: {
            score: {
              increment: 1,
            },
          },
          select: {
            score: true,
          },
        }),

        prisma.vote.create({
          data: {
            userId,
            postId,
          },
        }),
      ]);

      return res.status(201).json({
        score: post.score,
      });
    } catch (error: any) {
      // User already voted
      if (error?.code === "P2002") {
        return res.status(409).json({
          error: "already voted",
        });
      }

      // Post does not exist
      if (error?.code === "P2025") {
        return res.status(404).json({
          error: "post not found",
        });
      }

      next(error);
    }
  },
);

export default router;