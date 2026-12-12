import { requireAdmin } from "../../../lib/admin-auth";
import { authFailure, authJson } from "../../../lib/auth-response";
import {
  getAdminOrderOverview,
  serializeOrder,
} from "../../../models/Order";
import { serializeProduct } from "../../../models/Product";

export async function GET() {
  try {
    const access = await requireAdmin();
    if (access.error) return access.error;

    const overview = await getAdminOrderOverview();
    return authJson({
      ...overview,
      recentOrders: overview.recentOrders.map((order) =>
        serializeOrder(order, { admin: true }),
      ),
      recentProducts: overview.recentProducts.map((product) =>
        serializeProduct(product, true),
      ),
    });
  } catch (error) {
    return authFailure(error, "Unable to load the dashboard right now.");
  }
}
