import { AsyncLocalStorage } from "node:async_hooks";

// 同一插件进程同时服务不同窗口和后台工具，不能用全局“当前项目”串行覆盖。
export interface WorkspaceScope {
  key: string;
  root: string | null;
}

export const workspace = new AsyncLocalStorage<WorkspaceScope>();
export const workspaceKey = () => workspace.getStore()?.key ?? "";

export async function inWorkspace<T>(run: () => Promise<T>): Promise<T> {
  const project = await pi.workspace.get();
  const root = project?.path ?? null;
  const key = project?.projectId ? `project:${project.projectId}` : root ?? "";
  return workspace.run({ key, root }, run);
}
