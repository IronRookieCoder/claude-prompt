import * as path from 'path';
import * as fs from 'fs-extra';
import { Scope } from '../types';
import { AgentManager } from '../config/agent';
import { CommandManager } from '../config/command';
import { PromptManager } from '../config/prompt';
import { PluginManager } from '../config/plugin';
import { PathsConfig } from '../config/paths';
import { Logger } from '../utils/logger';

export async function installCommand(
  names: string[],
  options: { scope?: string; force?: boolean }
): Promise<void> {
  const scope: Scope = (options.scope as Scope) || 'user';
  const force = options.force || false;

  if (scope !== 'user' && scope !== 'project') {
    Logger.error('scope参数必须是 user 或 project');
    process.exit(1);
  }

  for (const name of names) {
    try {
      await installSingle(name, scope, force);
    } catch (error: any) {
      Logger.error(`安装 "${name}" 失败: ${error.message}`);
    }
  }
}

async function installSingle(
  name: string,
  scope: Scope,
  force: boolean
): Promise<void> {
  // 判断是本地路径还是内置插件
  if (await fs.pathExists(name)) {
    // 本地路径
    await installFromLocal(name, scope, force);
  } else {
    // 内置插件
    await installFromBuiltin(name, scope, force);
  }
}

async function installFromLocal(
  pluginPath: string,
  scope: Scope,
  force: boolean
): Promise<void> {
  const absPath = path.resolve(pluginPath);

  // 检查是否是插件包(含plugin.json)
  if (await fs.pathExists(path.join(absPath, 'plugin.json'))) {
    Logger.info(`正在安装插件包: ${pluginPath}`);
    await PluginManager.installPlugin(absPath, scope, force);
    Logger.success(`插件包安装成功 (scope: ${scope})`);
  } else if ((await fs.pathExists(absPath)) && absPath.endsWith('.md')) {
    // 单个md文件
    const basename = path.basename(absPath, '.md');
    Logger.info(`正在安装: ${basename}`);

    // 判断是agent还是command(简单通过内容判断)
    const content = await fs.readFile(absPath, 'utf-8');
    if (content.includes('tools:')) {
      await AgentManager.installAgent(basename, absPath, scope, force);
      Logger.success(`Agent "${basename}" 安装成功 (scope: ${scope})`);
    } else {
      await CommandManager.installCommand(basename, absPath, scope, force);
      Logger.success(`Command "${basename}" 安装成功 (scope: ${scope})`);
    }
  } else {
    throw new Error('无效的插件路径');
  }
}

async function installFromBuiltin(
  name: string,
  scope: Scope,
  force: boolean
): Promise<void> {
  const builtinAgentsPath = PathsConfig.getBuiltinAgentsPath();
  const builtinCommandsPath = PathsConfig.getBuiltinCommandsPath();
  const builtinPromptsPath = PathsConfig.getBuiltinPromptsPath();

  const agentPath = path.join(builtinAgentsPath, `${name}.md`);
  const commandPath = path.join(builtinCommandsPath, `${name}.md`);
  const promptPath = path.join(builtinPromptsPath, `${name}.md`);

  if (await fs.pathExists(agentPath)) {
    Logger.info(`正在安装内置Agent: ${name}`);
    await AgentManager.installAgent(name, agentPath, scope, force);
    Logger.success(`Agent "${name}" 安装成功 (scope: ${scope})`);
  } else if (await fs.pathExists(commandPath)) {
    Logger.info(`正在安装内置Command: ${name}`);
    await CommandManager.installCommand(name, commandPath, scope, force);
    Logger.success(`Command "${name}" 安装成功 (scope: ${scope})`);
  } else if (await fs.pathExists(promptPath)) {
    Logger.info(`正在安装内置Prompt: ${name}`);
    await PromptManager.installCustomPrompt(name, promptPath, scope, force);
    Logger.success(`Prompt "${name}" 安装成功 (scope: ${scope})`);
  } else {
    throw new Error(`内置插件 "${name}" 不存在`);
  }
}