import { Router } from "express";

const router = Router();

router.get("/predictions/model-registry", (_req, res) => {
  res.json([
    { name: "KDE (baseline)", version: "v1.0", f1Score: 0.47, pai: 1.9, status: "active", precision: 0.44, recall: 0.51, stability: 0.90 },
    { name: "Random Forest", version: "v3.2", f1Score: 0.71, pai: 3.4, status: "active", precision: 0.74, recall: 0.68, stability: 0.85 },
    { name: "K-Means Hotspot", version: "v1.4", f1Score: 0.60, pai: 2.7, status: "candidate", precision: 0.63, recall: 0.57, stability: 0.78 },
    { name: "Neural Network", version: "v2.1", f1Score: 0.74, pai: 3.8, status: "candidate", precision: 0.76, recall: 0.72, stability: 0.82 },
    { name: "LSTM (temporal)", version: "v2.6", f1Score: 0.78, pai: 4.2, status: "active", precision: 0.81, recall: 0.76, stability: 0.88 },
  ]);
});

export default router;
