import type { VercelRequest, VercelResponse } from "@vercel/node";

export default function handler(req: VercelRequest, res: VercelResponse) {
  res.status(200).json([
    {
      id: 1,
      business: "Sample Store",
      owner: "Juan Dela Cruz",
      status: "Pending"
    }
  ]);
}