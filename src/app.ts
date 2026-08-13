import express, { Request, Response, NextFunction } from "express";
import postsRouter from "./routes/posts";

const app = express();

app.use(express.json());

// Stub authentication
app.use((req: Request, _res: Response, next: NextFunction) => {
  (req as any).user = { id: 1 };
  next();
});

app.use("/posts", postsRouter);

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);

  res.status(500).json({
    error: "internal server error",
  });
});

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});