# 电商后台管理项目（Shop Admin）

企业级电商 B 端商家管理后台，纯前端 Mock 版，覆盖商品、订单、数据、权限全业务流程。所有数据本地模拟 + localStorage 持久化，无需后端即可运行演示。

## 技术栈

| 类别 | 技术 | 说明 |
|------|------|------|
| 框架 | Vue 3.x + Vite | `<script setup>` 组合式 API |
| UI 库 | Element Plus | 全量引入 + 中文本地化 + 深色模式 |
| 状态管理 | Pinia | 用户/商品/订单/日志 四大 store |
| 路由 | Vue Router 4.x | 懒加载 + 全局守卫 + 权限拦截 |
| 图表 | ECharts 5.x | 封装通用图表组件，自适应容器 |
| 3D 引擎 | Three.js | 封装通用 3D 预览组件，glTF 模型加载 |
| Excel 导出 | SheetJS (xlsx) | 纯前端生成 .xlsx 文件 |
| HTTP | Axios | 统一封装请求/响应拦截器 |
| 样式 | SCSS | 全局主题变量 + 企业级配色规范 |
| 代码规范 | ESLint + Prettier + Stylelint | 提交前自动校验（husky + lint-staged） |
| 提交规范 | commitlint | Conventional Commits 规范 |

## 快速开始

```bash
# 1. 安装依赖
npm install

# 2. 启动开发服务器（默认 http://localhost:5173）
npm run dev

# 3. 生产环境打包
npm run build          # 生产环境
npm run build:test     # 测试环境
npm run build:dev      # 开发环境

# 4. 本地预览打包结果
npm run preview

# 5. 代码规范检查与修复
npm run lint           # ESLint 检查并修复
npm run lint:style     # Stylelint 检查并修复
npm run format         # Prettier 格式化
```

## 功能模块

### 登录与权限体系
- **登录页**：账号/密码/角色下拉选择，实时表单校验，任意非空账号密码即可登录
- **双角色**：管理员（全权限）/ 普通操作员（仅查看）
- **权限控制**：路由级守卫拦截 + 按钮级 `v-permission` 指令 + `hasPermission()` 方法
- **权限码表**：12 个权限码（product:add / order:export / log:view 等），登录后按角色分配

### 工作台（Dashboard）
- 4 个统计卡片：总订单数、总销售额、商品总数、待处理订单数（实时计算）
- 月度订单量柱状图（ECharts）
- 月度销售额趋势折线图（ECharts）
- 商品分类销量占比饼图（ECharts）
- 图表支持 hover 详情、图例切换、自适应宽度、入场动画

### 商品管理（ProductList）
- 表格字段：商品ID、图片、名称、分类、单价、库存、上下架状态、创建时间、操作
- 搜索筛选：名称模糊搜索、分类下拉、状态筛选
- 操作：新增/编辑/删除（二次确认）、上下架切换、3D 预览
- 批量操作：批量上架/下架/删除（仅管理员可见，二次确认）
- 前端分页：默认 8 条/页，支持 8/16/24 切换
- 30 条商品数据，每个商品配专属图片和专属 3D 模型（8 种模型循环）

### 订单管理（OrderList）
- 表格字段：订单号、用户昵称、联系电话、商品明细、金额、下单时间、状态、操作
- 4 种状态：待付款（橙）/ 已发货（蓝）/ 已完成（绿）/ 已取消（灰）
- 搜索筛选：订单号模糊、状态筛选、下单时间范围
- 行操作：查看详情（右侧抽屉）、修改状态、删除（二次确认）
- 批量操作：批量发货、批量取消（仅管理员）
- Excel 导出：选中导出或全部导出，8 个字段，纯前端生成 .xlsx
- 订单打印：浏览器原生打印 API，小票格式优化

### 操作日志（OperationLog）
- 自动记录：新增/编辑/删除商品、修改订单状态、批量操作、导出 Excel、用户登录/退出
- 字段：操作人、操作类型、操作详情、操作时间
- 筛选：操作人搜索、时间范围筛选
- 前端分页：20 条/页
- 仅管理员可见

### 通用页面
- **403 无权限页**：访问无权限路由时展示
- **404 页面不存在**：访问无效路由时展示，支持返回首页/上一页
- **深色模式**：顶部太阳/月亮图标一键切换，跟随系统偏好，localStorage 持久化

## 目录结构

