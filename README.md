# 🎓 校园搭子 (Campus Social)

校园社交应用，基于 Vue 3 + Vite 构建。

## 技术栈

- **Vue 3** — 前端框架（Composition API）
- **Vite** — 构建工具
- **Vue Router** — 路由管理
- **Pinia** — 状态管理
- **Axios** — HTTP 请求

## 环境要求

- [Node.js](https://nodejs.org/) >= 18
- npm（随 Node.js 自带）

## 启动项目

### 1. 安装依赖

```bash
npm install
```

> 如果已安装过（存在 `node_modules` 文件夹），可跳过此步。

### 2. 启动开发服务器

```bash
npm run dev
```

启动后终端会显示访问地址，例如：

```
➜  Local:   http://localhost:5173/
➜  Network: http://192.168.x.x:5173/
```

浏览器打开 `http://localhost:5173/` 即可看到应用。

### 3. 构建生产版本

```bash
npm run build
```

构建产物输出到 `dist/` 文件夹，可直接部署到服务器。

### 4. 预览生产构建

```bash
npm run preview
```

在本地预览构建后的效果。

## 项目结构

```
camm/
├── index.html            # HTML 入口
├── package.json           # 项目配置与依赖
├── vite.config.js         # Vite 配置
├── src/
│   ├── main.js            # 应用入口
│   ├── App.vue            # 根组件
│   ├── style.css          # 全局样式
│   ├── api/               # API 请求封装
│   ├── components/        # 公共组件
│   ├── composables/       # 组合式函数
│   ├── layouts/           # 布局组件
│   ├── mock/              # Mock 模拟数据
│   ├── router/            # 路由配置
│   ├── stores/            # Pinia 状态管理
│   ├── utils/             # 工具函数
│   └── views/             # 页面视图
└── dist/                  # 构建产物（build 后生成）
```

## 常见问题

**Q: 启动报错 `vite: command not found`？**

先运行 `npm install` 安装依赖。

**Q: 端口 5173 被占用？**

修改 `vite.config.js` 中的 `server.port` 为其他端口，或运行时指定：

```bash
npm run dev -- --port 3000
```

**Q: 想在其他设备上访问？**

启动后终端会显示 Network 地址，确保设备在同一局域网即可访问。
"# -" 
