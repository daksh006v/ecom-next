import { z } from "zod";
import { ORDER_STATUSES } from "@/lib/order-status";

export const orderStatusUpdateSchema = z.object({
  status: z.enum(ORDER_STATUSES),
  note: z.string().trim().max(500, "Reason is too long").optional(),
});

export type OrderStatusUpdateInput = z.infer<typeof orderStatusUpdateSchema>;
