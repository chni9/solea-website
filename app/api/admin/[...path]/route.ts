import {handleAdminApi} from "@/lib/admin/api";

export const dynamic = "force-dynamic";

async function handle(request: Request, context: RouteContext<"/api/admin/[...path]">) {
  const {path} = await context.params;
  return handleAdminApi(request, path);
}

export {handle as DELETE, handle as GET, handle as PATCH, handle as POST, handle as PUT};
