import { createCrmCollectionHandlers } from "@/lib/crmCollectionRoute";

const handlers = createCrmCollectionHandlers({
  collectionKey: "followUps",
  permission: "leads:read",
  idPrefix: "fu",
  resourceName: "follow_up",
});

export const GET = handlers.GET;
export const POST = handlers.POST;
export const PATCH = handlers.PATCH;
export const DELETE = handlers.DELETE;
