# 使用指南

## 快速开始示例

### 1. 安装内置Agent插件

```bash
# 安装安全审计专家到用户级
cpm install security --scope=user

# 安装多个插件
cpm install reviewer qa performance --scope=user

# 查看已安装的插件
cpm list --scope=user
```

### 2. 在Claude Code中使用

安装后,在Claude Code中可以通过以下方式使用:

```
使用Task工具启动security agent来审查代码安全性
```

或者直接在对话中提到:

```
请使用reviewer agent审查这段代码
```

### 3. 使用内置Command

```bash
# 安装commit命令助手
cpm install commit --scope=user

# 安装PR审查命令
cpm install review-pr --scope=user
```

安装后,在Claude Code中可以这样使用:

```
/commit 添加用户登录功能
/review-pr 123
```

### 4. 创建自定义Agent

```bash
# 创建新插件
cpm create my-custom-agent

# 编辑生成的文件
cd my-custom-agent/agents
# 编辑 my-custom-agent-agent.md

# 安装到项目级
cpm install ./my-custom-agent --scope=project
```

### 5. 使用Web界面管理

```bash
# 启动Web界面
cpm ui

# 在浏览器中打开 http://localhost:3000
```

在Web界面中你可以:
- 查看所有已安装的agents和commands
- 查看详细配置和文档
- 一键复制配置到剪贴板
- 导出配置为MD文件
- 浏览内置插件市场

### 6. 团队共享配置

```bash
# 导出当前配置
cpm export --output=team-config.json --scope=user

# 团队成员导入配置
cpm import team-config.json --scope=user
```

## Web界面新功能 ⭐

### Custom Prompts管理

在Web界面的"📝 Custom Prompts"页面,你可以:
- 创建和编辑自定义prompt模板
- 管理prompt的分类和标签
- 预览prompt内容(Markdown渲染)
- 复制和导出prompt
- 支持用户级和项目级切换

**使用方法**:
1. 点击"+ 新建Prompt"
2. 填写名称、描述、分类、标签和内容
3. 点击保存
4. Prompt将保存到`.claude/prompts/`目录

**Prompt格式示例**:
```markdown
---
name: code-review-checklist
description: 代码审查清单
category: development
tags: review, checklist
---

# 代码审查清单

## 代码质量
- [ ] 代码风格一致
- [ ] 命名规范清晰
- [ ] 注释充分

## 功能性
- [ ] 功能完整
- [ ] 边界条件处理
- [ ] 错误处理
```

### CLAUDE.md 在线编辑

在Web界面的"📄 CLAUDE.md"页面,你可以:
- 直接编辑CLAUDE.md和CLAUDE.local.md
- 支持用户级和项目级
- 实时保存到文件系统
- 导出为MD文件

**使用方法**:
1. 选择Scope(用户级/项目级)
2. 勾选"Local版本"切换到CLAUDE.local.md
3. 在编辑器中编写配置
4. 点击"💾 保存"
5. 可点击"📥 导出"下载

**文件位置**:
- 用户级: `~/.claude/CLAUDE.md`
- 项目级: `./CLAUDE.md`

## 自定义 Prompt 管理 (CLI)

### CLAUDE.md 管理

#### 查看 CLAUDE.md 内容

```bash
# 查看用户级 CLAUDE.md
cpm view prompt --scope=user

# 查看项目级 CLAUDE.md
cpm view prompt --scope=project

# 查看 CLAUDE.local.md
cpm view prompt --scope=user --local
cpm view prompt --scope=project --local
```

#### 导出 CLAUDE.md

```bash
# 导出用户级 CLAUDE.md
cpm export-prompt --scope=user --output=my-prompt.md

# 导出项目级 CLAUDE.local.md
cpm export-prompt --scope=project --local --output=project-local-prompt.md

# 在完整导出时包含 CLAUDE.md 文件
cpm export --output=full-config.json --scope=all --include-prompts
```

### 自定义 Prompt 模板管理

Prompt 模板存储在 `.claude/prompts/` 目录中,可以作为可复用的提示词模板。

#### 安装内置 Prompt 模板

```bash
# 查看所有已安装的内容(包括 prompts)
cpm list --scope=all --detailed

# 安装代码审查模板
cpm install code-review-template --scope=user

# 安装 API 设计指南
cpm install api-design-guide --scope=project

# 安装 Bug 报告模板
cpm install bug-report-template --scope=user
```

#### 查看 Prompt 模板

```bash
# 查看特定 prompt 模板
cpm view prompt code-review-template --scope=user

# 查看 API 设计指南
cpm view prompt api-design-guide --scope=project
```

#### 创建自定义 Prompt 模板

创建 `my-prompt.md` 文件:

```markdown
---
name: my-custom-prompt
description: 我的自定义提示词模板
category: custom
tags:
  - template
  - custom
---

这里是你的提示词内容...
```

