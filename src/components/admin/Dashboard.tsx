import type { AdminViewServerProps } from "payload";
import Link from "next/link";
import { Gutter, SetStepNav } from "@payloadcms/ui";
import { CollectionCards } from "@payloadcms/ui/rsc";

const shortcuts = [
  { href: "/admin/collections/product-series", label: "产品分类", detail: "维护产品中心的分类结构", mark: "01" },
  { href: "/admin/collections/products/create", label: "新增产品", detail: "录入产品资料、规格与图片", mark: "02" },
  { href: "/admin/globals/factory-page", label: "工厂资料", detail: "更新工厂介绍、设备与产能", mark: "03" },
  { href: "/admin/globals/quality-page", label: "质量管理", detail: "维护质量流程、检验项目与实验室资料", mark: "04" },
  { href: "/admin/globals/compliance", label: "认证与检测资料", detail: "统一维护证书、检测报告与验厂文件", mark: "05" },
  { href: "/admin/collections/inquiries", label: "客户询盘", detail: "查看需求并更新跟进状态", mark: "06" },
];

export async function AdminDashboard({ initPageResult }: AdminViewServerProps) {
  const { cookies, locale, permissions, req } = initPageResult;

  return (
    <Gutter className="dashboard">
      <SetStepNav nav={[{ label: "工作台" }]} />
      <section className="admin-workbench">
        <div className="admin-workbench__intro">
          <div>
            <p className="admin-workbench__eyebrow">XINYIYUAN GLASS · CONTENT WORKSPACE</p>
            <h1>内容管理工作台</h1>
            <p className="admin-workbench__description">
              在这里维护产品目录、工厂资料、质量文件与客户询盘。请以企业已确认的信息为准，未确认的数据不要自行填写。
            </p>
          </div>
          <div className="admin-workbench__note">
            <span className="admin-workbench__note-dot" />
            <span>资料更新后，请检查对应的中英文页面</span>
          </div>
        </div>

        <div className="admin-workbench__section-head">
          <div>
            <h2>常用操作</h2>
            <p>从常用工作开始，减少菜单层级查找</p>
          </div>
        </div>
        <nav className="admin-workbench__shortcuts" aria-label="常用操作">
          {shortcuts.map((item) => (
            <Link className="admin-workbench__shortcut" href={item.href} key={item.href}>
              <span className="admin-workbench__shortcut-mark">{item.mark}</span>
              <span className="admin-workbench__shortcut-copy">
                <strong>{item.label}</strong>
                <small>{item.detail}</small>
              </span>
              <span className="admin-workbench__shortcut-arrow" aria-hidden="true">↗</span>
            </Link>
          ))}
        </nav>

        <div className="admin-workbench__section-head admin-workbench__section-head--collections">
          <div>
            <h2>全部管理模块</h2>
            <p>按业务模块进入，管理网站内容与客户资料</p>
          </div>
        </div>
      </section>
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
