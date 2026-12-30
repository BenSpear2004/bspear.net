export const SHAPES = ['name', 'agents', 'calendar', 'server', 'volleyball'] as const
export type Shape = (typeof SHAPES)[number]
