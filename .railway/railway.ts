import { defineRailway, github, project, service, volume } from "railway/iac";

export default defineRailway(() => {
  const data = volume("portmasters-data", {});
  const game = service("portmasters", {
    source: github("BugronPunk/PortMasters2LiteEdition", { branch: "main" }),
    build: { builder: "DOCKERFILE", dockerfilePath: "Dockerfile" },
    healthcheck: "/health",
    healthcheckTimeout: 60,
    replicas: 1,
    deploy: { sleepApplication: true },
    volumeMounts: { "/data": data },
  });

  return project("portmasters2-lite", { resources: [game, data] });
});