```
shop-admin/
├── public/                      # 静态资源（不经过构建）
├── src/
│   ├── api/                     ## API 层：统一接口封装，对接后端时只需改 baseURL
│   │   ├── product.js               # 商品接口：列表/新增/编辑/删除/批量操作
│   │   ├── order.js                 # 订单接口：列表/详情/状态/删除/批量/导出
│   │   ├── user.js                  # 用户接口：登录/登出/获取用户信息
│   │   └── log.js                   # 日志接口：列表查询
│   ├── assets/                  ## 静态资源（图片/字体等，经过构建处理）
│   ├── components/              ## 公共可复用组件
│   │   ├── BaseChart.vue            # ECharts 通用封装：自适应/resize/销毁
│   │   ├── StatCard.vue             # 统计卡片：图标+数值+环比
│   │   ├── SearchBar.vue            # 通用搜索栏：筛选区+操作区插槽
│   │   ├── EmptyState.vue           # 通用空状态：图标+描述+操作插槽
│   │   ├── ProductFormDialog.vue    # 商品新增/编辑弹窗：表单校验
│   │   ├── Product3DPreview.vue     # 商品 3D 预览：Three.js + 轨道控制器
│   │   └── OrderDetailDrawer.vue    # 订单详情抽屉：收货/商品/金额/物流
│   ├── directives/              ## 自定义指令
│   │   └── permission.js            # v-permission 权限指令：无权限自动移除 DOM
│   ├── router/                  ## 路由配置
│   │   └── index.js                 # 路由表 + 全局前置守卫（登录校验+权限拦截）
│   ├── store/                   ## Pinia 状态管理
│   │   ├── user.js                  # 用户信息/角色/权限码/登录登出
│   │   ├── product.js               # 商品列表/CRUD/批量操作/3D模型映射
│   │   ├── order.js                 # 订单列表/状态流转/导出
│   │   └── log.js                   # 操作日志记录/查询
│   ├── styles/                  ## 全局样式
│   │   ├── variables.scss           # SCSS 主题变量：主色/状态色/间距/圆角
│   │   └── global.scss              # 全局样式：重置/布局/滚动条/动画
│   ├── utils/                   ## 工具函数
│   │   ├── storage.js               # localStorage 封装：统一读写/JSON 序列化
│   │   ├── request.js               # Axios 封装：拦截器/Token注入/统一错误处理
│   │   ├── mockData.js              # Mock 数据生成：30商品+50订单+专属图片
│   │   ├── permissionCodes.js       # 权限码表：12个权限码+角色权限映射
│   │   ├── theme.js                 # 主题管理：深色/浅色切换/持久化/跟随系统
│   │   └── exportExcel.js           # Excel 导出：SheetJS 封装
│   ├── views/                   ## 页面视图
│   │   ├── Login.vue                # 登录页：账号/密码/角色选择+表单校验
│   │   ├── Layout.vue               # 整体布局：侧边栏+顶栏(面包屑/主题/用户)+内容区
│   │   ├── Dashboard.vue            # 工作台：统计卡片+三类图表
│   │   ├── ProductList.vue          # 商品管理：列表+筛选+CRUD+批量+3D预览
│   │   ├── OrderList.vue            # 订单管理：列表+筛选+详情+状态+导出+打印
│   │   ├── OperationLog.vue         # 操作日志：列表+筛选+分页
│   │   ├── Forbidden.vue            # 403 无权限提示页
│   │   └── NotFound.vue             # 404 页面不存在提示页
│   ├── App.vue                  # 根组件
│   └── main.js                  # 入口文件：插件注册/全局错误处理/主题初始化
├── .env.development             ## 开发环境变量
├── .env.production              ## 生产环境变量
├── .env.test                    ## 测试环境变量
├── .eslintrc.cjs                ## ESLint 配置
├── .prettierrc.json             ## Prettier 配置
├── .stylelintrc.cjs             ## Stylelint 配置
├── commitlint.config.cjs        ## Commit 提交规范配置
├── .lintstagedrc.json           ## lint-staged 配置（提交前校验）
├── .husky/                      ## Git 钩子（pre-commit / commit-msg）
├── index.html
├── vite.config.js               ## Vite 配置：代理/构建优化/gzip/打包分析
├── package.json
└── README.md
```

## 权限体系

### 权限码说明

| 权限码 | 说明 | 管理员 | 操作员 |
|--------|------|--------|--------|
| product:view | 查看商品列表 | ✅ | ✅ |
| product:add | 新增商品 | ✅ | ❌ |
| product:edit | 编辑商品 | ✅ | ❌ |
| product:delete | 删除商品 | ✅ | ❌ |
| product:batch | 批量操作商品 | ✅ | ❌ |
| order:view | 查看订单列表 | ✅ | ✅ |
| order:edit | 修改订单状态 | ✅ | ❌ |
| order:delete | 删除订单 | ✅ | ❌ |
| order:batch | 批量操作订单 | ✅ | ❌ |
| order:export | 导出 Excel | ✅ | ❌ |
| log:view | 查看操作日志 | ✅ | ❌ |

### 使用方式

```vue
<!-- 模板中：指令方式（无权限自动移除元素） -->
<el-button v-permission="'product:add'">新增商品</el-button>
<el-button v-permission="['product:edit', 'product:delete']">编辑并删除</el-button>

<!-- JS 中：方法方式 -->
<script setup>
import { useUserStore } from '@/store/user'
const userStore = useUserStore()
if (userStore.hasPermission('order:export')) {
  // 执行导出
}
</script>
```

## 工程化规范

- **代码提交**：`git commit` 时自动触发 pre-commit 钩子，对暂存文件执行 ESLint/Prettier/Stylelint 修复
- **提交信息**：必须符合 Conventional Commits 规范（feat/fix/docs/style/refactor/perf/test/chore）
- **多环境**：通过 `--mode` 指定环境，读取对应 `.env.*` 配置
- **构建优化**：代码分割（vue/element/echarts/three/xlsx 独立 chunk）+ gzip 压缩 + 打包分析报告（stats.html）

## 部署说明

打包后 `dist/` 为纯静态文件，可部署到任意静态托管平台：

- **Nginx**：复制 `dist/` 到 html 目录，本项目使用 hash 路由模式，无需额外配置
- **Vercel / Netlify**：连接 Git 仓库自动部署，或直接上传 `dist/`
- **对象存储**：阿里云 OSS / 腾讯云 COS 开启静态网站托管
- **gzip 优化**：Nginx 开启 `gzip_static on;` 直接使用构建生成的 `.gz` 文件

## 演示账号

任意非空账号密码即可登录，登录页选择角色体验权限差异：

- 管理员：账号 `admin` / 任意密码 → 选择「管理员」
- 操作员：账号 `operator` / 任意密码 → 选择「普通操作员」
