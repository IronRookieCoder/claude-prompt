import * as path from 'path';
import * as os from 'os';
import * as fs from 'fs-extra';

export class PathsConfig {
  /**
   * 获取用户主目录
   */
  static getUserHome(): string {
    return os.homedir();
  }

  /**
   * 获取用户级Agent配置目录
   */
  static getUserAgentPath(): string {
    return path.join(this.getUserHome(), '.claude', 'agents');
  }

  /**
   * 获取用户级Command配置目录
   */
  static getUserCommandPath(): string {
    return path.join(this.getUserHome(), '.claude', 'commands');
  }

  /**
   * 获取项目级Agent配置目录
   */
  static getProjectAgentPath(): string {
    return path.join(process.cwd(), '.claude', 'agents');
  }

  /**
   * 获取项目级Command配置目录
   */
  static getProjectCommandPath(): string {
    return path.join(process.cwd(), '.claude', 'commands');
  }

  /**
   * 根据scope获取Agent路径
   */
  static getAgentPath(scope: 'user' | 'project' | 'all'): string {
    return scope === 'user' ? this.getUserAgentPath() : this.getProjectAgentPath();
  }

  /**
   * 根据scope获取Command路径
   */
  static getCommandPath(scope: 'user' | 'project' | 'all'): string {
    return scope === 'user' ? this.getUserCommandPath() : this.getProjectCommandPath();
  }

  /**
   * 确保目录存在
   */
  static async ensureDir(dirPath: string): Promise<void> {
    await fs.ensureDir(dirPath);
  }

  /**
   * 获取内置插件目录
   */
  static getBuiltinPluginsPath(): string {
    return path.join(__dirname, '..', 'plugins');
  }

  /**
   * 获取内置Agent目录
   */
  static getBuiltinAgentsPath(): string {
    return path.join(this.getBuiltinPluginsPath(), 'agents');
  }

  /**
   * 获取内置Command目录
   */
  static getBuiltinCommandsPath(): string {
    return path.join(this.getBuiltinPluginsPath(), 'commands');
  }

  /**
   * 获取用户级Prompt配置目录
   */
  static getUserPromptPath(): string {
    return path.join(this.getUserHome(), '.claude', 'prompts');
  }

  /**
   * 获取项目级Prompt配置目录
   */
  static getProjectPromptPath(): string {
    return path.join(process.cwd(), '.claude', 'prompts');
  }

  /**
   * 根据scope获取Prompt路径
   */
  static getPromptPath(scope: 'user' | 'project' | 'all'): string {
    return scope === 'user' ? this.getUserPromptPath() : this.getProjectPromptPath();
  }

  /**
   * 获取内置Prompt目录
   */
  static getBuiltinPromptsPath(): string {
    return path.join(this.getBuiltinPluginsPath(), 'prompts');
  }
}