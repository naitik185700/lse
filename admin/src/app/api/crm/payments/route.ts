import { createCrmCollectionHandlers } from "@/lib/crmCollectionRoute";

const handlers = createCrmCollectionHandlers({
  collectionKey: "payments",
  permission: "crm:payments",
  idPrefix: "pay",
  resourceName: "payment_ledger",
});

export const GET = handlers.GET;
export const POST = handlers.POST;
export const PATCH = handlers.PATCH;
export const DELETE = handlers.DELETE;
