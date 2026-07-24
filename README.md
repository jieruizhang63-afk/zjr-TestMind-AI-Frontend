## 📋 一、项目概述

**TestMind AI** 是一个 AI 驱动的智能接口测试平台。用户可以通过自然语言或上传接口文档，自动生成测试用例并执行测试。

### 技术栈

| 层级 | 技术 | 版本 |
|------|------|------|
| 前端框架 | Vue 3 (Composition API) | ^3.4.0 |
| 构建工具 | Vite | ^5.0.0 |
| 语言 | TypeScript | ^5.0.0 |
| UI 组件库 | Element Plus | ^2.5.0 |
| HTTP 客户端 | Axios | ^1.6.0 |
| 状态管理 | Pinia | ^2.1.0 |
| 路由 | Vue Router | ^4.2.0 |

### 环境变量

```env
# .env.development
VITE_API_BASE_URL=http://localhost:8080/api/v1

# .env.production
VITE_API_BASE_URL=/api/v1
```



## 🏗️ 二、后端架构概览（前端视角）

### 目录结构

```
app/
├── api/v1/endpoints/     # API 路由层（前端主要对接层）
│   ├── auth.py           # 用户认证
│   ├── interfaces.py     # 接口管理
│   ├── test_execution.py # 测试执行
│   ├── reports.py        # 测试报告
│   ├── ai_test.py        # AI 功能
│   └── environments.py   # 环境管理
├── schemas/              # Pydantic 数据模型
│   ├── auth.py
│   ├── interface.py      # 接口 Schema（含断言配置）
│   ├── test.py
│   ├── test_report.py
│   └── environment.py
├── services/             # 业务逻辑层
├── crud/                 # 数据库操作层
├── models/               # SQLAlchemy ORM 模型
└── core/                 # 核心配置（认证、数据库等）
```

### 调用关系

```
前端 → API 路由层 (endpoints) → Services → CRUD → 数据库
         ↓
       Schemas（请求/响应数据校验）
```

## 📡 三、API 接口完整文档

### 基础信息

| 配置项 | 值 |
|--------|-----|
| Base URL | `http://localhost:8080/api/v1` |
| 认证方式 | JWT Bearer Token |
| 请求头 | `Authorization: Bearer <token>` |
| 响应格式 | JSON |

### TypeScript 类型定义（完整）

