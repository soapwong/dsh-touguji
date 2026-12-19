import { type CommandsServiceLike } from './command.js';
import { TougujiDB } from './db.js';
import { type ToolsServiceLike } from './tools.js';
import type { TougujiPluginConfig } from './types.js';
import { type WebServerLike } from './web-routes.js';
export declare const name = "dsh-touguji";
export declare const inject: string[];
export interface SystemPromptServiceLike {
    section?: (section: {
        name: string;
        text: string;
        order?: number;
    }) => unknown;
    add?: (section: string | {
        name: string;
        text: string;
        order?: number;
    }) => unknown;
    register?: (section: {
        name: string;
        text: string;
        order?: number;
    }) => unknown;
}
export interface HostContextLike {
    tools?: ToolsServiceLike;
    systemPrompt?: SystemPromptServiceLike;
    commands?: CommandsServiceLike;
    webServer?: WebServerLike;
    httpServer?: WebServerLike;
    get?: (serviceName: string) => unknown;
    inject?: (services: string[], callback: (scopedCtx: HostContextLike) => void) => unknown;
    effect?: (callback: () => void | (() => void), label?: string) => unknown;
    on?: (event: string, listener: () => void) => unknown;
}
export declare const Config: unknown;
export declare function apply(ctx: HostContextLike, config?: TougujiPluginConfig): {
    db: TougujiDB;
};
export { TougujiDB } from './db.js';
export { buildTougujiTools, registerTougujiTools } from './tools.js';
export { handleTougujiCommand, registerTougujiCommand } from './command.js';
export { authenticatedWebRoutes, registerTougujiWebRoutes } from './web-routes.js';
export * from './types.js';
