# Event Viewer

基于 React + Vite 的事件流程图浏览页面。

## 开发

```bash
npm install
npm run dev
```

开发和构建前会自动执行一次数据同步脚本，把 `src/data` 下的 JSON 复制到 `public/data`，供前端运行时 `fetch`。

## 数据结构

- 事件列表源码：`src/data/occurrenceList.json`
- 事件详情源码：`src/data/occurrences/*.json`
- 构建时同步后的静态数据：`public/data/**`
- 事件图片：`public/picture/**`

前端运行时请求：

- `GET {BASE_URL}/data/occurrenceList.json`
- `GET {BASE_URL}/data/occurrences/*.json`

如果设置了 `VITE_DATA_BASE_URL`，则会优先从该地址读取数据。

## 环境变量

复制 `.env.example` 为 `.env` 后可按需修改：

- `VITE_APP_BASE`
  - 控制前端部署子路径
  - 例如部署到 `https://example.com/event-viewer/` 时可设为 `/event-viewer/`
- `VITE_DATA_BASE_URL`
  - 可选
  - 留空时读取站点自身的静态 JSON
  - 填写后可切换为独立数据服务或未来后端接口

## 构建

```bash
npm run build
```

构建产物在 `dist/`。

## 部署

### 1. 静态部署

适合当前项目。

流程：

1. 在本地或服务器运行 `npm install`
2. 运行 `npm run build`
3. 将 `dist/` 下所有文件上传到服务器站点目录
4. 确保以下路径可直接访问：
   - `/index.html`
   - `/assets/*`
   - `/data/occurrenceList.json`
   - `/data/occurrences/*.json`
   - `/picture/*.PNG`

### 2. 子路径部署

例如部署到 `https://example.com/event-viewer/`：

```bash
VITE_APP_BASE=/event-viewer/ npm run build
```

然后将 `dist/` 部署到对应子目录。

### 3. 切换到后端接口

当后续需要在线更新、后台管理、数据库或权限控制时，可以保留当前前端结构，只调整数据地址。

建议后端至少提供：

- `GET /occurrenceList.json` 或 `GET /api/occurrences`
- `GET /occurrences/:fileName.json` 或 `GET /api/occurrences/:id`

前端只需修改 `.env` 中的 `VITE_DATA_BASE_URL`，或者进一步在 `src/data/occurrences.js` 中收口接口格式。
