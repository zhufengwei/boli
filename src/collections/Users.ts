import type { CollectionAfterLoginHook, CollectionConfig } from "payload";

const ensureDefaultMediaFolderView: CollectionAfterLoginHook = async ({ req, user }) => {
  try {
    const existing = await req.payload.find({
      collection: "payload-preferences",
      where: {
        and: [
          { key: { equals: "collection-media" } },
          { "user.value": { equals: user.id } },
          { "user.relationTo": { equals: user.collection } },
        ],
      },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    });
    const preference = existing.docs[0];
    if (!preference) {
      await req.payload.create({
        collection: "payload-preferences",
        data: {
          user: { relationTo: user.collection, value: user.id },
          key: "collection-media",
          value: { listViewType: "folders" },
        },
        req,
        overrideAccess: true,
      });
      return;
    }
    const value = (preference.value ?? {}) as Record<string, unknown>;
    if (value.listViewType) return;
    await req.payload.update({
      collection: "payload-preferences",
      id: preference.id,
      data: {
        user: { relationTo: user.collection, value: user.id },
        value: { ...value, listViewType: "folders" },
      },
      req,
      overrideAccess: true,
    });
  } catch (error) {
    req.payload.logger.warn({ err: error, msg: "Unable to set default media folder view preference." });
  }
};

export const Users: CollectionConfig = {
  slug: "users",
  auth: true,
  labels: { singular: "管理员", plural: "管理员" },
  admin: { useAsTitle: "email", group: "系统设置" },
  access: {
    // This is a single-admin CMS until a deliberate role/invitation system is
    // implemented. Authenticated users must not be able to mint more admin
    // accounts or manage other users through the auth collection API.
    create: () => false,
    read: ({ req }) =>
      req.user ? { id: { equals: req.user.id } } : false,
    update: ({ req }) =>
      req.user ? { id: { equals: req.user.id } } : false,
    delete: () => false,
  },
  hooks: { afterLogin: [ensureDefaultMediaFolderView] },
  fields: [{ name: "name", type: "text", label: "姓名" }],
};
