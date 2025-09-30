export type Scope = 'user' | 'project' | 'all';
export type ConfigScope = 'user' | 'project';

export interface AgentConfig {
  name: string;
  description: string;
  tools: string;
  model: string;
  content: string;
}

export interface CommandConfig {
  name: string;
  description: string;
  'allowed-tools'?: string;
  'argument-hint'?: string;
  model?: string;
  content: string;
}

export interface PluginManifest {
  name: string;
  version: string;
  description: string;
  author: string;
  agents?: Array<{
    name: string;
    file: string;
  }>;
  commands?: Array<{
    name: string;
    file: string;
  }>;
}

export interface PromptConfig {
  name: string;
  description?: string;
  category?: string;
  tags?: string[];
  content: string;
}

export interface ListItem {
  name: string;
  type: 'agent' | 'command' | 'prompt';
  scope: Scope;
  path: string;
  description?: string;
}