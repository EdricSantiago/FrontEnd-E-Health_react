import "server-only";

import { isAdminLoggedIn } from "@/lib/server/admin-auth";
import { fail, validOrigin } from "@/lib/server/http";

export async function requireAdmin(
    request?: Request
): Promise<Response | null> {
    if (!(await isAdminLoggedIn())) {
        return fail("Akses khusus admin", 403);
    }
    
    if (request && !validOrigin(request)) {
        return fail("Origin tidak diizinkan", 403);
    }
    
    return null;
}
