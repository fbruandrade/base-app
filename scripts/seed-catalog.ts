import { PrismaClient, Visibility, EnvironmentType } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";
import { slugify } from "../lib/slug";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL nao configurado.");
}

const pool = new pg.Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const TOTAL_ACRONYMS = 30;
const MIN_APPS_PER_ACRONYM = 30;
const MAX_APPS_PER_ACRONYM = 50;
const MIN_PROJECTS_PER_ACRONYM = 3;
const MAX_PROJECTS_PER_ACRONYM = 6;

const PROTOCOLS = ["REST", "GraphQL", "gRPC"] as const;
const VERSIONS = ["v1", "v2", "v3"] as const;
const ENVIRONMENTS = ["TI", "HML", "PROD"] as const;
const GATEWAYS = ["Apigee", "Kong", "AWS-API-GW"] as const;
const REPO_PROVIDERS = ["GitHub", "GitLab", "Bitbucket"] as const;

function randomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick<T>(items: readonly T[]) {
  return items[randomInt(0, items.length - 1)];
}

function chance(probability: number) {
  return Math.random() < probability;
}

function toCode(index: number) {
  return `SIG${String(index).padStart(3, "0")}`;
}

async function getNextAcronymIndex(): Promise<number> {
  const existing = await prisma.acronym.findMany({
    select: { code: true },
  });

  let maxIndex = 0;
  for (const { code } of existing) {
    const match = /^SIG(\d+)$/i.exec(code);
    if (!match) continue;
    const value = Number(match[1]);
    if (!Number.isNaN(value)) {
      maxIndex = Math.max(maxIndex, value);
    }
  }

  return maxIndex + 1;
}

function randomVisibility(): Visibility {
  return chance(0.75) ? "INTERNAL" : "PRIVATE";
}

async function main() {
  const startIndex = await getNextAcronymIndex();

  let projectTotal = 0;
  let applicationTotal = 0;
  let apiTotal = 0;
  let exposureTotal = 0;

  for (let i = 0; i < TOTAL_ACRONYMS; i += 1) {
    const index = startIndex + i;
    const code = toCode(index);
    const name = `Sigla ${code}`;

    const acronym = await prisma.acronym.create({
      data: {
        code,
        name,
        description: `Catalogo seed para ${code}`,
        status: "ativa",
      },
    });

    const projectCount = randomInt(MIN_PROJECTS_PER_ACRONYM, MAX_PROJECTS_PER_ACRONYM);
    const projects: Array<{ id: string; slug: string; name: string }> = [];

    for (let p = 0; p < projectCount; p += 1) {
      const projectIndex = p + 1;
      const projectSlug = slugify(`projeto-${projectIndex}-${code}`);
      const projectName = `Projeto ${projectIndex} ${code}`;

      const project = await prisma.project.create({
        data: {
          name: projectName,
          slug: projectSlug,
          description: `Projeto ${projectIndex} da ${code}`,
          visibility: randomVisibility(),
          repoUrl: `https://git.example.com/${code.toLowerCase()}/${projectSlug}`,
          repoProvider: pick(REPO_PROVIDERS),
          acronyms: {
            connect: { id: acronym.id }
          }
        },
        select: { id: true, slug: true, name: true },
      });

      projects.push(project);
    }

    projectTotal += projects.length;

    const appCount = randomInt(MIN_APPS_PER_ACRONYM, MAX_APPS_PER_ACRONYM);
    const projectAssignments: string[] = [];

    for (let a = 0; a < appCount; a += 1) {
      const projectIndex = a < projects.length ? a : randomInt(0, projects.length - 1);
      projectAssignments.push(projects[projectIndex].id);
    }

    for (let a = 0; a < appCount; a += 1) {
      const appIndex = a + 1;
      const appSlug = slugify(`${code.toLowerCase()}-app-${String(appIndex).padStart(3, "0")}`);
      const appName = `Aplicacao ${String(appIndex).padStart(3, "0")} ${code}`;
      const projectId = projectAssignments[a];
      const apiCount = randomInt(1, 3);

      const apis = Array.from({ length: apiCount }).map((_, apiIndex) => {
        const apiNumber = apiIndex + 1;
        const apiSlug = slugify(`api-${String(apiNumber).padStart(2, "0")}`);
        const apiName = `API ${String(apiNumber).padStart(2, "0")} ${appSlug}`;

        let directEnabled = chance(0.7);
        const gatewayEnabled = chance(0.5);
        if (!directEnabled && !gatewayEnabled) {
          directEnabled = true;
        }

        const exposures: Array<{
          type: "DIRECT" | "GATEWAY";
          url: string;
          environment?: EnvironmentType | null;
          gatewayName?: string | null;
        }> = [];

        if (directEnabled) {
          exposures.push({
            type: "DIRECT",
            url: `https://api.${code.toLowerCase()}.example.com/${appSlug}/${apiSlug}`,
            environment: pick(ENVIRONMENTS) as EnvironmentType,
          });
        }

        if (gatewayEnabled) {
          exposures.push({
            type: "GATEWAY",
            url: `https://gateway.example.com/${code.toLowerCase()}/${appSlug}/${apiSlug}`,
            environment: pick(ENVIRONMENTS) as EnvironmentType,
            gatewayName: pick(GATEWAYS),
          });
        }

        exposureTotal += exposures.length;

        return {
          name: apiName,
          slug: apiSlug,
          description: `API ${apiNumber} da ${appName}`,
          visibility: randomVisibility(),
          protocol: pick(PROTOCOLS),
          version: pick(VERSIONS),
          specUrl: `https://specs.example.com/${code.toLowerCase()}/${appSlug}/${apiSlug}.json`,
          exposures,
        };
      });

      await prisma.application.create({
        data: {
          acronymId: acronym.id,
          projects: { connect: { id: projectId } },
          name: appName,
          slug: appSlug,
          description: `Aplicacao ${appIndex} da ${code}`,
          visibility: randomVisibility(),
          apis: {
            create: apis.map((api) => ({
              name: api.name,
              slug: api.slug,
              description: api.description,
              visibility: api.visibility,
              protocol: api.protocol,
              version: api.version,
              specUrl: api.specUrl,
              exposures: api.exposures.length > 0 ? { create: api.exposures } : undefined,
            })),
          },
        },
      });

      applicationTotal += 1;
      apiTotal += apis.length;
    }
  }

  console.log("Seed catalogo concluido.");
  console.log(`Siglas criadas: ${TOTAL_ACRONYMS}`);
  console.log(`Projetos criados: ${projectTotal}`);
  console.log(`Aplicacoes criadas: ${applicationTotal}`);
  console.log(`APIs criadas: ${apiTotal}`);
  console.log(`Exposicoes criadas: ${exposureTotal}`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
    await pool.end();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    await pool.end();
    process.exit(1);
  });
