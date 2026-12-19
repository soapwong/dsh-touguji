import type { TougujiDB } from './db.js';
import type { TougujiPluginConfig } from './types.js';
export interface ToolDefinition {
    name: string;
    description: string;
    parameters: Record<string, unknown>;
    execute: (args: Record<string, unknown>) => Promise<unknown> | unknown;
}
export interface ToolsServiceLike {
    register: (tool: unknown) => unknown;
}
export declare function buildTougujiTools(db: TougujiDB, config: TougujiPluginConfig): ToolDefinition[];
export declare function registerTougujiTools(toolsService: ToolsServiceLike, db: TougujiDB, config: TougujiPluginConfig): Promise<unknown[]>;
