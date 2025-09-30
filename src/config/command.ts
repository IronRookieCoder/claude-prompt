import * as fs from 'fs-extra';
import * as path from 'path';
import matter from 'gray-matter';
import { CommandConfig, Scope } from '../types';
import { PathsConfig } from './paths';

export class CommandManager {
  /**
   * 解析Command配置文件
   */
  static async parseCommandFile(filePath: string): Promise<CommandConfig> {
    const content = await fs.readFile(filePath, 'utf-8');
    const { data, content: markdownContent } = matter(content);

    return {
      name: data.name || path.basename(filePath, '.md'),
      description: data.description || '',
      'allowed-tools': data['allowed-tools'],
      'argument-hint': data['argument-hint'],
      model: data.model,
      content: markdownContent.trim(),
    };
  }

  /**
   * 验证Command配置
   */
  static validateCommandConfig(config: CommandConfig): boolean {
    if (!config.name || !config.description) {
      throw new Error('Command配置必须包含name和description字段');
    }
    return true;
  }

  /**
   * 格式化Command为Markdown文件内容
   */
  static formatCommandToMarkdown(config: CommandConfig): string {
    const frontmatter: any = {
      description: config.description,
    };

    if (config['allowed-tools']) {
      frontmatter['allowed-tools'] = config['allowed-tools'];
    }
    if (config['argument-hint']) {
      frontmatter['argument-hint'] = config['argument-hint'];
    }
    if (config.model) {
      frontmatter.model = config.model;
    }

    return matter.stringify(config.content, frontmatter);
  }

  /**
   * 安装Command
   */
  static async installCommand(
    name: string,
    sourceFilePath: string,
    scope: Scope,
    force: boolean = false
  ): Promise<void> {
    const config = await this.parseCommandFile(sourceFilePath);
    this.validateCommandConfig(config);

    const targetDir = PathsConfig.getCommandPath(scope);
    await PathsConfig.ensureDir(targetDir);

    const targetPath = path.join(targetDir, `${name}.md`);

    // 冲突检测
    if (!force && (await fs.pathExists(targetPath))) {
      throw new Error(
        `Command "${name}" 已存在于${scope}级别,使用 --force 强制覆盖`
      );
    }

    const content = this.formatCommandToMarkdown(config);
    await fs.writeFile(targetPath, content, 'utf-8');
  }

  /**
   * 卸载Command
   */
  static async uninstallCommand(name: string, scope: Scope): Promise<void> {
    const targetDir = PathsConfig.getCommandPath(scope);
    const targetPath = path.join(targetDir, `${name}.md`);

    if (await fs.pathExists(targetPath)) {
      await fs.remove(targetPath);
    } else {
      throw new Error(`Command "${name}" 在${scope}级别不存在`);
    }
  }

  /**
   * 列出所有Commands
   */
  static async listCommands(scope: Scope): Promise<CommandConfig[]> {
    const targetDir = PathsConfig.getCommandPath(scope);

    if (!(await fs.pathExists(targetDir))) {
      return [];
    }

    const files = await fs.readdir(targetDir);
    const mdFiles = files.filter((f) => f.endsWith('.md'));

    // 并发读取所有文件
    const commands = await Promise.all(
      mdFiles.map(async (file) => {
        const filePath = path.join(targetDir, file);
        return this.parseCommandFile(filePath);
      })
    );

    return commands;
  }

  /**
   * 获取单个Command
   */
  static async getCommand(name: string, scope: Scope): Promise<CommandConfig> {
    const targetDir = PathsConfig.getCommandPath(scope);
    const targetPath = path.join(targetDir, `${name}.md`);

    if (!(await fs.pathExists(targetPath))) {
      throw new Error(`Command "${name}" 在${scope}级别不存在`);
    }

    return this.parseCommandFile(targetPath);
  }

  /**
   * 更新Command
   */
  static async updateCommand(
    name: string,
    config: CommandConfig,
    scope: Scope
  ): Promise<void> {
    this.validateCommandConfig(config);

    const targetDir = PathsConfig.getCommandPath(scope);
    const targetPath = path.join(targetDir, `${name}.md`);

    if (!(await fs.pathExists(targetPath))) {
      throw new Error(`Command "${name}" 在${scope}级别不存在`);
    }

    const content = this.formatCommandToMarkdown(config);
    await fs.writeFile(targetPath, content, 'utf-8');
  }

  /**
   * 查看Command配置(以原始Markdown格式返回)
   */
  static async viewCommand(name: string, scope: Scope): Promise<string> {
    const targetDir = PathsConfig.getCommandPath(scope);
    const targetPath = path.join(targetDir, `${name}.md`);

    if (!(await fs.pathExists(targetPath))) {
      throw new Error(`Command "${name}" 在${scope}级别不存在`);
    }

    return await fs.readFile(targetPath, 'utf-8');
  }

  /**
   * 导出Command配置到指定路径
   */
  static async exportCommand(
    name: string,
    scope: Scope,
    outputPath: string
  ): Promise<void> {
    const content = await this.viewCommand(name, scope);
    await fs.writeFile(outputPath, content, 'utf-8');
  }

  /**
   * 批量导出Commands到指定目录
   */
  static async exportCommands(
    scope: Scope,
    outputDir: string,
    names?: string[]
  ): Promise<void> {
    await PathsConfig.ensureDir(outputDir);

    const commands = await this.listCommands(scope);
    const filteredCommands = names
      ? commands.filter((command) => names.includes(command.name))
      : commands;

    await Promise.all(
      filteredCommands.map(async (command) => {
        const outputPath = path.join(outputDir, `${command.name}.md`);
        const content = this.formatCommandToMarkdown(command);
        await fs.writeFile(outputPath, content, 'utf-8');
      })
    );
  }
}