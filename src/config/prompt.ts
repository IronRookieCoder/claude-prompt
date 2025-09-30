import * as fs from 'fs-extra';
import * as path from 'path';
import matter from 'gray-matter';
import { Scope, PromptConfig } from '../types';
import { PathsConfig } from './paths';

export class PromptManager {
  /**
   * 获取 CLAUDE.md 文件路径
   */
  static getPromptPath(scope: Scope): string {
    if (scope === 'user') {
      return path.join(PathsConfig.getUserHome(), '.claude', 'CLAUDE.md');
    } else if (scope === 'project') {
      return path.join(process.cwd(), 'CLAUDE.md');
    }
    throw new Error('scope 必须是 user 或 project');
  }

  /**
   * 获取 CLAUDE.local.md 文件路径
   */
  static getLocalPromptPath(scope: Scope): string {
    if (scope === 'user') {
      return path.join(PathsConfig.getUserHome(), '.claude', 'CLAUDE.local.md');
    } else if (scope === 'project') {
      return path.join(process.cwd(), 'CLAUDE.local.md');
    }
    throw new Error('scope 必须是 user 或 project');
  }

  /**
   * 检查 CLAUDE.md 是否存在
   */
  static async promptExists(scope: Scope, local: boolean = false): Promise<boolean> {
    const filePath = local ? this.getLocalPromptPath(scope) : this.getPromptPath(scope);
    return await fs.pathExists(filePath);
  }

  /**
   * 查看 CLAUDE.md 内容
   */
  static async viewPrompt(scope: Scope, local: boolean = false): Promise<string> {
    const filePath = local ? this.getLocalPromptPath(scope) : this.getPromptPath(scope);

    if (!(await fs.pathExists(filePath))) {
      throw new Error(
        `${local ? 'CLAUDE.local.md' : 'CLAUDE.md'} 在${scope}级别不存在`
      );
    }

    return await fs.readFile(filePath, 'utf-8');
  }

  /**
   * 导出 CLAUDE.md 到指定路径
   */
  static async exportPrompt(
    scope: Scope,
    outputPath: string,
    local: boolean = false
  ): Promise<void> {
    const content = await this.viewPrompt(scope, local);
    await fs.writeFile(outputPath, content, 'utf-8');
  }

  /**
   * 导出所有 prompt 文件（CLAUDE.md 和 CLAUDE.local.md）
   */
  static async exportAllPrompts(scope: Scope, outputDir: string): Promise<void> {
    await PathsConfig.ensureDir(outputDir);

    const exports: Array<{ filename: string; local: boolean }> = [
      { filename: 'CLAUDE.md', local: false },
      { filename: 'CLAUDE.local.md', local: true },
    ];

    const results: string[] = [];

    for (const { filename, local } of exports) {
      try {
        if (await this.promptExists(scope, local)) {
          const content = await this.viewPrompt(scope, local);
          const outputPath = path.join(outputDir, filename);
          await fs.writeFile(outputPath, content, 'utf-8');
          results.push(filename);
        }
      } catch (error) {
        // 忽略不存在的文件
      }
    }

    if (results.length === 0) {
      throw new Error(`${scope}级别没有找到任何 CLAUDE.md 文件`);
    }
  }

  /**
   * 创建或更新 CLAUDE.md
   */
  static async writePrompt(
    scope: Scope,
    content: string,
    local: boolean = false
  ): Promise<void> {
    const filePath = local ? this.getLocalPromptPath(scope) : this.getPromptPath(scope);
    const dir = path.dirname(filePath);
    await PathsConfig.ensureDir(dir);
    await fs.writeFile(filePath, content, 'utf-8');
  }

  /**
   * 获取所有可用的 prompt 信息
   */
  static async listPrompts(scope: Scope): Promise<
    Array<{
      name: string;
      path: string;
      exists: boolean;
      size?: number;
    }>
  > {
    const prompts = [
      {
        name: 'CLAUDE.md',
        path: this.getPromptPath(scope),
        local: false,
      },
      {
        name: 'CLAUDE.local.md',
        path: this.getLocalPromptPath(scope),
        local: true,
      },
    ];

    const results = await Promise.all(
      prompts.map(async (prompt) => {
        const exists = await fs.pathExists(prompt.path);
        let size: number | undefined;

        if (exists) {
          const stats = await fs.stat(prompt.path);
          size = stats.size;
        }

        return {
          name: prompt.name,
          path: prompt.path,
          exists,
          size,
        };
      })
    );

    return results;
  }

  // ===== 以下是 .claude/prompts/ 目录中自定义 prompt 文件的管理方法 =====

  /**
   * 解析 Prompt 配置文件
   */
  static async parsePromptFile(filePath: string): Promise<PromptConfig> {
    const content = await fs.readFile(filePath, 'utf-8');
    const { data, content: markdownContent } = matter(content);

    return {
      name: data.name || path.basename(filePath, '.md'),
      description: data.description,
      category: data.category,
      tags: data.tags,
      content: markdownContent.trim(),
    };
  }