```typescript
// ============ types/common.ts ============
export interface ApiResponse<T = any> {
  success?: boolean;
  code?: number;
  message?: string;
  data?: T;
  errors?: Array<{ field: string; message: string; type: string }>;
}

// ============ types/auth.ts ============
export interface RegisterReq {
  email: string;
  username: string;
  password: string;
  confirm_password: string;
}

export interface LoginReq {
  email: string;
  password: string;
}

export interface TokenResp {
  access_token: string;
  token_type: string;
  expires_in: number;
}

export interface UserInfoResp {
  id: number;
  email: string;
  username: string;
  is_active: boolean;
  has_api_key: boolean;
}

export interface ApiKeyBindReq {
  api_key: string;
}

// ============ types/interface.ts ============
export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH' | 'HEAD' | 'OPTIONS';

export interface RequestParamItem {
  name: string;
  in: string;  // path | query | header
  required: boolean;
  param_type?: string;
  description?: string;
}

export type FieldAssertionMode = 'eq' | 'contains' | 'in' | 'regex' | 'exists';

export interface FieldAssertion {
  path: string;
  mode: FieldAssertionMode;
  /** mode 为 eq/contains/regex 时必填 */
  expected?: any;
  /** mode 为 in 时必填 */
  expected_list?: any[];
}

export interface AssertionConfig {
  /** 期望的业务状态码 */
  expected_body_status?: number | null;
  /** 业务状态码的字段路径，默认 "status" */
  expected_body_status_path?: string;
  /** 兼容旧版：精确匹配 */
  expected_fields?: Record<string, any>;
  /** 新版：支持 eq/contains/in/regex/exists */
  field_assertions?: FieldAssertion[];
  /** JSONPath 断言 */
  expected_json_paths?: Record<string, any>;
}

export interface InterfaceCreateReq {
  name: string;
  path: string;
  method: HttpMethod;
  description?: string;
  request_headers?: Record<string, any>;
  request_params?: Record<string, any> | RequestParamItem[];
  request_body?: Record<string, any>;
  response_schema?: Record<string, any>;
  expected_status_code?: number;
  assertion_config?: AssertionConfig;
  base_url?: string;
  extract_variables?: Record<string, string>;
}

export type InterfaceUpdateReq = Partial<InterfaceCreateReq>;

export interface InterfaceResp {
  id: number;
  user_id: number;
  name: string;
  path: string;
  method: string;
  description: string | null;
  request_headers: Record<string, any> | null;
  request_params: Record<string, any> | null;
  request_body: Record<string, any> | null;
  response_schema: Record<string, any> | null;
  expected_status_code: number | null;
  /** 实际是 AssertionConfig 结构，但后端返回 Dict */
  assertion_config: Record<string, any> | null;
  extract_variables: Record<string, string> | null;
  base_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface InterfaceListResp {
  total: number;
  items: InterfaceResp[];
}

export interface ParseSwaggerReq {
  content: string;
  base_url?: string;
}

export interface ParseSwaggerResp {
  total: number;
  created: number;
  updated: number;
  skipped: number;
  interfaces: InterfaceResp[];
  errors?: Array<{ path: string; method: string; error: string }> | null;
}

export interface TestStatsResp {
  total_tests: number;
  passed: number;
  failed: number;
  pass_rate: number;
  avg_response_time: number;
  last_test_time: string | null;
}

// ============ types/test.ts ============
export interface TestRunReq {
  interface_id: number;
  /** 环境标识：dev | staging | prod，默认 dev */
  environment?: 'dev' | 'staging' | 'prod';
}

export interface TestRunResp {
  report_id: number;
  success: boolean;
  interface_id: number;
  interface_name: string;
  status_code: number;
  expected_status_code: number;
  request_headers: Record<string, any>;
  request_body: Record<string, any> | null;
  request_params: Record<string, any> | null;
  response_body: Record<string, any> | string | null;
  execution_time: number;
  environment: string;
  error_message: string | null;
}

export interface ChainRunReq {
  interface_ids: number[];
  environment?: 'dev' | 'staging' | 'prod';
}

export interface BatchRunReq {
  interface_ids: number[];
  environment?: 'dev' | 'staging' | 'prod';
}

export interface ChainReportItem {
  report_id: number;
  interface_id: number;
  interface_name: string;
  success: boolean;
  status_code: number;
  response_body: any;
  extracted_variables: Record<string, any>;
}

export interface BatchReportItem {
  report_id: number;
  interface_id: number;
  interface_name: string;
  success: boolean;
  status_code: number;
  response_body: any;
  error_message: string | null;
}

// ============ types/report.ts ============
export interface TestReportResp {
  id: number;
  interface_id: number;
  user_id: number;
  success: boolean;
  status_code: number | null;
  expected_status_code: number | null;
  request_headers: Record<string, any> | null;
  request_body: Record<string, any> | null;
  request_params: Record<string, any> | null;
  response_body: string | null;
  response_headers: Record<string, any> | null;
  execution_time: number | null;
  error_message: string | null;
  environment: string;
  created_at: string;
}

// ============ types/ai.ts ============
export interface GenerateTestReq {
  description: string;
  base_url?: string;
}

export interface GenerateTestResp {
  success: boolean;
  interface_id: number;
  interface_name: string;
  message: string;
  generated_from: string;
}

export interface ParseDocumentResp {
  success: boolean;
  total: number;
  created: number;
  failed: number;
  interfaces: InterfaceResp[];
  failed_details: Array<{ index: number; name: string; error: string }> | null;
}

export interface AnalyzeFailureReq {
  report_id: number;
}

export interface AnalyzeFailureResp {
  report_id: number;
  analysis: string;
}

// ============ types/environment.ts ============
export interface EnvironmentCreateReq {
  name: string;
  display_name?: string;
  base_url: string;
  description?: string;
  variables?: Record<string, string>;
  is_default?: number;  // 1=默认，0=否
}

export type EnvironmentUpdateReq = Partial<EnvironmentCreateReq>;

export interface EnvironmentResp {
  id: number;
  user_id: number;
  name: string;
  display_name: string | null;
  base_url: string;
  description: string | null;
  variables: Record<string, string> | null;
  is_default: number;
  created_at: string;
  updated_at: string;
}
```


