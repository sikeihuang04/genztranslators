export const BLOCKED = ["傻逼", "煞笔", "沙比", "鸡巴", "操你", "nmsl", "死妈", "nigger", "nigga", "faggot", "retard"];

export function blocked(value: string) {
  const hay = value.toLowerCase();
  return BLOCKED.some((word) => hay.includes(word));
}
