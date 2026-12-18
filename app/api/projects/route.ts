import { prisma } from "@/lib/prisma";
import {
  errorResponse,
  getUserId,
  MAX_NAME_LENGTH,
  parseId,
  parseName,
  readJson,
} from "@/lib/project-api";

const DEFAULT_PROJECT_NAME = "Untitled Project";

export async function GET() {
  const userId = await getUserId();
  if (!userId) return errorResponse("Unauthorized", 401);

  const projects = await prisma.project.findMany({
    where: { ownerId: userId },
    orderBy: { createdAt: "desc" },
  });
  return Response.json({ projects });
}

export async function POST(request: Request) {
  const userId = await getUserId();
  if (!userId) return errorResponse("Unauthorized", 401);

  const body = await readJson(request);
  if (body === null) return errorResponse("Invalid JSON body", 400);

  const { name, invalid } = parseName(body);
  if (invalid) {
    return errorResponse(
      `\`name\` must be a string of at most ${MAX_NAME_LENGTH} characters`,
      400
    );
  }

  // The client may pick the ID so the project and its Liveblocks room stay aligned.
  const { id, invalid: invalidId } = parseId(body);
  if (invalidId) {
    return errorResponse("`id` must be lowercase letters, digits and dashes", 400);
  }
  if (id && (await prisma.project.findUnique({ where: { id } }))) {
    return errorResponse("A project with this id already exists", 409);
  }

  const project = await prisma.project.create({
    data: { id, ownerId: userId, name: name ?? DEFAULT_PROJECT_NAME },
  });
  return Response.json({ project }, { status: 201 });
}
