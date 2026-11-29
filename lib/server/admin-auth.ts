import "server-only";

import { cookies } from "next/headers";
import {
    createHash,
    createHmac,
    timingSafeEqual,
} from "node:crypto";

export const ADMIN_USERNAME = "heidocadmin";
const COOKIE_NAME = "heidoc_admin_session";
const SESSION_AGE = 60 * 60 * 8;

function getSecret() {
    const secret = process.env.ADMIN_SESSION_SECRET;
    
    if (!secret || secret.length < 32) {
        throw new Error(
            "ADMIN_SESSION_SECRET belum dikonfigurasi"
        );
    }
    
    return secret;
}

function safeEqual(a: string, b: string) {
    const hashA = createHash("sha256").update(a).digest();
    const hashB = createHash("sha256").update(b).digest();
    
    return timingSafeEqual(hashA, hashB);
}

export function checkAdminLogin(
    username: string,
    password: string
) {
    const expectedPassword = process.env.ADMIN_PASSWORD;
    
    if (!expectedPassword || expectedPassword.length < 12) {
        throw new Error("ADMIN_PASSWORD belum dikonfigurasi");
    }
    
    return (
        safeEqual(username, ADMIN_USERNAME) &&
        safeEqual(password, expectedPassword)
    );
}

function sign(expiresAt: string) {
    return createHmac("sha256", getSecret())
    .update(`heidoc-admin:${expiresAt}`)
    .digest("hex");
}

export async function createAdminSession() {
    const expiresAt = String(
        Date.now() + SESSION_AGE * 1000
    );
    
    const token = `${expiresAt}.${sign(expiresAt)}`;
    
    (await cookies()).set(COOKIE_NAME, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: SESSION_AGE,
    });
}

export async function isAdminLoggedIn() {
    const token =
    (await cookies()).get(COOKIE_NAME)?.value;
    
    if (!token) return false;
    
    const [expiresAt, signature, extra] =
    token.split(".");
    
    if (
        extra !== undefined ||
        !expiresAt ||
        !signature ||
        !/^\d{13}$/.test(expiresAt)
    ) {
        return false;
    }
    
    if (Number(expiresAt) <= Date.now()) {
        return false;
    }
    
    return safeEqual(signature, sign(expiresAt));
}

export async function logoutAdmin() {
    (await cookies()).delete(COOKIE_NAME);
}
