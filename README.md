# Event Viewer

一个基于 React + Vite 的事件流程图浏览页。

## 项目结构

- `src/`
  - 页面与组件代码
- `src/data/occurrences.js`
  - 前端读取事件列表与详情的逻辑
- `public/data/occurrenceList.json`
  - 事件列表数据
- `public/data/occurrences/*.json`
  - 每个事件的流程图详情数据
- `public/picture/*`
  - 事件图片
- `public/arrow.svg`
  - 侧边栏选中箭头
- `public/occ_moduls.svg`
  - 顶栏模块图标
- `public/TitlePic.png`
  - 事件标题装饰图案

## 开发与构建

```bash
npm install
npm run dev
```

```bash
npm run build
```

构建产物输出到 `dist/`。

## 数据维护位置

如果需要新增或修改事件，请改以下位置：

1. 修改 `public/data/occurrenceList.json`
   - 控制侧边栏列表顺序、名称、图片路径、详情文件路径
2. 修改 `public/data/occurrences/*.json`
   - 控制单个事件的节点、对话内容、连线关系
3. 如需更换图片，修改 `public/picture/*`
   - 并同步更新 `public/data/occurrenceList.json` 里的 `image`

## 当前数据加载方式

- 事件列表通过 `fetch` 读取 `public/data/occurrenceList.json`
- 事件详情通过 `fetch` 读取 `public/data/occurrences/*.json`
- 图片与其他静态资源直接来自 `public/`

列表中的 `path` 会按文件名映射到 `public/data/occurrences/` 下对应的 JSON；
`image` 会按 `public/` 静态资源路径解析。

这意味着：

- 网页上线后，可以直接修改服务器上的 `data/*.json` 和 `picture/*`
- 不需要重新构建前端，就能更新事件内容
- `src` 目录里不再保留事件 JSON 源文件副本

## 部署说明

默认构建结果可直接作为静态站点部署。

常见流程：

1. 在本地或服务器执行 `npm install`
2. 执行 `npm run build`
3. 上传 `dist/` 目录到静态服务器

如果部署在子路径下，可以在构建前设置：

```bash
VITE_APP_BASE=/your-sub-path/ npm run build
```

## 备注

- 项目中部分历史数据文件可能仍包含旧编码内容，如需统一展示效果，建议后续将 JSON 文本统一整理为 UTF-8。