  /**
   * 验证 Prompt 配置
   */
  static validatePromptConfig(config: PromptConfig): boolean {
    if (!config.name) {
      throw new Error('Prompt配置必须包含name字段');
    }
    return true;
  }

  /**
   * 格式化 Prompt 为 Markdown 文件内容
   */
  static formatPromptToMarkdown(config: PromptConfig): string {
    const frontmatter: any = {
      name: config.name,
    };

    if (config.description) {
      frontmatter.description = config.description;
    }
    if (config.category) {
      frontmatter.category = config.category;
    }
    if (config.tags && config.tags.length > 0) {
      frontmatter.tags = config.tags;
    }

    return matter.stringify(config.content, frontmatter);
  }

  /**
   * 安装自定义 Prompt
   */
  static async installCustomPrompt(
    name: string,
    sourceFilePath: string,
    scope: Scope,
    force: boolean = false
  ): Promise<void> {
    const config = await this.parsePromptFile(sourceFilePath);
    this.validatePromptConfig(config);

    const targetDir = PathsConfig.getPromptPath(scope);
    await PathsConfig.ensureDir(targetDir);

    const targetPath = path.join(targetDir, `${name}.md`);

    // 冲突检测
    if (!force && (await fs.pathExists(targetPath))) {
      throw new Error(
        `Prompt "${name}" 已存在于${scope}级别,使用 --force 强制覆盖`
      );
    }

    const content = this.formatPromptToMarkdown(config);
    await fs.writeFile(targetPath, content, 'utf-8');
  }

  /**
   * 卸载自定义 Prompt
   */
  static async uninstallCustomPrompt(name: string, scope: Scope): Promise<void> {
    const targetDir = PathsConfig.getPromptPath(scope);
    const targetPath = path.join(targetDir, `${name}.md`);

    if (await fs.pathExists(targetPath)) {
      await fs.remove(targetPath);
    } else {
      throw new Error(`Prompt "${name}" 在${scope}级别不存在`);
    }
  }

  /**
   * 列出所有自定义 Prompts
   */
  static async listCustomPrompts(scope: Scope): Promise<PromptConfig[]> {
    const targetDir = PathsConfig.getPromptPath(scope);

    if (!(await fs.pathExists(targetDir))) {
      return [];
    }

    const files = await fs.readdir(targetDir);
    const mdFiles = files.filter((f) => f.endsWith('.md'));

    // 并发读取所有文件
    const prompts = await Promise.all(
      mdFiles.map(async (file) => {
        const filePath = path.join(targetDir, file);
        return this.parsePromptFile(filePath);
      })
    );

    return prompts;
  }

  /**
   * 获取单个自定义 Prompt
   */
  static async getCustomPrompt(name: string, scope: Scope): Promise<PromptConfig> {
    const targetDir = PathsConfig.getPromptPath(scope);
    const targetPath = path.join(targetDir, `${name}.md`);

    if (!(await fs.pathExists(targetPath))) {
      throw new Error(`Prompt "${name}" 在${scope}级别不存在`);
    }

    return this.parsePromptFile(targetPath);
  }

  /**
   * 更新自定义 Prompt
   */
  static async updateCustomPrompt(
    name: string,
    config: PromptConfig,
    scope: Scope
  ): Promise<void> {
    this.validatePromptConfig(config);

    const targetDir = PathsConfig.getPromptPath(scope);
    const targetPath = path.join(targetDir, `${name}.md`);

    if (!(await fs.pathExists(targetPath))) {
      throw new Error(`Prompt "${name}" 在${scope}级别不存在`);
    }

    const content = this.formatPromptToMarkdown(config);
    await fs.writeFile(targetPath, content, 'utf-8');
  }

  /**
   * 查看自定义 Prompt (以原始 Markdown 格式返回)
   */
  static async viewCustomPrompt(name: string, scope: Scope): Promise<string> {
    const targetDir = PathsConfig.getPromptPath(scope);
    const targetPath = path.join(targetDir, `${name}.md`);

    if (!(await fs.pathExists(targetPath))) {
      throw new Error(`Prompt "${name}" 在${scope}级别不存在`);
    }

    return await fs.readFile(targetPath, 'utf-8');
  }

  /**
   * 导出自定义 Prompt 配置到指定路径
   */
  static async exportCustomPrompt(
    name: string,
    scope: Scope,
    outputPath: string
  ): Promise<void> {
    const content = await this.viewCustomPrompt(name, scope);
    await fs.writeFile(outputPath, content, 'utf-8');
  }

  /**
   * 批量导出自定义 Prompts 到指定目录
   */
  static async exportCustomPrompts(
    scope: Scope,
    outputDir: string,
    names?: string[]
  ): Promise<void> {
    await PathsConfig.ensureDir(outputDir);

    const prompts = await this.listCustomPrompts(scope);
    const filteredPrompts = names
      ? prompts.filter((prompt) => names.includes(prompt.name))
      : prompts;

    await Promise.all(
      filteredPrompts.map(async (prompt) => {
        const outputPath = path.join(outputDir, `${prompt.name}.md`);
        const content = this.formatPromptToMarkdown(prompt);
        await fs.writeFile(outputPath, content, 'utf-8');
      })
    );
  }
}