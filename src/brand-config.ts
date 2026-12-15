export const brand = { name: "Nexora" };
export function companyName(value: string) {
  return ["Nexus Virtual Executives", "Nexus VA", "NexusVA"].includes(value)
    ? brand.name
    : value;
}
