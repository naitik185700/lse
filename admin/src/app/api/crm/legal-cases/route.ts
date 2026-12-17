import { createCrmCollectionHandlers } from "@/lib/crmCollectionRoute";

const handlers = createCrmCollectionHandlers({
  collectionKey: "legalCases",
  permission: "crm:legal",
  idPrefix: "case",
  resourceName: "legal_case",
});

export const GET = handlers.GET;
export const POST = handlers.POST;
export const PATCH = handlers.PATCH;
export const DELETE = handlers.DELETE;