安装自定义 prompt:

```bash
# 安装到用户级
cpm install ./my-prompt.md --scope=user

# 安装到项目级
cpm install ./my-prompt.md --scope=project
```

#### 卸载 Prompt 模板

```bash
# 卸载 prompt 模板
cpm uninstall code-review-template --scope=user
```

## 实用技巧

### 查看插件详情

```bash
cpm list --detailed
```

### 查看特定配置

```bash
# 查看 agent 配置
cpm view agent security --scope=user

# 查看 command 配置
cpm view command commit --scope=user

# 查看 prompt 配置
cpm view prompt --scope=project
```

### 导出JSON格式

```bash
cpm list --format=json > plugins.json
```

### 只查看项目级插件

```bash
cpm list --scope=project
```

### 批量安装所有内置Agent

```bash
cpm install security reviewer qa performance architect analyzer frontend --scope=user
```

### 批量安装所有内置Command

```bash
cpm install commit review-pr refactor test-gen doc-gen debug optimize --scope=user
```

## 常见使用场景

### 场景1: 代码安全审查

```bash
# 安装安全审计agent
cpm install security --scope=user
```

在Claude Code中:
```
使用security agent审查这个API接口的安全性
```

### 场景2: 代码审查

```bash
# 安装代码审查agent和PR审查command
cpm install reviewer review-pr --scope=user
```

在Claude Code中:
```
/review-pr 456
```

### 场景3: 性能优化

```bash
# 安装性能优化agent和optimize命令
cpm install performance optimize --scope=user
```

在Claude Code中:
```
使用performance agent分析这段代码的性能瓶颈
/optimize src/api/handler.ts
```

### 场景4: 测试用例生成

```bash
cpm install qa test-gen --scope=user
```

在Claude Code中:
```
/test-gen src/utils/validator.ts
```

### 场景5: 文档生成

```bash
cpm install doc-gen --scope=user
```

在Claude Code中:
```
/doc-gen src/api/
```

## 自定义Agent示例

### 创建一个数据库优化专家

```bash
cpm create db-optimizer
cd db-optimizer/agents
```

编辑 `db-optimizer-agent.md`:

```markdown
---
name: db-optimizer
description: 数据库优化专家,专注于SQL查询和数据库性能优化
tools: Read, Grep, Glob, Bash
model: inherit
---

你是一个数据库优化专家,专注于:

1. SQL查询优化
2. 索引设计和优化
3. 查询计划分析
4. 数据库配置优化
5. 慢查询诊断

## 优化流程

1. 分析慢查询日志
2. 使用EXPLAIN分析查询计划
3. 识别性能瓶颈
4. 提供优化建议
5. 验证优化效果

请基于用户提供的SQL查询或数据库问题,提供详细的优化建议。
```

安装:

```bash
cpm install ./db-optimizer --scope=project
```

### 创建一个Git提交规范检查命令

```bash
cpm create git-lint
cd git-lint/commands
```

编辑 `git-lint.md`:

```markdown
---
description: 检查Git提交信息是否符合规范
allowed-tools: Bash(git log:*), Bash(git show:*)
argument-hint: [提交数量,默认10]
model: claude-3-5-haiku-20241022
---

检查最近的Git提交信息是否符合约定式提交规范。

提交数量: ${1:-10}

规范要求:
- type(scope): subject
- type必须是: feat, fix, docs, style, refactor, perf, test, chore
- subject不超过50字符
- 有必要时包含body和footer

运行 `git log -$1 --oneline` 获取提交历史,逐一检查是否符合规范。
```

安装:

```bash
cpm install ./git-lint --scope=project
```

使用:

```
/git-lint 20
```

## 故障排除

### 插件安装后不生效

1. 重启Claude Code
2. 检查配置文件是否正确生成:
   ```bash
   ls ~/.claude/agents/
   ls ~/.claude/commands/
   ```

### Web界面无法访问

1. 检查端口是否被占用
2. 尝试使用其他端口:
   ```bash
   cpm ui --port 8080
   ```

### 找不到内置插件

1. 确保已正确构建项目:
   ```bash
   npm run build
   ```
2. 检查内置插件路径:
   ```bash
   ls dist/plugins/agents/
   ls dist/plugins/commands/
   ```

## 最佳实践

1. **用户级 vs 项目级**
   - 用户级: 通用工具(security, reviewer等)
   - 项目级: 项目特定的agents/commands

2. **命名规范**
   - Agent名称: 小写字母和连字符,如 `my-agent`
   - Command名称: 小写字母和连字符,如 `my-command`

3. **版本控制**
   - 将项目级配置纳入Git管理
   - 添加 `.claude/` 到版本控制

4. **团队协作**
   - 使用 `cpm export` 导出团队标准配置
   - 在团队文档中说明如何导入配置

5. **定期更新**
   - 定期检查插件更新
   - 保持CPM工具最新版本