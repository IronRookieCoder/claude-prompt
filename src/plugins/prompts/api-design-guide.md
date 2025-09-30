---
name: api-design-guide
description: RESTful API设计指南和最佳实践
category: api
tags:
  - api
  - rest
  - design
---

# RESTful API 设计指南

在设计 API 时,请遵循以下原则和最佳实践:

## 资源命名
- 使用名词而非动词
- 使用复数形式 (例: `/users`, `/posts`)
- 使用小写字母和连字符
- 保持URL简洁明了

## HTTP 方法
- **GET**: 获取资源
- **POST**: 创建新资源
- **PUT**: 完整更新资源
- **PATCH**: 部分更新资源
- **DELETE**: 删除资源

## 状态码使用
- **2xx**: 成功
  - 200 OK: 请求成功
  - 201 Created: 资源创建成功
  - 204 No Content: 成功但无返回内容
- **4xx**: 客户端错误
  - 400 Bad Request: 请求参数错误
  - 401 Unauthorized: 未认证
  - 403 Forbidden: 无权限
  - 404 Not Found: 资源不存在
- **5xx**: 服务器错误
  - 500 Internal Server Error: 服务器内部错误

## 响应格式
```json
{
  "data": { },
  "meta": {
    "page": 1,
    "per_page": 20,
    "total": 100
  },
  "error": null
}
```

## 版本控制
- URL路径: `/api/v1/users`
- 请求头: `Accept: application/vnd.api.v1+json`

## 过滤、排序和分页
- 过滤: `?status=active&role=admin`
- 排序: `?sort=-created_at`
- 分页: `?page=1&per_page=20`

按照这些原则设计API可以提高一致性和可维护性。