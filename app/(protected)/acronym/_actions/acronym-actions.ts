"use server"

import { prisma } from "@/lib/prisma"
import { revalidatePath } from "next/cache"
import { auth } from "@/lib/auth"
import { headers } from "next/headers"

async function checkAdmin() {
  const session = await auth.api.getSession({
    headers: await headers()
  })
  
  // @ts-ignore
  if (session?.user?.role !== "admin") {
    throw new Error("Acesso negado: apenas administradores podem realizar esta ação.")
  }
}

export async function getAcronyms() {
  return await prisma.acronym.findMany({
    include: {
      sustainabilityTeam: true,
      projectTeam: true,
    },
    orderBy: {
      code: 'asc'
    }
  })
}

export async function getAcronymsStats() {
  const total = await prisma.acronym.count()
  const active = await prisma.acronym.count({
    where: { status: 'Ativo' }
  })
  
  return {
    total,
    active
  }
}

export type AcronymUpdateData = {
  code: string;
  name: string;
  identifier?: string;
  description?: string;
  status?: string;
  impact?: string;
  categorization?: string;
  organization?: string;
  type?: string;
  origin?: string;
  implementationDate?: Date;
  company?: string;
  platform?: string;
  family?: string;
  functionalities?: string;
  sustainabilityTeam: { username: string; name: string; phone?: string }[];
  projectTeam: { username: string; name: string; phone?: string }[];
};

export async function createAcronym(data: AcronymUpdateData) {
  await checkAdmin()
  const acronym = await prisma.acronym.create({
    data: {
      code: data.code.toUpperCase(),
      name: data.name,
      identifier: data.identifier,
      description: data.description,
      status: data.status,
      impact: data.impact,
      categorization: data.categorization,
      organization: data.organization,
      type: data.type,
      origin: data.origin,
      implementationDate: data.implementationDate,
      company: data.company,
      platform: data.platform,
      family: data.family,
      functionalities: data.functionalities,
      sustainabilityTeam: {
        create: data.sustainabilityTeam,
      },
      projectTeam: {
        create: data.projectTeam,
      },
    },
    include: {
      sustainabilityTeam: true,
      projectTeam: true,
    }
  })
  revalidatePath('/acronym')
  return acronym
}

export async function updateAcronym(id: string, data: AcronymUpdateData) {
  await checkAdmin()
  // Deletar membros antigos e criar novos para simplificar
  await prisma.$transaction([
    prisma.sustainabilityTeamMember.deleteMany({ where: { acronymId: id } }),
    prisma.projectTeamMember.deleteMany({ where: { acronymId: id } }),
    prisma.acronym.update({
      where: { id },
      data: {
        code: data.code.toUpperCase(),
        name: data.name,
        identifier: data.identifier,
        description: data.description,
        status: data.status,
        impact: data.impact,
        categorization: data.categorization,
        organization: data.organization,
        type: data.type,
        origin: data.origin,
        implementationDate: data.implementationDate,
        company: data.company,
        platform: data.platform,
        family: data.family,
        functionalities: data.functionalities,
        sustainabilityTeam: {
          create: data.sustainabilityTeam,
        },
        projectTeam: {
          create: data.projectTeam,
        },
      }
    })
  ])
  
  const updatedAcronym = await prisma.acronym.findUnique({
    where: { id },
    include: {
      sustainabilityTeam: true,
      projectTeam: true,
    }
  })

  revalidatePath('/acronym')
  return updatedAcronym!
}

export async function getAcronymById(id: string) {
  return await prisma.acronym.findUnique({
    where: { id },
    include: {
      sustainabilityTeam: true,
      projectTeam: true,
    }
  })
}

export async function getAcronymByCode(code: string) {
  return await prisma.acronym.findUnique({
    where: { code: code.toUpperCase() },
    include: {
      sustainabilityTeam: true,
      projectTeam: true,
      applications: {
        orderBy: {
          name: 'asc'
        },
        include: {
          environments: {
            include: {
              environment: true
            }
          },
          ownership: {
            include: {
              team: true
            }
          },
          architecture: true,
          diagrams: true,
          dependencies: true,
          infra: true,
          security: true,
          compliance: true,
          apis: true,
          integrations: true,
          cicd: true,
          observability: true,
          incidents: true,
          docs: true,
          metrics: true
        }
      }
    }
  })
}

export async function deleteAcronym(id: string) {
  await checkAdmin()
  await prisma.acronym.delete({
    where: { id }
  })
  revalidatePath('/acronym')
}

