import type { IncomingMessage, ServerResponse } from 'node:http';
import type { TougujiDB } from './db.js';
import type { TougujiPluginConfig } from './types.js';
export interface ConnectionGate {
    requestRejection?: (req: IncomingMessage) => unknown;
    admit?: (req: IncomingMessage) => unknown;
}
export interface AgentLike {
    followup?: (message: unknown) => unknown | Promise<unknown>;
    steer?: (message: unknown) => unknown | Promise<unknown>;
}
export interface AgentsServiceLike {
    get?: (sessionId: string) => AgentLike | undefined;
}
export interface WebPeer {
    authenticated?: boolean;
    authorized?: boolean;
    role?: string;
    [key: string]: unknown;
}
export type WebRouteHandler = (req: IncomingMessage, res: ServerResponse, peer?: WebPeer) => void | Promise<void>;
export interface WebRouteSpec {
    kind?: 'exact' | 'prefix';
    method?: string;
    auth?: 'required' | 'none' | string;
    path: string;
    handler: WebRouteHandler;
}
export interface WebServerLike {
    register: (route: WebRouteSpec) => unknown;
}
export interface AuthenticatedWebRoutes {
    register: (route: WebRouteSpec) => unknown;
}
/**
 * Wrap a DSH webServer so every registered route enforces fail-closed authentication.
 */
export declare function authenticatedWebRoutes(rawWebServer: WebServerLike, getConnection: () => ConnectionGate | undefined): AuthenticatedWebRoutes;
/**
 * Register all 投股基 REST endpoints on a DSH webServer using fail-closed auth.
 * Returns an array of disposers returned by `webServer.register`.
 */
export declare function registerTougujiWebRoutes(rawWebServer: WebServerLike, getConnection: () => ConnectionGate | undefined, db: TougujiDB, config: TougujiPluginConfig, getAgents?: () => AgentsServiceLike | undefined): unknown[];
