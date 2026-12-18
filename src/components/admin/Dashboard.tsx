import type { AdminViewServerProps } from "payload";
import { Gutter, SetStepNav } from "@payloadcms/ui";
import { CollectionCards } from "@payloadcms/ui/rsc";

export async function AdminDashboard({ initPageResult }: AdminViewServerProps) {
  const { cookies, locale, permissions, req } = initPageResult;

  return (
    <Gutter className="dashboard">
      <SetStepNav nav={[{ label: "仪表板" }]} />
      <CollectionCards
        cookies={cookies}
        locale={locale}
        permissions={permissions}
        req={req}
        widgetSlug="collections"
      />
    </Gutter>
  );
}