## 3.1 用户认证模块 (`/auth`)

### 3.1.1 用户注册

| 属性 | 值 |
|------|-----|
| **路径** | `POST /auth/register` |
| **认证** | ❌ 不需要 |

**请求体：**

| 字段 | 类型 | 必填 | 说明 | 示例 |
|------|------|------|------|------|
| `email` | string | ✅ | 邮箱 | `user@example.com` |
| `username` | string | ✅ | 用户名，8-16 位，字母/数字/下划线，不能数字开头 | `test_user` |
| `password` | string | ✅ | 密码，8-16 位，含大小写+数字+特殊符号 | `Test@1234` |
| `confirm_password` | string | ✅ | 确认密码 | `Test@1234` |

**响应 (201 Created)：**
```json
{
  "id": 1,
  "email": "user@example.com",
  "username": "test_user",
  "has_api_key": false
}
```

**错误响应：**

| 状态码 | 场景 |
|--------|------|
| 400 | 邮箱已被注册 / 用户名已被使用 |
| 422 | 参数校验失败（格式错误、密码不一致等） |


### 3.1.2 用户登录

| 属性 | 值 |
|------|-----|
| **路径** | `POST /auth/login` |
| **认证** | ❌ 不需要 |

**请求体：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `email` | string | ✅ | 用户邮箱 |
| `password` | string | ✅ | 用户密码 |

