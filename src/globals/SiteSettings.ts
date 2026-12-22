import type { GlobalConfig } from 'payload'
import { anyone, authenticated } from '../lib/access'
import { revalidateGlobal } from '../hooks/revalidate'
import { galleryFrameField } from '../lib/frameField'
import { extractLink, validateLink } from '../lib/link'

/**
 * 站点设置：按“在网站哪里看到”分成四页——首页展厅 / 品牌与关于 / 联系与微店 / 搜索与分享
 * （选项卡不改变数据结构，字段名保持不变）
 */
export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: '站点设置',
  admin: { group: '设置', hideAPIURL: true },
  access: { read: anyone, update: authenticated },
  hooks: { afterChange: [revalidateGlobal] },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: '首页展厅',
          description: '首页 3D 展厅里的文字，以及走廊上挂哪些展品。',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'galleryTitle',
                  type: 'text',
                  label: '大标题',
                  defaultValue: '让产品成为故事的载体',
                  admin: { width: '40%', description: '首页左下角的一行字，12 字以内为宜。' },
                },
                {
                  name: 'galleryKicker',
                  type: 'text',
                  label: '小标题',
                  defaultValue: '以文造物 · 为域赋新',
                  admin: { width: '35%', description: '写在展厅墙上的标语。' },
                },
                {
                  name: 'galleryTitleEn',
                  type: 'text',
                  label: '英文小字',
                  defaultValue: 'The Gallery',
                  admin: { hidden: true } /* 首页已不显示，保留数据 */,
                },
              ],
            },
            {
              name: 'galleryIntro',
              type: 'textarea',
              label: '介绍',
              admin: { rows: 2, description: '大标题下方的一段小字，60 字以内为宜。' },
            },
            {
              name: 'galleryItems',
              type: 'array',
              label: '展厅展品',
              labels: { singular: '展品', plural: '展品' },
              admin: {
                initCollapsed: true,
                description:
                  '点「添加展品」从案例、案例集、商品、定制素材里挑选，拖动左侧把手调整顺序；展开一行可以单独换边框。8–20 件为宜；不填就自动挂最新的 12 个案例。隐藏或删除了的内容会自动跳过。',
                components: { RowLabel: '/components/admin/GalleryRowLabel#GalleryRowLabel' },
              },
              hooks: {
                // 展品本身被删除后，这一行会只剩空壳，导致整个站点设置存不了：读取时直接去掉
                afterRead: [({ value }) => (Array.isArray(value) ? value.filter((row) => row?.item) : value)],
              },
              fields: [
                {
                  name: 'item',
                  type: 'relationship',
                  relationTo: ['works', 'case-sets', 'products', 'materials'],
                  required: true,
                  label: '展品',
                  admin: { description: '下拉框里按类型分组，可以直接输入名称搜索。' },
                },
                galleryFrameField(),
              ],
            },
          ],
        },
        {
          label: '品牌与关于',
          description: '网站左上角的品牌，以及「关于」页的内容。',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'brandName',
                  type: 'text',
                  label: '品牌名',
                  required: true,
                  defaultValue: '飞然',
                  admin: { width: '50%' },
                },
                {
                  name: 'brandNameEn',
                  type: 'text',
                  label: '英文名',
                  defaultValue: 'FEIRAN',
                  admin: { width: '50%', description: '选填。' },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'logo',
                  type: 'upload',
                  relationTo: 'media',
                  label: '品牌标志',
                  admin: { width: '50%', description: '显示在品牌名前面，也用在后台登录页。正方形、背景干净的 PNG 为宜。' },
                },
                {
                  name: 'heroImage',
                  type: 'upload',
                  relationTo: 'media',
                  label: '品牌主图',
                  admin: { width: '50%', description: '「关于」页顶部的大图，也是默认分享图。' },
                },
              ],
            },
            {
              name: 'tagline',
              type: 'textarea',
              label: '一句话定位',
              defaultValue: '以文造物，\n为域赋新。',
              admin: { rows: 2, description: '「关于」页顶部与页脚。按回车可以决定在哪里断行。' },
            },
            {
              name: 'storyTitle',
              type: 'text',
              label: '品牌故事标题',
              defaultValue: '不止于定制产品，更是把文化内容做成可交付的品牌资产。',
            },
            {
              name: 'storyBody',
              type: 'textarea',
              label: '品牌故事',
              admin: { rows: 6, description: '空一行即分段。' },
            },
            { name: 'storyImage', type: 'upload', relationTo: 'media', label: '品牌故事配图', admin: { description: '选填。' } },
          ],
        },
        {
          label: '联系与微店',
          description: '「联系」页、页脚和商品页上的联系方式与微店入口。',
          fields: [
            {
              name: 'weidianQrCode',
              type: 'upload',
              relationTo: 'media',
              label: '微店二维码',
              admin: { description: '上传新图片即可替换，保存后网站同步更新。' },
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'weidianUrl',
                  type: 'text',
                  label: '微店链接',
                  validate: validateLink,
                  hooks: { beforeChange: [extractLink] },
                  admin: {
                    width: '60%',
                    placeholder: 'https://weidian.com/?userid=…',
                    description: '访客扫不了码时，可以一键复制这个链接。',
                  },
                },
                {
                  name: 'weidianHint',
                  type: 'text',
                  label: '二维码下方的提示',
                  defaultValue: '微信扫码，进入微店选购',
                  admin: { width: '40%' },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                { name: 'wechat', type: 'text', label: '微信号', admin: { width: '33.33%' } },
                { name: 'phone', type: 'text', label: '电话', admin: { width: '33.33%' } },
                { name: 'email', type: 'email', label: '邮箱', admin: { width: '33.33%' } },
              ],
            },
            { name: 'location', type: 'text', label: '地址', admin: { description: '选填。' } },
            {
              name: 'contactNote',
              type: 'textarea',
              label: '联系页说明',
              defaultValue: '从初步需求到正式方案，飞然可以先协助梳理预算、场景、人群和交付周期。',
              admin: { rows: 2 },
            },
            {
              name: 'socialLinks',
              type: 'array',
              label: '其他平台',
              labels: { singular: '平台', plural: '平台' },
              admin: { description: '选填，如小红书、公众号、微博。' },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'platform', type: 'text', label: '平台', required: true, admin: { width: '30%' } },
                    { name: 'handle', type: 'text', label: '账号名', admin: { width: '30%' } },
                    { name: 'url', type: 'text', label: '链接', admin: { width: '40%' } },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: '搜索与分享',
          description: '搜索引擎和微信分享卡片上显示的内容。',
          fields: [
            {
              name: 'seoDescription',
              type: 'textarea',
              label: '网站简介',
              admin: { rows: 3, description: '80 字以内为宜。' },
            },
            {
              name: 'ogImage',
              type: 'upload',
              relationTo: 'media',
              label: '分享图',
              admin: { description: '1200×630 为宜。留空就用「品牌主图」。' },
            },
          ],
        },
      ],
    },
  ],
}
