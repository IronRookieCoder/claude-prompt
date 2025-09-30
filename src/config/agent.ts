import * as fs from 'fs-extra';
import * as path from 'path';
import matter from 'gray-matter';
import { AgentConfig, Scope } from '../types';
import { PathsConfig } from './paths';

export class AgentManager {
  /**
   * 解析Agent配置文件
   */
  static async parseAgentFile(filePath: string): Promise<AgentConfig> {
    const content = await fs.readFile(filePath, 'utf-8');
    const { data, content: markdownContent } = matter(content);

    return {
      name: data.name || path.basename(filePath, '.md'),
      description: data.description || '',
      tools: data.tools || '',
      model: data.model || 'inherit',
      content: markdownContent.trim(),
    };
  }

  /**
   * 验证Agent配置
   */
  static validateAgentConfig(config: AgentConfig): boolean {
    if (!config.name || !config.description) {
      throw new Error('Agent配置必须包含name和description字段');
    }
    return true;
  }

  /**
   * 格式化Agent为Markdown文件内容
   */
  static formatAgentToMarkdown(config: AgentConfig): string {
    const frontmatter = {
      name: config.name,
      description: config.description,
      tools: config.tools,
      model: config.model,
    };

    return matter.stringify(config.content, frontmatter);
  }

  /**
   * 安装Agent
   */
  static async installAgent(
    name: string,
    sourceFilePath: string,
    scope: Scope,
    force: boolean = false
  ): Promise<void> {
    const config = await this.parseAgentFile(sourceFilePath);
    this.validateAgentConfig(config);

    const targetDir = PathsConfig.getAgentPath(scope);
    await PathsConfig.ensureDir(targetDir);

    const targetPath = path.join(targetDir, `${name}.md`);

    // 冲突检测
    if (!force && (await fs.pathExists(targetPath))) {
      throw new Error(
        `Agent "${name}" 已存在于${scope}级别,使用 --force 强制覆盖`
      );
    }

    const content = this.formatAgentToMarkdown(config);
    await fs.writeFile(targetPath, content, 'utf-8');
  }

  /**
   * 卸载Agent
   */
  static async uninstallAgent(name: string, scope: Scope): Promise<void> {
    const targetDir = PathsConfig.getAgentPath(scope);
    const targetPath = path.join(targetDir, `${name}.md`);

    if (await fs.pathExists(targetPath)) {
      await fs.remove(targetPath);
    } else {
      throw new Error(`Agent "${name}" 在${scope}级别不存在`);
    }
  }

  /**
   * 列出所有Agents
   */
  static async listAgents(scope: Scope): Promise<AgentConfig[]> {
    const targetDir = PathsConfig.getAgentPath(scope);

    if (!(await fs.pathExists(targetDir))) {
      return [];
    }

    const files = await fs.readdir(targetDir);
    const mdFiles = files.filter((f) => f.endsWith('.md'));

    // 并发读取所有文件
    const agents = await Promise.all(
      mdFiles.map(async (file) => {
        const filePath = path.join(targetDir, file);
        return this.parseAgentFile(filePath);
      })
    );

    return agents;
  }

  /**
   * 获取单个Agent
   */
  static async getAgent(name: string, scope: Scope): Promise<AgentConfig> {
    const targetDir = PathsConfig.getAgentPath(scope);
    const targetPath = path.join(targetDir, `${name}.md`);

    if (!(await fs.pathExists(targetPath))) {
      throw new Error(`Agent "${name}" 在${scope}级别不存在`);
    }

    return this.parseAgentFile(targetPath);
  }

  /**
   * 更新Agent
   */
  static async updateAgent(
    name: string,
    config: AgentConfig,
    scope: Scope
  ): Promise<void> {
    this.validateAgentConfig(config);

    const targetDir = PathsConfig.getAgentPath(scope);
    const targetPath = path.join(targetDir, `${name}.md`);

    if (!(await fs.pathExists(targetPath))) {
      throw new Error(`Agent "${name}" 在${scope}级别不存在`);
    }

    const content = this.formatAgentToMarkdown(config);
    await fs.writeFile(targetPath, content, 'utf-8');
  }

  /**
   * 查看Agent配置(以原始Markdown格式返回)
   */
  static async viewAgent(name: string, scope: Scope): Promise<string> {
    const targetDir = PathsConfig.getAgentPath(scope);
    const targetPath = path.join(targetDir, `${name}.md`);

    if (!(await fs.pathExists(targetPath))) {
      throw new Error(`Agent "${name}" 在${scope}级别不存在`);
    }

    return await fs.readFile(targetPath, 'utf-8');
  }

  /**
   * 导出Agent配置到指定路径
   */
  static async exportAgent(
    name: string,
    scope: Scope,
    outputPath: string
  ): Promise<void> {
    const content = await this.viewAgent(name, scope);
    await fs.writeFile(outputPath, content, 'utf-8');
  }

  /**
   * 批量导出Agents到指定目录
   */
  static async exportAgents(
    scope: Scope,
    outputDir: string,
    names?: string[]
  ): Promise<void> {
    await PathsConfig.ensureDir(outputDir);

    const agents = await this.listAgents(scope);
    const filteredAgents = names
      ? agents.filter((agent) => names.includes(agent.name))
      : agents;

    await Promise.all(
      filteredAgents.map(async (agent) => {
        const outputPath = path.join(outputDir, `${agent.name}.md`);
        const content = this.formatAgentToMarkdown(agent);
        await fs.writeFile(outputPath, content, 'utf-8');
      })
    );
  }
}