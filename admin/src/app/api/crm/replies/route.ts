import { createCrmCollectionHandlers } from "@/lib/crmCollectionRoute";

const handlers = createCrmCollectionHandlers({
  collectionKey: "legalReplies",
  permission: "crm:legal",
  idPrefix: "reply",
  resourceName: "legal_reply",
});

export const GET = handlers.GET;
export const POST = handlers.POST;
export const PATCH = handlers.PATCH;
export const DELETE = handlers.DELETE;
