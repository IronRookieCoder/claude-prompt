import * as fs from 'fs-extra';
import * as path from 'path';
import { Scope } from '../types';
import { AgentManager } from '../config/agent';
import { CommandManager } from '../config/command';
import { PromptManager } from '../config/prompt';
import { Logger } from '../utils/logger';

export async function exportCommand(options: {
  output?: string;
  scope?: string;
  format?: string;
  includePrompts?: boolean;
}): Promise<void> {
  const scope = (options.scope as Scope) || 'all';
  const format = options.format || 'json';
  const includePrompts = options.includePrompts || false;
  const output = options.output || `cpm-export.${format}`;

  if (scope !== 'user' && scope !== 'project' && scope !== 'all') {
    Logger.error('scope参数必须是 user, project 或 all');
    process.exit(1);
  }

  const scopes: Scope[] = scope === 'all' ? ['user', 'project'] : [scope];
  const exportData: any = {
    version: '1.0.0',
    agents: [],
    commands: [],
    prompts: [],
  };

  for (const s of scopes) {
    const agents = await AgentManager.listAgents(s);
    const commands = await CommandManager.listCommands(s);

    for (const agent of agents) {
      exportData.agents.push({
        ...agent,
        scope: s,
      });
    }

    for (const command of commands) {
      exportData.commands.push({
        ...command,
        scope: s,
      });
    }

    // 导出 prompts (CLAUDE.md 和 CLAUDE.local.md)
    if (includePrompts) {
      try {
        const promptList = await PromptManager.listPrompts(s);
        for (const prompt of promptList) {
          if (prompt.exists) {
            const isLocal = prompt.name === 'CLAUDE.local.md';
            const content = await PromptManager.viewPrompt(s, isLocal);
            exportData.prompts.push({
              name: prompt.name,
              scope: s,
              content: content,
            });
          }
        }
      } catch (error) {
        // 如果读取失败，继续处理其他文件
      }
    }
  }

  if (format === 'json') {
    await fs.writeFile(output, JSON.stringify(exportData, null, 2), 'utf-8');
    Logger.success(`配置已导出到: ${output}`);
    Logger.info(`导出统计: ${exportData.agents.length} agents, ${exportData.commands.length} commands${includePrompts ? `, ${exportData.prompts.length} prompts` : ''}`);
  } else if (format === 'zip') {
    Logger.warn('ZIP格式导出暂未实现');
  } else {
    Logger.error('不支持的格式,请使用 json 或 zip');
    process.exit(1);
  }
}

/**
 * 导出单个 prompt 文件
 */
export async function exportPromptCommand(options: {
  output?: string;
  scope?: string;
  local?: boolean;
}): Promise<void> {
  const scope = (options.scope as Scope) || 'user';
  const local = options.local || false;
  const fileName = local ? 'CLAUDE.local.md' : 'CLAUDE.md';
  const output = options.output || fileName;

  if (scope !== 'user' && scope !== 'project') {
    Logger.error('scope参数必须是 user 或 project');
    process.exit(1);
  }

  try {
    await PromptManager.exportPrompt(scope, output, local);
    Logger.success(`${fileName} 已导出到: ${output}`);
  } catch (error) {
    Logger.error((error as Error).message);
    process.exit(1);
  }
}