export type ApplicationData = {
  name: string;
  description?: string;
  acronymId: string;
  businessDomain?: string;
  boundedContext?: string;
  type?: string;
  criticality?: string;
  status?: string;
  currentVersion?: string;

  // Environment (relacionamento many-to-many com metadados)
  environments?: {
    name: string; // Dev, QA, Homolog, Prod
    deployedVersion?: string;
    lastDeployAt?: Date;
  }[];

  // Ownership
  ownership?: {
    teamName: string;
    contactChannel?: string;
    onCallInfo?: string;
    techLead?: string;
    productOwner?: string;
    sla?: string;
    slo?: string;
    sli?: string;
  };

  // Architecture
  architecture?: {
    architectureType?: string;
    runtime?: string;
    language?: string;
    framework?: string;
    stack?: string;
  };

  // Diagrams
  diagrams?: {
    type?: string;
    url: string;
  }[];

  // Dependencies
  dependencies?: {
    dependencyType?: string;
    name: string;
    description?: string;
  }[];

  // Infra
  infra?: {
    platform?: string;
    cloudProvider?: string;
    region?: string;
    cluster?: string;
    namespace?: string;
    cpuRequest?: string;
    cpuLimit?: string;
    memoryRequest?: string;
    memoryLimit?: string;
    autoscalingType?: string;
    costEstimate?: string;
    rpo?: string;
    rto?: string;
  };

  // Security
  security?: {
    dataClassification?: string;
    authenticationType?: string;
    authorizationType?: string;
    identityProvider?: string;
    lastSecurityReview?: Date;
  };

  // Compliance
  compliance?: {
    standard: string;
    status: string;
  }[];

  // APIs
  apis?: {
    type?: string;
    contractUrl?: string;
    version?: string;
    rateLimit?: string;
  }[];

  // Integrations
  integrations?: {
    broker?: string;
    topic?: string;
    direction?: string;
  }[];

  // CI/CD
  cicd?: {
    repoUrl?: string;
    pipelineUrl?: string;
    deployStrategy?: string;
    testTypes?: string;
    coverage?: string;
    qualityGate?: string;
    featureFlags?: string;
  };

  // Observability
  observability?: {
    logsUrl?: string;
    metricsUrl?: string;
    tracingUrl?: string;
    dashboardUrl?: string;
  };

  // Docs
  docs?: {
    type?: string;
    url: string;
  }[];

  // Metrics
  metrics?: {
    mttr?: string;
    deployFrequency?: string;
    leadTime?: string;
    changeFailureRate?: string;
    reliabilityScore?: string;
    devopsMaturity?: string;
  };
};

export async function createApplication(data: ApplicationData) {
  const session = await auth.api.getSession({
    headers: await headers()
  })

  if (!session?.user) {
    throw new Error("Não autorizado")
  }

  const isAdmin = (session.user as any).role === "admin"
  
  // Se não for admin, verificar se pertence à sigla
  if (!isAdmin) {
    const acronym = await prisma.acronym.findUnique({
      where: { id: data.acronymId },
      include: {
        sustainabilityTeam: true,
        projectTeam: true
      }
    })

    const isMember = acronym?.sustainabilityTeam.some(m => m.username === session.user.email || m.name === session.user.name) ||
                     acronym?.projectTeam.some(m => m.username === session.user.email || m.name === session.user.name)

    if (!isMember) {
      throw new Error("Acesso negado: apenas administradores ou membros da sigla podem adicionar aplicações.")
    }
  }

  const application = await prisma.application.create({
    data: {
      name: data.name,
      description: data.description,
      acronymId: data.acronymId,
      businessDomain: data.businessDomain,
      boundedContext: data.boundedContext,
      type: data.type,
      criticality: data.criticality,
      status: data.status || "Ativo",
      currentVersion: data.currentVersion,
      
      // Ownership
      ...(data.ownership && {
        ownership: {
          create: {
            techLead: data.ownership.techLead,
            productOwner: data.ownership.productOwner,
            sla: data.ownership.sla,
            slo: data.ownership.slo,
            sli: data.ownership.sli,
            team: {
              connectOrCreate: {
                where: { id: "temporary-id-never-match", name: data.ownership.teamName }, 
                create: {
                  name: data.ownership.teamName,
                  contactChannel: data.ownership.contactChannel,
                  onCallInfo: data.ownership.onCallInfo
                }
              }
            }
          }
        }
      }),

      // Architecture
      ...(data.architecture && {
        architecture: {
          create: data.architecture
        }
      }),

      // Diagrams
      ...(data.diagrams && data.diagrams.length > 0 && {
        diagrams: {
          create: data.diagrams
        }
      }),

      // Dependencies
      ...(data.dependencies && data.dependencies.length > 0 && {
        dependencies: {
          create: data.dependencies
        }
      }),

      // Infra
      ...(data.infra && {
        infra: {
          create: data.infra
        }
      }),

      // Security
      ...(data.security && {
        security: {
          create: data.security
        }
      }),

      // Compliance
      ...(data.compliance && data.compliance.length > 0 && {
        compliance: {
          create: data.compliance
        }
      }),

      // APIs
      ...(data.apis && data.apis.length > 0 && {
        apis: {
          create: data.apis
        }
      }),

      // Integrations
      ...(data.integrations && data.integrations.length > 0 && {
        integrations: {
          create: data.integrations
        }
      }),

      // CI/CD
      ...(data.cicd && {
        cicd: {
          create: data.cicd
        }
      }),

      // Observability
      ...(data.observability && {
        observability: {
          create: data.observability
        }
      }),

      // Docs
      ...(data.docs && data.docs.length > 0 && {
        docs: {
          create: data.docs
        }
      }),

      // Metrics
      ...(data.metrics && {
        metrics: {
          create: data.metrics
        }
      }),
    }
  })

  // Handle Environments separately
  if (data.environments && data.environments.length > 0) {
    for (const envData of data.environments) {
      const env = await prisma.environment.upsert({
        where: { name: envData.name },
        update: {},
        create: { name: envData.name }
      })

      await prisma.applicationEnvironment.create({
        data: {
          applicationId: application.id,
          environmentId: env.id,
          deployedVersion: envData.deployedVersion,
          lastDeployAt: envData.lastDeployAt
        }
      })
    }
  }

  const acronym = await prisma.acronym.findUnique({
    where: { id: data.acronymId },
    select: { code: true }
  })

  if (acronym) {
    revalidatePath(`/acronym/${acronym.code}`)
  }

  return application
}
