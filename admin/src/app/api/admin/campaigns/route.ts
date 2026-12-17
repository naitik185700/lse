import { createCrmCollectionHandlers } from "@/lib/crmCollectionRoute";

const handlers = createCrmCollectionHandlers({
  collectionKey: "campaigns",
  permission: "seo:read",
  idPrefix: "camp",
  resourceName: "campaign",
});

export const GET = handlers.GET;
export const POST = handlers.POST;
export const PATCH = handlers.PATCH;
export const DELETE = handlers.DELETE;