**响应 (200 OK)：**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "token_type": "bearer",
  "expires_in": 3600
}
```

**错误响应：**

| 状态码 | 场景 |
|--------|------|
| 401 | 邮箱或密码错误 |
| 403 | 用户已被禁用 |


### 3.1.3 获取当前用户信息

| 属性 | 值 |
|------|-----|
| **路径** | `GET /auth/me` |
| **认证** | ✅ 需要 |

**响应 (200 OK)：**
```json
{
  "id": 1,
  "username": "test_user",
  "email": "user@example.com",
  "is_active": true,
  "has_api_key": true
}
```


### 3.1.4 绑定 API Key

| 属性 | 值 |
|------|-----|
| **路径** | `POST /auth/bind-api-key` |
| **认证** | ✅ 需要 |

**请求体：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `api_key` | string | ✅ | LLM API Key（如 DeepSeek） |

**响应 (200 OK)：**
```json
{
  "message": "API Key 绑定成功",
  "has_api_key": true
}
```


### 3.1.5 解绑 API Key

| 属性 | 值 |
|------|-----|
| **路径** | `DELETE /auth/api-key` |
| **认证** | ✅ 需要 |

**响应 (200 OK)：**
```json
{
  "message": "API Key 已解绑",
  "has_api_key": false
}
```



## 3.2 接口管理模块 (`/interfaces`)

### 3.2.1 创建接口

| 属性 | 值 |
|------|-----|
| **路径** | `POST /interfaces` |
| **认证** | ✅ 需要 |

**请求体：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `name` | string | ✅ | 接口名称，1-200 字符 |
| `path` | string | ✅ | 接口路径，必须以 `/` 开头 |
| `method` | enum | ✅ | `GET`/`POST`/`PUT`/`DELETE`/`PATCH` |
| `description` | string | ❌ | 接口描述 |
| `request_headers` | object | ❌ | 请求头示例 |
| `request_params` | object/array | ❌ | URL 参数定义（支持字典或数组） |
| `request_body` | object | ❌ | 请求体定义（JSON 格式） |
| `expected_status_code` | int | ❌ | 期望状态码，默认 200 |
| `assertion_config` | object | ❌ | 断言配置 |
| `base_url` | string | ❌ | 基础 URL，为空时使用环境配置 |
| `extract_variables` | object | ❌ | 变量提取规则 |

**`assertion_config` 对象结构：**

| 字段 | 类型 | 说明 |
|------|------|------|
| `expected_body_status` | int/null | 期望的业务状态码 |
| `expected_body_status_path` | string | 业务状态码的字段路径，默认 `"status"` |
| `expected_fields` | object | 兼容旧版，精确匹配 |
| `field_assertions` | FieldAssertion[] | 字段断言列表 |
| `expected_json_paths` | object | JSONPath 断言 |

**`FieldAssertion` 结构：**

| 字段 | 类型 | 说明 |
|------|------|------|
| `path` | string | 字段路径，支持嵌套如 `data.user.id` |
| `mode` | enum | `eq`/`contains`/`in`/`regex`/`exists` |
| `expected` | any | `eq`/`contains`/`regex` 时必填 |
| `expected_list` | any[] | `in` 模式时必填 |

**响应 (201 Created)：** 返回 `InterfaceResp` 对象

**前端表单设计：**
- 基本信息：name（输入框）、path（输入框）、method（下拉选择）、description（文本域）
- 请求配置：request_headers（键值对表格）、request_params（键值对表格）、request_body（JSON 编辑器）
- 响应配置：expected_status_code（数字输入框）、assertion_config（断言配置组件）
- 其他：base_url（输入框）、extract_variables（键值对表格）



### 3.2.2 获取接口列表

| 属性 | 值 |
|------|-----|
| **路径** | `GET /interfaces` |
| **认证** | ✅ 需要 |

**查询参数：**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `skip` | int | ❌ | 跳过记录数，默认 0 |
| `limit` | int | ❌ | 返回记录数，不传则返回全部（最大 1000） |
| `search` | string | ❌ | 搜索关键词（名称/路径/描述） |
| `method` | enum | ❌ | HTTP 方法过滤 |

**响应 (200 OK)：** `InterfaceListResp`



### 3.2.3 获取单个接口详情

| 属性 | 值 |
|------|-----|
| **路径** | `GET /interfaces/{interface_id}` |
| **认证** | ✅ 需要 |

**路径参数：**

| 参数 | 类型 | 说明 |
|------|------|------|
| `interface_id` | int | 接口 ID |

**响应 (200 OK)：** `InterfaceResp`



### 3.2.4 更新接口

| 属性 | 值 |
|------|-----|
| **路径** | `PUT /interfaces/{interface_id}` |
| **认证** | ✅ 需要 |

**路径参数：**

| 参数 | 类型 | 说明 |
|------|------|------|
| `interface_id` | int | 接口 ID |

**请求体：** 与创建接口相同，所有字段可选

**响应 (200 OK)：** 更新后的 `InterfaceResp`



### 3.2.5 删除接口（批量）

| 属性 | 值 |
|------|-----|
| **路径** | `DELETE /interfaces` |
| **认证** | ✅ 需要 |

**查询参数：**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `ids` | string | ✅ | 接口 ID 列表，逗号分隔，如 `1,2,3` |

**响应 (200 OK)：**
```json
{
  "success": true,
  "deleted_count": 2,
  "deleted_ids": [1, 2],
  "not_found_ids": [3],
  "message": "成功删除 2 个接口，1 个接口不存在或无权限"
}
```



### 3.2.6 获取接口测试统计

| 属性 | 值 |
|------|-----|
| **路径** | `GET /interfaces/{interface_id}/stats` |
| **认证** | ✅ 需要 |

**路径参数：**

| 参数 | 类型 | 说明 |
|------|------|------|
| `interface_id` | int | 接口 ID |

**响应 (200 OK)：**
```typescript
{
  total_tests: number;
  passed: number;
  failed: number;
  pass_rate: number;
  avg_response_time: number;
  last_test_time: string | null;
}
```



### 3.2.7 解析 Swagger/OpenAPI

| 属性 | 值 |
|------|-----|
| **路径** | `POST /interfaces/parse-swagger` |
| **认证** | ✅ 需要 |

**请求体：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `content` | string | ✅ | OpenAPI JSON/YAML 内容 |
| `base_url` | string | ❌ | 基础 URL 覆盖 |

**响应 (200 OK)：** `ParseSwaggerResp`



## 3.3 测试执行模块 (`/tests`)

### 3.3.1 单接口执行

| 属性 | 值 |
|------|-----|
| **路径** | `POST /tests/run` |
| **认证** | ✅ 需要 |

**请求体：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `interface_id` | int | ✅ | 接口 ID |
| `environment` | string | ❌ | 执行环境，默认 `"dev"` |

**响应 (200 OK)：** `TestRunResp`



### 3.3.2 链路执行

| 属性 | 值 |
|------|-----|
| **路径** | `POST /tests/chain` |
| **认证** | ✅ 需要 |

**请求体：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `interface_ids` | int[] | ✅ | 按顺序执行的接口 ID 列表 |
| `environment` | string | ❌ | 执行环境，默认 `"dev"` |

**响应 (200 OK)：**
```typescript
{
  total: number;
  passed: number;
  failed: number;
  reports: ChainReportItem[];
  all_success: boolean;
}
```



### 3.3.3 批量执行

| 属性 | 值 |
|------|-----|
| **路径** | `POST /tests/batch` |
| **认证** | ✅ 需要 |

**请求体：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `interface_ids` | int[] | ✅ | 接口 ID 列表（并行执行） |
| `environment` | string | ❌ | 执行环境，默认 `"dev"` |

**响应 (200 OK)：**
```typescript
{
  total: number;
  passed: number;
  failed: number;
  reports: BatchReportItem[];
}
```



## 3.4 测试报告模块 (`/reports`)

### 3.4.1 获取报告列表

| 属性 | 值 |
|------|-----|
| **路径** | `GET /reports` |
| **认证** | ✅ 需要 |

**查询参数：**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `interface_id` | int | ✅ | 接口 ID |
| `skip` | int | ❌ | 跳过记录数，默认 0 |
| `limit` | int | ❌ | 返回记录数，默认 20 |
| `success_only` | bool | ❌ | 只显示成功/失败的测试 |

**响应 (200 OK)：** `TestReportResp[]`



### 3.4.2 获取报告详情

| 属性 | 值 |
|------|-----|
| **路径** | `GET /reports/{report_id}` |
| **认证** | ✅ 需要 |

**路径参数：**

| 参数 | 类型 | 说明 |
|------|------|------|
| `report_id` | int | 报告 ID |

**响应 (200 OK)：** `TestReportResp`



### 3.4.3 导出报告数据

| 属性 | 值 |
|------|-----|
| **路径** | `GET /reports/export` |
| **认证** | ✅ 需要 |

**查询参数：**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `interface_id` | int | ✅ | 接口 ID |

**响应 (200 OK)：** 返回 JSON 格式的报告数据，前端可用于生成 Excel 文件



## 3.5 AI 测试模块 (`/ai`)

### 3.5.1 自然语言生成测试用例

| 属性 | 值 |
|------|-----|
| **路径** | `POST /ai/generate` |
| **认证** | ✅ 需要 |
| **前置条件** | 用户已绑定有效的 API Key |

**请求体：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `description` | string | ✅ | 自然语言描述接口 |
| `base_url` | string | ❌ | 基础 URL |

**响应 (200 OK)：**
```json
{
  "success": true,
  "interface_id": 123,
  "interface_name": "用户登录",
  "message": "测试用例生成并录入成功",
  "generated_from": "测试登录接口..."
}
```

**前端交互：**
- 文本域输入自然语言描述
- 可选的 base_url 输入框
- 点击生成后显示加载状态
- 生成成功后跳转到接口列表或显示成功提示



### 3.5.2 上传文档批量生成测试用例

| 属性 | 值 |
|------|-----|
| **路径** | `POST /ai/parse-document` |
| **认证** | ✅ 需要 |
| **Content-Type** | `multipart/form-data` |
| **前置条件** | 用户已绑定有效的 API Key |

**表单参数：**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `file` | file | ✅ | 接口文档（.docx/.pdf/.md/.txt/.html/.json） |
| `base_url` | string | ❌ | 基础 URL |

**响应 (200 OK)：** `ParseDocumentResp`

**前端交互：**
- 文件拖拽上传或点击选择
- 显示支持的文件格式提示
- 上传后显示解析进度
- 解析完成后展示成功/失败统计
- 失败的接口显示具体错误原因



### 3.5.3 AI 分析测试失败

| 属性 | 值 |
|------|-----|
| **路径** | `POST /ai/analyze-failure` |
| **认证** | ✅ 需要 |
| **前置条件** | 用户已绑定有效的 API Key |

**请求体：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `report_id` | int | ✅ | 测试报告 ID |

**响应 (200 OK)：**
```json
{
  "report_id": 123,
  "analysis": "### 失败原因分析\n..."
}
```

**前端交互：**
- 在报告详情页提供"AI 分析"按钮
- 点击后显示加载状态
- Markdown 格式分析内容渲染显示



## 3.6 环境管理模块 (`/environments`)

### 3.6.1 创建环境

| 属性 | 值 |
|------|-----|
| **路径** | `POST /environments` |
| **认证** | ✅ 需要 |

**请求体：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `name` | string | ✅ | 环境名称，唯一标识（如 `dev`/`staging`/`prod`） |
| `display_name` | string | ❌ | 显示名称（如 `"开发环境"`） |
| `base_url` | string | ✅ | 环境的服务器地址 |
| `description` | string | ❌ | 环境描述 |
| `variables` | object | ❌ | 环境级变量 |
| `is_default` | int | ❌ | 是否默认环境，1=是，0=否 |

**响应 (201 Created)：** `EnvironmentResp`



### 3.6.2 获取所有环境

| 属性 | 值 |
|------|-----|
| **路径** | `GET /environments` |
| **认证** | ✅ 需要 |

**响应 (200 OK)：** `EnvironmentResp[]`



### 3.6.3 获取默认环境

| 属性 | 值 |
|------|-----|
| **路径** | `GET /environments/default` |
| **认证** | ✅ 需要 |

**响应 (200 OK)：** `EnvironmentResp`



### 3.6.4 更新环境

| 属性 | 值 |
|------|-----|
| **路径** | `PUT /environments/{env_id}` |
| **认证** | ✅ 需要 |

**路径参数：**

| 参数 | 类型 | 说明 |
|------|------|------|
| `env_id` | int | 环境 ID |

**请求体：** 与创建相同，所有字段可选

**响应 (200 OK)：** 更新后的 `EnvironmentResp`



### 3.6.5 删除环境

| 属性 | 值 |
|------|-----|
| **路径** | `DELETE /environments/{env_id}` |
| **认证** | ✅ 需要 |

**路径参数：**

| 参数 | 类型 | 说明 |
|------|------|------|
| `env_id` | int | 环境 ID |

**响应 (200 OK)：**
```json
{
  "success": true,
  "message": "环境已删除"
}
```



## 📦 四、前端项目结构

```
frontend/
├── public/
│   └── favicon.ico
├── src/
│   ├── api/
│   │   ├── index.ts
│   │   ├── auth.ts
│   │   ├── interfaces.ts
│   │   ├── tests.ts
│   │   ├── reports.ts
│   │   ├── ai.ts
│   │   └── environments.ts
│   │
│   ├── types/
│   │   ├── common.ts
│   │   ├── auth.ts
│   │   ├── interface.ts
│   │   ├── test.ts
│   │   ├── report.ts
│   │   ├── ai.ts
│   │   └── environment.ts
│   │
│   ├── views/
│   │   ├── Login.vue
│   │   ├── Register.vue
│   │   ├── Layout.vue
│   │   ├── Dashboard.vue
│   │   ├── InterfaceList.vue
│   │   ├── InterfaceFormDialog.vue
│   │   ├── TestExecute.vue
│   │   ├── TestReportList.vue
│   │   ├── TestReportDetail.vue
│   │   ├── AIDocParse.vue
│   │   ├── AIGenerate.vue
│   │   ├── EnvironmentList.vue
│   │   └── UserSettings.vue
│   │
│   ├── components/
│   │   ├── common/
│   │   │   ├── AppHeader.vue
│   │   │   ├── AppSidebar.vue
│   │   │   ├── LoadingSpinner.vue
│   │   │   └── JsonEditor.vue
│   │   ├── interface/
│   │   │   ├── AssertionConfigEditor.vue
│   │   │   ├── FieldAssertionEditor.vue
│   │   │   ├── KeyValueEditor.vue
│   │   │   └── ParamsEditor.vue
│   │   ├── test/
│   │   │   ├── TestResultDisplay.vue
│   │   │   └── TestStatsCard.vue
│   │   └── environment/
│   │       └── EnvironmentSelector.vue
│   │
│   ├── stores/
│   │   ├── user.ts
│   │   ├── interface.ts
│   │   ├── environment.ts
│   │   └── app.ts
│   │
│   ├── router/
│   │   └── index.ts
│   │
│   ├── utils/
│   │   ├── format.ts
│   │   ├── validator.ts
│   │   └── jsonHelper.ts
│   │
│   ├── styles/
│   │   └── index.scss
│   │
│   ├── App.vue
│   └── main.ts
│
├── index.html
├── package.json
├── vite.config.ts
├── tsconfig.json
└── .env.development
```



## 🔗 五、页面与 API 对应关系

| 页面 | API | 说明 |
|------|-----|------|
| 登录页 | `POST /auth/login` | 用户登录 |
| 注册页 | `POST /auth/register` | 用户注册 |
| 接口列表 | `GET /interfaces` | 获取列表 |
| 接口列表 | `DELETE /interfaces` | 批量删除 |
| 接口列表 | `GET /interfaces/{id}/stats` | 获取统计 |
| 接口录入 | `POST /interfaces` | 创建接口 |
| 接口录入 | `POST /interfaces/parse-swagger` | OpenAPI 解析 |
| 接口详情 | `GET /interfaces/{id}` | 获取详情 |
| 接口编辑 | `PUT /interfaces/{id}` | 更新接口 |
| 测试执行 | `POST /tests/run` | 单接口测试 |
| 测试执行 | `POST /tests/chain` | 链路测试 |
| 测试执行 | `POST /tests/batch` | 批量测试 |
| 报告列表 | `GET /reports` | 报告列表 |
| 报告列表 | `GET /reports/export` | 导出数据 |
| 报告详情 | `GET /reports/{id}` | 报告详情 |
| AI 生成 | `POST /ai/generate` | 自然语言生成 |
| AI 文档解析 | `POST /ai/parse-document` | 上传文档 |
| AI 分析 | `POST /ai/analyze-failure` | 失败分析 |
| 环境管理 | `GET /environments` | 获取列表 |
| 环境管理 | `POST /environments` | 创建环境 |
| 环境管理 | `PUT /environments/{id}` | 更新环境 |
| 环境管理 | `DELETE /environments/{id}` | 删除环境 |
| 环境管理 | `GET /environments/default` | 获取默认 |
| 用户中心 | `GET /auth/me` | 用户信息 |
| 用户中心 | `POST /auth/bind-api-key` | 绑定 API Key |
| 用户中心 | `DELETE /auth/api-key` | 解绑 API Key |



## ⚙️ 六、Axios 配置

```typescript
// api/index.ts
import axios, { AxiosInstance, InternalAxiosRequestConfig, AxiosError } from 'axios'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/user'
import router from '@/router'

