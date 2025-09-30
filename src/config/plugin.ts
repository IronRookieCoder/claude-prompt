import * as fs from 'fs-extra';
import * as path from 'path';
import { PluginManifest, Scope } from '../types';
import { AgentManager } from './agent';
import { CommandManager } from './command';
import { PathsConfig } from './paths';

export class PluginManager {
  /**
   * 解析plugin.json
   */
  static async parsePluginJson(pluginPath: string): Promise<PluginManifest> {
    const manifestPath = path.join(pluginPath, 'plugin.json');

    if (!(await fs.pathExists(manifestPath))) {
      throw new Error('插件目录中未找到plugin.json文件');
    }

    const content = await fs.readFile(manifestPath, 'utf-8');
    return JSON.parse(content);
  }

  /**
   * 验证插件包结构
   */
  static async validatePlugin(pluginPath: string): Promise<boolean> {
    const manifest = await this.parsePluginJson(pluginPath);

    if (!manifest.name || !manifest.version) {
      throw new Error('plugin.json必须包含name和version字段');
    }

    // 并发验证agents文件存在
    if (manifest.agents) {
      await Promise.all(
        manifest.agents.map(async (agent) => {
          const agentPath = path.join(pluginPath, agent.file);
          if (!(await fs.pathExists(agentPath))) {
            throw new Error(`Agent文件不存在: ${agent.file}`);
          }
        })
      );
    }

    // 并发验证commands文件存在
    if (manifest.commands) {
      await Promise.all(
        manifest.commands.map(async (command) => {
          const commandPath = path.join(pluginPath, command.file);
          if (!(await fs.pathExists(commandPath))) {
            throw new Error(`Command文件不存在: ${command.file}`);
          }
        })
      );
    }

    return true;
  }

  /**
   * 安装插件包
   */
  static async installPlugin(
    pluginPath: string,
    scope: Scope,
    force: boolean = false
  ): Promise<void> {
    await this.validatePlugin(pluginPath);
    const manifest = await this.parsePluginJson(pluginPath);

    // 安装agents
    if (manifest.agents) {
      for (const agent of manifest.agents) {
        const agentPath = path.join(pluginPath, agent.file);
        await AgentManager.installAgent(agent.name, agentPath, scope, force);
      }
    }

    // 安装commands
    if (manifest.commands) {
      for (const command of manifest.commands) {
        const commandPath = path.join(pluginPath, command.file);
        await CommandManager.installCommand(
          command.name,
          commandPath,
          scope,
          force
        );
      }
    }
  }

  /**
   * 卸载插件包
   */
  static async uninstallPlugin(pluginName: string, scope: Scope): Promise<void> {
    // 注意: 这里需要知道插件包含哪些agents和commands
    // 简化实现: 假设通过名称匹配来卸载
    throw new Error('插件卸载功能待实现');
  }

  /**
   * 列出已安装插件
   */
  static async listInstalledPlugins(scope: Scope): Promise<string[]> {
    const agents = await AgentManager.listAgents(scope);
    const commands = await CommandManager.listCommands(scope);

    const items = [
      ...agents.map((a) => `agent:${a.name}`),
      ...commands.map((c) => `command:${c.name}`),
    ];

    return items;
  }

  /**
   * 获取内置插件列表
   */
  static async listBuiltinPlugins(): Promise<{ agents: string[]; commands: string[] }> {
    const agentsPath = PathsConfig.getBuiltinAgentsPath();
    const commandsPath = PathsConfig.getBuiltinCommandsPath();

    const agents: string[] = [];
    const commands: string[] = [];

    if (await fs.pathExists(agentsPath)) {
      const files = await fs.readdir(agentsPath);
      agents.push(...files.filter((f) => f.endsWith('.md')).map((f) => path.basename(f, '.md')));
    }

    if (await fs.pathExists(commandsPath)) {
      const files = await fs.readdir(commandsPath);
      commands.push(...files.filter((f) => f.endsWith('.md')).map((f) => path.basename(f, '.md')));
    }

    return { agents, commands };
  }
}