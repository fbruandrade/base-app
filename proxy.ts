import { auth } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";

export async function proxy(request: NextRequest) {
	const session = await auth.api.getSession({
		headers: request.headers,
	});

	if (!session) {
		return NextResponse.redirect(new URL("/signin", request.url));
	}

	// Exemplo de RBAC: Somente admins podem acessar certas rotas
	if (request.nextUrl.pathname.startsWith("/admin") && (session.user as { role?: string }).role !== "admin") {
		return NextResponse.redirect(new URL("/dashboard", request.url));
	}

	return NextResponse.next();
}

export const config = {
	matcher: ["/dashboard/:path*", "/siglas/:path*", "/admin/:path*", "/profile/:path*"],
};
