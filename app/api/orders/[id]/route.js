import { ObjectId } from "mongodb";
import { getCurrentUserRecord } from "../../../lib/auth";
import { authFailure, authJson } from "../../../lib/auth-response";
import { findUserOrderById, serializeOrder } from "../../../models/Order";

export async function GET(_request, { params }) {
  try {
    const user = await getCurrentUserRecord();
    if (!user) {
      return authJson({ error: "Sign in to view this order." }, 401);
    }

    const { id } = await params;
    if (!ObjectId.isValid(id)) {
      return authJson({ error: "Invalid order ID." }, 400);
    }

    const order = await findUserOrderById(id, user._id);
    if (!order) return authJson({ error: "Order not found." }, 404);
    return authJson({ order: serializeOrder(order) });
  } catch (error) {
    return authFailure(error, "Unable to load this order right now.");
  }
}
