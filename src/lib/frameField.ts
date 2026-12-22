import type { SelectField } from 'payload'
import { defaultFrame, frameLabel, frameStyles, type FrameKind } from './frames'

/**
 * 「展厅边框」字段：用可视化的边框色卡选择（见 components/admin/FramePicker）。
 * imageField：用哪张图做预览（作品图 / 封面）
 */
export function frameField(kind: FrameKind, imageField: string): SelectField {
  return {
    name: 'frame',
    type: 'select',
    label: '展厅边框',
    defaultValue: 'auto',
    options: [
      { value: 'auto', label: `跟随类型（${frameLabel(defaultFrame[kind])}）` },
      ...frameStyles.map((f) => ({ value: f.value, label: f.label })),
    ],
    admin: {
      description: '挂在首页展厅时用哪种边框，点一下即可。小样用的是这件内容的封面图。',
      components: {
        Field: {
          path: '/components/admin/FramePicker#FramePicker',
          clientProps: { imageField, kind },
        },
      },
    },
  }
}

/**
 * 「展厅展品」每一行的边框：只影响首页展厅里这一处的挂法。
 * 默认「跟随内容设置」，即使用这件内容自己在「展厅边框」里选的样式。
 */
export function galleryFrameField(): SelectField {
  return {
    name: 'frame',
    type: 'select',
    label: '在展厅里用的边框',
    defaultValue: 'auto',
    enumName: 'enum_gallery_item_frame',
    options: [{ value: 'auto', label: '跟随内容设置' }, ...frameStyles.map((f) => ({ value: f.value, label: f.label }))],
    admin: {
      description: '只改这里的挂法，不影响内容本身的设置。不确定就保持「跟随内容设置」。',
      components: {
        Field: {
          path: '/components/admin/FramePicker#FramePicker',
          clientProps: { relationField: 'item' },
        },
      },
    },
  }
}
