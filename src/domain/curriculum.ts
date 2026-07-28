import { z } from "zod";

export const sourceStatuses = [
  "officially_verified",
  "institution_verified",
  "community_contributed",
  "student_created",
  "generic_roadmap",
  "deprecated"
] as const;

const topicSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  estimatedMinutes: z.number().int().positive(),
  prerequisites: z.array(z.string()).default([]),
  resources: z
    .array(
      z.object({ title: z.string().min(1), url: z.string().url(), provider: z.string().min(1) })
    )
    .default([])
});

export const curriculumPackSchema = z.object({
  schemaVersion: z.literal(1),
  metadata: z.object({
    id: z.string().min(1),
    title: z.string().min(1),
    programme: z.string().min(1),
    regulation: z.string().min(1),
    version: z.string().min(1),
    sourceUrl: z.string().min(1),
    sourceDate: z.string().date(),
    status: z.enum(sourceStatuses),
    checksum: z.string().min(8),
    lastReviewedDate: z.string().date()
  }),
  semesters: z.array(
    z.object({
      number: z.number().int().positive(),
      subjects: z.array(
        z.object({
          id: z.string().min(1),
          name: z.string().min(1),
          code: z.string(),
          units: z.array(
            z.object({
              id: z.string().min(1),
              title: z.string().min(1),
              topics: z.array(topicSchema)
            })
          )
        })
      )
    })
  )
});

export type CurriculumPack = z.infer<typeof curriculumPackSchema>;

export function validateCurriculumPack(input: unknown) {
  return curriculumPackSchema.safeParse(input);
}

export function prerequisiteCycles(pack: CurriculumPack): string[][] {
  const graph = new Map<string, string[]>();
  for (const semester of pack.semesters)
    for (const subject of semester.subjects)
      for (const unit of subject.units)
        for (const topic of unit.topics) graph.set(topic.id, topic.prerequisites);

  const cycles: string[][] = [];
  const visiting = new Set<string>();
  const visited = new Set<string>();
  const visit = (id: string, path: string[]) => {
    if (visiting.has(id)) {
      const start = path.indexOf(id);
      cycles.push([...path.slice(start), id]);
      return;
    }
    if (visited.has(id)) return;
    visiting.add(id);
    for (const dependency of graph.get(id) ?? [])
      if (graph.has(dependency)) visit(dependency, [...path, id]);
    visiting.delete(id);
    visited.add(id);
  };
  for (const id of graph.keys()) visit(id, []);
  return cycles;
}
