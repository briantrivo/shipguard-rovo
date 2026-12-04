import ResolverPkg from "@forge/resolver";
import { buildMcpToolResponse, detectRunbookDrift, evaluateReleaseReadiness } from "./riskEngine.mjs";

const Resolver = ResolverPkg?.default || ResolverPkg;
const resolver = new Resolver();

resolver.define("getReleaseAssessment", async (req) => {
  const input = req?.payload && typeof req.payload === "object" ? req.payload : {};
  const assessment = evaluateReleaseReadiness(input);
  return buildMcpToolResponse(assessment);
});

export const panelResolver = resolver.getDefinitions();

export async function evaluateReleaseAction(payload = {}) {
  const input = payload?.input && typeof payload.input === "object" ? payload.input : payload;
  const assessment = evaluateReleaseReadiness(input);
  return buildMcpToolResponse(assessment);
}

export async function checkRunbookDriftAction(payload = {}) {
  const input = payload?.input && typeof payload.input === "object" ? payload.input : payload;
  return detectRunbookDrift(input);
}
