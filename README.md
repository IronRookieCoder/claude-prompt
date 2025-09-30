# Claude Plugin Manager (CPM)

一个用于管理 [Claude Code](https://claude.com/claude-code) 自定义 agents 和 commands 的 NPM 包,提供 CLI 工具和可视化 Web 界面。

## 特性

- 🚀 **CLI 工具**: 快速安装、卸载、管理插件
- 🎨 **可视化界面**: 直观的 Web UI 查看和管理配置
- 📦 **内置插件库**: 7 个 Agents + 7 个 Commands 开箱即用
- 🔧 **插件开发**: 快速创建自定义插件模板
- 💾 **配置管理**: 导入/导出配置,团队共享
- 🌓 **主题切换**: 支持亮色/暗色主题
- ⭐ **Custom Prompts**: 在Web界面创建和管理自定义prompt模板
- ⭐ **CLAUDE.md编辑**: 直接在Web界面编辑CLAUDE.md配置文件

## 安装

```bash
npm install -g claude-plugin-manager

# 或使用 npx
npx claude-plugin-manager
```

## 快速开始

### 1. 安装内置插件

```bash
# 安装单个插件到用户级
cpm install security --scope=user

# 安装多个插件到项目级
cpm install reviewer qa performance --scope=project

# 查看已安装插件
cpm list
```

### 2. 启动 Web 界面

```bash
cpm ui

# 自定义端口
cpm ui --port 8080
```

然后在浏览器打开 `http://localhost:3000`

### 3. 创建自定义插件

```bash
cpm create my-plugin

cd my-plugin
# 编辑 agents/*.md 或 commands/*.md

cpm install ./my-plugin --scope=project
```

## CLI 命令

### `cpm install <plugins...>`

安装插件(可以是内置插件名、本地路径或插件包)

```bash
cpm install security                    # 内置插件
cpm install ./my-plugin                 # 本地插件包
cpm install agent.md                    # 单个配置文件
cpm install security reviewer qa        # 批量安装
```

**选项:**
- `--scope <user|project>`: 安装范围,默认 `user`

### `cpm uninstall <plugins...>`

卸载插件

```bash
cpm uninstall security --scope=user
```

**选项:**
- `--scope <user|project>`: 卸载范围,默认 `user`

### `cpm list`

列出已安装插件

```bash
cpm list                              # 列出所有
cpm list --scope=user                # 仅用户级
cpm list --detailed                  # 显示详细信息
cpm list --format=json               # JSON 格式输出
```

**选项:**
- `--scope <user|project|all>`: 查看范围,默认 `all`
- `--format <table|json>`: 输出格式,默认 `table`
- `--detailed`: 显示详细信息

### `cpm export`

导出配置

```bash
cpm export --output=my-config.json
cpm export --scope=user --format=json
```

**选项:**
- `--output <file>`: 输出文件名,默认 `cpm-export.json`
- `--scope <user|project|all>`: 导出范围,默认 `all`
- `--format <json|zip>`: 导出格式,默认 `json`

### `cpm import <config-file>`

导入配置

```bash
cpm import my-config.json --scope=user
```

**选项:**
- `--scope <user|project>`: 导入目标,默认 `user`

### `cpm create <plugin-name>`

创建插件模板

```bash
cpm create my-awesome-plugin
```

交互式创建插件包结构,包括 `plugin.json`、agents 和 commands 示例文件。

### `cpm ui`

启动 Web 管理界面

```bash
cpm ui --port 3000
```

**选项:**
- `--port <port>`: 端口号,默认 `3000`

## 内置插件

### Agents

| 名称 | 描述 |
|------|------|
| `security` | 安全审计专家,OWASP Top 10 漏洞检测 |
| `reviewer` | 代码审查专家,质量和最佳实践 |
| `qa` | 测试工程师,测试策略和用例设计 |
| `performance` | 性能优化专家,识别性能瓶颈 |
| `architect` | 系统架构师,架构设计和技术决策 |
| `analyzer` | 根本原因分析专家,5 Whys 和系统思考 |
| `frontend` | 前端 UI/UX 专家,WCAG 2.1 和设计系统 |

### Commands

| 名称 | 描述 |
|------|------|
| `commit` | Git 提交助手,生成规范的 commit message |
| `review-pr` | PR 审查助手,全面的代码审查报告 |
| `refactor` | 代码重构助手,改善代码质量 |
| `test-gen` | 测试用例生成器,自动生成测试代码 |
| `doc-gen` | 文档生成器,自动生成 API 文档 |
| `debug` | 调试助手,快速定位和修复 bug |
| `optimize` | 性能优化助手,识别并优化性能问题 |

## 插件开发

### 插件包结构

```
my-plugin/
├── plugin.json         # 插件元信息
├── agents/             # Agent 定义(可选)
│   └── my-agent.md
└── commands/           # Command 定义(可选)
    └── my-command.md
```

### plugin.json 格式

```json
{
  "name": "my-plugin",
  "version": "1.0.0",
  "description": "我的自定义插件",
  "author": "Your Name",
  "agents": [
    {
      "name": "my-agent",
      "file": "agents/my-agent.md"
    }
  ],
  "commands": [
    {
      "name": "my-command",
      "file": "commands/my-command.md"
    }
  ]
}
```

### Agent 配置格式

```markdown
---
name: my-agent
description: 我的自定义 Agent
tools: Read, Grep, Glob, Bash
model: inherit
---

Agent 的系统提示词内容...
```

### Command 配置格式

```markdown
---
description: 我的自定义 Command
allowed-tools: Bash(git:*), Read, Write
argument-hint: [参数说明]
model: claude-3-5-haiku-20241022
---

Command 的提示词内容...

可以使用变量:
- $ARGUMENTS: 所有参数
- $1, $2, ...: 单个参数
```

## Web 界面

Web 界面提供以下功能:

- 📋 **查看插件**: 查看已安装的 Agents 和 Commands
- 🔍 **搜索过滤**: 快速找到需要的插件
- 📖 **详情查看**: Markdown 预览和源码查看
- 📋 **一键复制**: 复制配置到剪贴板
- 💾 **导出 MD**: 下载配置文件
- 🏪 **插件市场**: 浏览内置插件
- 🌓 **主题切换**: 亮色/暗色主题
- ⭐ **Custom Prompts**: 创建、编辑、管理自定义prompt模板
- ⭐ **CLAUDE.md编辑**: 在线编辑CLAUDE.md和CLAUDE.local.md文件

### 新增功能详情

#### Custom Prompts 管理
在"📝 Custom Prompts"页面可以:
- 创建新的prompt模板,支持分类和标签
- 编辑现有prompts
- 预览和导出prompts
- 用户级/项目级切换

#### CLAUDE.md 编辑器
在"📄 CLAUDE.md"页面可以:
- 在线编辑CLAUDE.md配置
- 支持CLAUDE.md和CLAUDE.local.md
- 实时保存到文件系统
- 导出为MD文件

## 配置路径

### 用户级配置
- Agents: `~/.claude/agents/`
- Commands: `~/.claude/commands/`

### 项目级配置
- Agents: `./.claude/agents/`
- Commands: `./.claude/commands/`

## 常见问题

### 如何安装本地 MD 文件?

```bash
cpm install ./path/to/agent.md --scope=user
```

### 如何卸载所有插件?

目前需要逐个卸载,或直接删除配置目录:

```bash
rm -rf ~/.claude/agents/*
rm -rf ~/.claude/commands/*
```

### 插件安装后不生效?

重启 Claude Code 以使配置生效。

### 如何分享插件给团队?

方法 1: 导出配置文件
```bash
cpm export --output=team-plugins.json
# 分享 team-plugins.json
cpm import team-plugins.json --scope=project
```

方法 2: 创建插件包并提交到 Git 仓库

## 开发

```bash
# 克隆仓库
git clone https://github.com/your-username/claude-plugin-manager.git
cd claude-plugin-manager

# 安装依赖
npm install

# 构建
npm run build

# 开发模式
npm run dev
```

## 许可

MIT License

## 贡献

欢迎提交 Issue 和 Pull Request!

## 相关链接

- [Claude Code 官方文档](https://docs.claude.com/claude-code)
- [Agent 配置文档](https://docs.claude.com/claude-code/guides/agents)
- [Command 配置文档](https://docs.claude.com/claude-code/guides/commands)