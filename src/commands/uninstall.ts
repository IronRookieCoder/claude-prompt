import * as path from 'path';
import * as fs from 'fs-extra';
import { Scope } from '../types';
import { AgentManager } from '../config/agent';
import { CommandManager } from '../config/command';
import { PromptManager } from '../config/prompt';
import { PathsConfig } from '../config/paths';
import { Logger } from '../utils/logger';

export async function uninstallCommand(
  names: string[],
  options: { scope?: string }
): Promise<void> {
  const scope: Scope = (options.scope as Scope) || 'user';

  if (scope !== 'user' && scope !== 'project') {
    Logger.error('scope参数必须是 user 或 project');
    process.exit(1);
  }

  for (const name of names) {
    try {
      await uninstallSingle(name, scope);
    } catch (error: any) {
      Logger.error(`卸载 "${name}" 失败: ${error.message}`);
    }
  }
}

async function uninstallSingle(name: string, scope: Scope): Promise<void> {
  const agentPath = path.join(PathsConfig.getAgentPath(scope), `${name}.md`);
  const commandPath = path.join(PathsConfig.getCommandPath(scope), `${name}.md`);
  const promptPath = path.join(PathsConfig.getPromptPath(scope), `${name}.md`);

  if (await fs.pathExists(agentPath)) {
    Logger.info(`正在卸载Agent: ${name}`);
    await AgentManager.uninstallAgent(name, scope);
    Logger.success(`Agent "${name}" 已卸载 (scope: ${scope})`);
  } else if (await fs.pathExists(commandPath)) {
    Logger.info(`正在卸载Command: ${name}`);
    await CommandManager.uninstallCommand(name, scope);
    Logger.success(`Command "${name}" 已卸载 (scope: ${scope})`);
  } else if (await fs.pathExists(promptPath)) {
    Logger.info(`正在卸载Prompt: ${name}`);
    await PromptManager.uninstallCustomPrompt(name, scope);
    Logger.success(`Prompt "${name}" 已卸载 (scope: ${scope})`);
  } else {
    throw new Error(`"${name}" 在${scope}级别不存在`);
  }
}