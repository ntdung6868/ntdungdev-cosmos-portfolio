import {
  contributionNodeIds,
  defaultTourPath,
  portfolioNodes,
  projectNodeIds,
  routeFocusMap,
  siteIdentity,
  type PortfolioNode,
} from "@/content/portfolio";

export {
  contributionNodeIds,
  defaultTourPath,
  portfolioNodes,
  projectNodeIds,
  routeFocusMap,
  siteIdentity,
};

export function getNodeById(id: string): PortfolioNode | undefined {
  return portfolioNodes.find((node) => node.id === id);
}

export function getNodeByRoute(route: string): PortfolioNode | undefined {
  const id = routeFocusMap[route];
  return id ? getNodeById(id) : undefined;
}

export function getProjectNodes() {
  return portfolioNodes.filter((node) => node.section === "projects" && node.nodeRole !== "primary-section");
}

export function getPersonalProjectNodes() {
  return getProjectNodes().filter((node) => node.authorship === "personal");
}

export function getContributionNodes() {
  return getProjectNodes().filter((node) => node.authorship === "contribution");
}

export function getPrimarySectionNodes() {
  return portfolioNodes.filter((node) => node.nodeRole === "primary-section");
}

export function focusForRoute(route: string): string {
  return routeFocusMap[route] ?? "identity-core";
}
