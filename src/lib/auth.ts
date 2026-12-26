
import jwt from "jsonwebtoken";

export function getUserIdFromRequest(request: Request): string | null {
  try {
    const authHeader = request.headers.get("authorization");

    if (!authHeader?.startsWith("Bearer ")) {
      return null;
    }

    const token = authHeader.substring(7);
    const secret = process.env.JWT_SECRET;

    if (!secret) {
      return null;
    }

    const decoded = jwt.verify(token, secret);

    if (
      typeof decoded === "string" ||
      typeof decoded.userId !== "string"
    ) {
      return null;
    }

    return decoded.userId;
  } catch {
    return null;
  }
}