const instance: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
})

instance.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const userStore = useUserStore()
    if (userStore.token) {
      config.headers.Authorization = `Bearer ${userStore.token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

instance.interceptors.response.use(
  (response) => response.data,
  (error: AxiosError) => {
    const status = error.response?.status
    const data = error.response?.data as any

    if (status === 401) {
      const userStore = useUserStore()
      userStore.clearUser()
      ElMessage.error(data?.detail || '登录已过期，请重新登录')
      router.push('/login')
      return Promise.reject(error)
    }

    if (status === 422 && data?.errors) {
      const errorMsg = data.errors.map((e: any) => e.message).join('；')
      ElMessage.error(`参数校验失败：${errorMsg}`)
      return Promise.reject(error)
    }

    if (status === 400) {
      ElMessage.error(data?.detail || data?.message || '请求参数错误')
      return Promise.reject(error)
    }

    if (status === 404) {
      ElMessage.error(data?.detail || '资源不存在')
      return Promise.reject(error)
    }

    if (status && status >= 500) {
      ElMessage.error('服务器内部错误，请稍后重试')
      return Promise.reject(error)
    }

    ElMessage.error(data?.detail || data?.message || '请求失败')
    return Promise.reject(error)
  }
)

export default instance
```



## 📋 七、开发检查清单

### P0 必须实现

| 功能 | 说明 |
|------|------|
| 用户登录 | 登录表单 + Token 存储 |
| 用户注册 | 注册表单 + 密码确认校验 |
| 接口列表 | 表格展示 + 搜索 + 分页 + 统计卡片 |
| 接口录入 | 弹窗表单（含所有字段） |
| 接口编辑 | 弹窗表单（预填数据） |
| 接口删除 | 批量删除 + 确认对话框 |
| 单接口测试 | 选择接口 → 选择环境 → 执行 → 显示结果 |
| 测试报告列表 | 按接口查看报告列表 |
| 测试报告详情 | 查看完整报告（请求/响应/断言） |
| 环境管理 | 环境的 CRUD + 默认环境设置 |

### P1 重要功能

| 功能 | 说明 |
|------|------|
| 链路测试 | 选择多个接口顺序执行 |
| 批量测试 | 并行执行多个接口 |
| AI 文档解析 | 上传文档批量生成用例 |
| AI 失败分析 | 分析失败原因（Markdown 渲染） |
| API Key 绑定 | 绑定/解绑 LLM API Key |
| OpenAPI 解析 | 上传 Swagger 文档 |
| 报告导出 | 导出 JSON 数据用于 Excel |

### 技术检查项

| 检查项 | 说明 |
|--------|------|
| TypeScript 类型完整 | 所有 API 都有类型定义 |
| 路由守卫 | 未登录自动跳转登录页 |
| Token 自动注入 | Axios 拦截器自动添加 Authorization |
| 401 自动处理 | Token 过期自动跳转登录 |
| 加载状态 | 所有异步操作都有 loading 反馈 |
| 错误处理 | 统一错误提示 |



**文档版本：** 2.1
**最后更新：** 2026-07-23
**修正内容：** 删除不存在的 `/users` 路由、补充 `/reports/export` 接口、修正 `assertion_config` 类型、补充 `FieldAssertion` 字段互斥说明
```