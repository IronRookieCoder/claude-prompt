import express from 'express';
import * as path from 'path';
import * as fs from 'fs-extra';
import { AgentManager } from '../config/agent';
import { CommandManager } from '../config/command';
import { PromptManager } from '../config/prompt';
import { PathsConfig } from '../config/paths';
import { Logger } from '../utils/logger';
import { Scope } from '../types';

/**
 * 尝试在指定端口启动服务器,如果端口被占用则自动尝试下一个端口
 */
async function startServer(
  app: express.Application,
  startPort: number,
  maxAttempts: number = 10
): Promise<number> {
  let currentPort = startPort;

  for (let i = 0; i < maxAttempts; i++) {
    try {
      await new Promise<void>((resolve, reject) => {
        const server = app
          .listen(currentPort, () => {
            resolve();
          })
          .on('error', (err: NodeJS.ErrnoException) => {
            if (err.code === 'EADDRINUSE') {
              reject(err);
            } else {
              reject(err);
            }
          });
      });

      return currentPort;
    } catch (err: any) {
      if (err.code === 'EADDRINUSE') {
        Logger.warn(`端口 ${currentPort} 已被占用,尝试端口 ${currentPort + 1}...`);
        currentPort++;
      } else {
        throw err;
      }
    }
  }

  throw new Error(
    `无法启动服务器: 端口 ${startPort}-${startPort + maxAttempts - 1} 均已被占用`
  );
}

export async function serveCommand(options: { port?: number }): Promise<void> {
  const requestedPort = options.port || 3000;
  const app = express();

  app.use(express.json());
  app.use(express.static(path.join(__dirname, '..', 'web')));

  // API路由
  app.get('/api/agents', async (req, res) => {
    try {
      const scope = (req.query.scope as Scope) || 'user';
      const agents = await AgentManager.listAgents(scope);
      res.json({ success: true, data: agents });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  app.get('/api/agents/:name', async (req, res) => {
    try {
      const { name } = req.params;
      const scope = (req.query.scope as Scope) || 'user';
      const agent = await AgentManager.getAgent(name, scope);
      res.json({ success: true, data: agent });
    } catch (error: any) {
      res.status(404).json({ success: false, error: error.message });
    }
  });

  app.get('/api/commands', async (req, res) => {
    try {
      const scope = (req.query.scope as Scope) || 'user';
      const commands = await CommandManager.listCommands(scope);
      res.json({ success: true, data: commands });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  app.get('/api/commands/:name', async (req, res) => {
    try {
      const { name } = req.params;
      const scope = (req.query.scope as Scope) || 'user';
      const command = await CommandManager.getCommand(name, scope);
      res.json({ success: true, data: command });
    } catch (error: any) {
      res.status(404).json({ success: false, error: error.message });
    }
  });

  // Custom Prompts API
  app.get('/api/prompts', async (req, res) => {
    try {
      const scope = (req.query.scope as Scope) || 'user';
      const prompts = await PromptManager.listCustomPrompts(scope);
      res.json({ success: true, data: prompts });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  app.get('/api/prompts/:name', async (req, res) => {
    try {
      const { name } = req.params;
      const scope = (req.query.scope as Scope) || 'user';
      const prompt = await PromptManager.getCustomPrompt(name, scope);
      res.json({ success: true, data: prompt });
    } catch (error: any) {
      res.status(404).json({ success: false, error: error.message });
    }
  });

  app.post('/api/prompts', async (req, res) => {
    try {
      const { name, config } = req.body;

      // 验证输入
      if (!name || !config) {
        return res.status(400).json({
          success: false,
          error: '缺少必需参数: name 和 config'
        });
      }

      if (!config.name || !config.content) {
        return res.status(400).json({
          success: false,
          error: 'config 必须包含 name 和 content 字段'
        });
      }

      const scope = (req.body.scope as Scope) || 'user';

      // 验证 scope
      if (scope !== 'user' && scope !== 'project') {
        return res.status(400).json({
          success: false,
          error: 'scope 必须是 user 或 project'
        });
      }

      // 检查是否存在,决定使用创建还是更新
      const targetDir = PathsConfig.getPromptPath(scope);
      const targetPath = path.join(targetDir, `${name}.md`);
      const exists = await fs.pathExists(targetPath);

      if (exists) {
        await PromptManager.updateCustomPrompt(name, config, scope);
      } else {
        // 新建时需要先确保目录存在,然后写入文件
        await PathsConfig.ensureDir(targetDir);
        const content = PromptManager.formatPromptToMarkdown(config);
        await fs.writeFile(targetPath, content, 'utf-8');
      }

      res.json({ success: true, message: 'Prompt已保存' });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  app.delete('/api/prompts/:name', async (req, res) => {
    try {
      const { name } = req.params;

      if (!name) {
        return res.status(400).json({
          success: false,
          error: '缺少必需参数: name'
        });
      }

      const scope = (req.query.scope as Scope) || 'user';

      // 验证 scope
      if (scope !== 'user' && scope !== 'project') {
        return res.status(400).json({
          success: false,
          error: 'scope 必须是 user 或 project'
        });
      }

      await PromptManager.uninstallCustomPrompt(name, scope);
      res.json({ success: true, message: 'Prompt已删除' });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // CLAUDE.md API
  app.get('/api/claude-md', async (req, res) => {
    try {
      const scope = (req.query.scope as Scope) || 'user';
      const local = req.query.local === 'true';
      const exists = await PromptManager.promptExists(scope, local);
      let content = '';

      if (exists) {
        content = await PromptManager.viewPrompt(scope, local);
      }

      res.json({ success: true, data: { content, exists } });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  app.post('/api/claude-md', async (req, res) => {
    try {
      const { content } = req.body;

      // 验证输入
      if (content === undefined || content === null) {
        return res.status(400).json({
          success: false,
          error: '缺少必需参数: content'
        });
      }

      const scope = (req.body.scope as Scope) || 'user';

      // 验证 scope
      if (scope !== 'user' && scope !== 'project') {
        return res.status(400).json({
          success: false,
          error: 'scope 必须是 user 或 project'
        });
      }

      const local = req.body.local === true;
      await PromptManager.writePrompt(scope, content, local);
      res.json({ success: true, message: 'CLAUDE.md已保存' });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  app.get('/api/claude-md/list', async (req, res) => {
    try {
      const scope = (req.query.scope as Scope) || 'user';
      const prompts = await PromptManager.listPrompts(scope);
      res.json({ success: true, data: prompts });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  try {
    const actualPort = await startServer(app, requestedPort);

    if (actualPort !== requestedPort) {
      Logger.info(
        `注意: 请求的端口 ${requestedPort} 已被占用,已使用端口 ${actualPort}`
      );
    }

    Logger.success(`Web界面已启动: http://localhost:${actualPort}`);
    Logger.info('按 Ctrl+C 停止服务');
  } catch (error: any) {
    Logger.error(`启动Web服务失败: ${error.message}`);
    process.exit(1);
  }
}