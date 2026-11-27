import { compare, hash } from 'bcryptjs';

interface Env {
  DB: D1Database;
  ALLOWED_ORIGINS?: string;
}

interface UserRow {
  id: number;
  fullname: string;
  phone: string;
  password_hash: string;
  role: 'USER' | 'ADMIN';
}

interface AuthenticatedUser {
  id: number;
  fullname: string;
  phone: string;
  role: 'USER' | 'ADMIN';
  csrf_token: string;
}

class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly errors?: Record<string, string>,
  ) {
    super(message);
  }
}

const json = (body: unknown, status = 200, headers?: HeadersInit): Response => {
  const responseHeaders = new Headers(headers);
  responseHeaders.set('Content-Type', 'application/json; charset=utf-8');
  responseHeaders.set('Cache-Control', 'no-store');
  return new Response(JSON.stringify(body), { status, headers: responseHeaders });
};

const success = (message: string, data: unknown, status = 200): Response =>
  json({ status, message, data }, status);

const failure = (message: string, status: number, path: string, errors?: Record<string, string>): Response => {
  if (errors) {
    return json({
      status,
      message,
      data: null,
      error: 'Validation Failed',
      errors,
    }, status);
  }

  return json({
    status,
    message,
    data: null,
    error: status === 401 ? 'Unauthorized' : status === 403 ? 'Forbidden' : status === 404 ? 'Resource Not Found' : 'Request Failed',
    path,
    timestamp: new Date().toISOString(),
  }, status);
};

const randomToken = (): string => {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');
};

const sha256 = async (value: string): Promise<string> => {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
};

const requestBody = async (request: Request): Promise<Record<string, unknown>> => {
  const contentType = request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase();
  if (contentType !== 'application/json') {
    throw new ApiError('Content-Type phải là application/json.', 415);
  }

  let value: unknown;
  try {
    value = await request.json();
  } catch {
    throw new ApiError('Dữ liệu JSON không hợp lệ.', 400);
  }

  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new ApiError('Dữ liệu gửi lên phải là một JSON object.', 400);
  }
  return value as Record<string, unknown>;
};

const stringField = (
  input: Record<string, unknown>,
  key: string,
  maxLength: number,
  required = true,
): string | null => {
  const value = input[key];
  if (value === undefined || value === null) {
    if (!required) return null;
    throw new ApiError(`Thiếu hoặc sai kiểu dữ liệu: ${key}.`, 400);
  }
  if (typeof value !== 'string') {
    throw new ApiError(`Thiếu hoặc sai kiểu dữ liệu: ${key}.`, 400);
  }

  const trimmed = value.trim();
  if (!trimmed || [...trimmed].length > maxLength) {
    throw new ApiError(`Trường ${key} phải có từ 1 đến ${maxLength} ký tự.`, 400, {
      [key]: `Trường ${key} phải có từ 1 đến ${maxLength} ký tự.`,
    });
  }
  return trimmed;
};

const getAuthUser = async (request: Request, env: Env): Promise<AuthenticatedUser> => {
  const match = /^Bearer\s+(\S+)$/i.exec(request.headers.get('Authorization') ?? '');
  if (!match) throw new ApiError('Bạn cần đăng nhập.', 401);

  const tokenHash = await sha256(match[1]);
  const row = await env.DB.prepare(
    `SELECT u.id, u.fullname, u.phone, u.role, s.csrf_token
     FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ? AND s.expires_at > datetime('now')`,
  ).bind(tokenHash).first<AuthenticatedUser>();

  if (!row) throw new ApiError('Bạn cần đăng nhập.', 401);
  return row;
};

const requireCsrf = (request: Request, user: AuthenticatedUser): void => {
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(request.method)) {
    const provided = request.headers.get('X-CSRF-Token');
    if (!provided || provided !== user.csrf_token) {
      throw new ApiError('CSRF token thiếu hoặc không hợp lệ.', 403);
    }
  }
};

const requireAdmin = (user: AuthenticatedUser): void => {
  if (user.role !== 'ADMIN') {
    throw new ApiError('Chỉ quản trị viên được thực hiện thao tác này.', 403);
  }
};

const normalizePath = (pathname: string): string => {
  let path = pathname.replace(/\/api\/api(?=\/|$)/, '/api');
  path = path.replace(/^\/api\/v1(?=\/|$)/, '/api');
  path = path.replace(/\.php$/i, '').replace(/\/+$/, '') || '/';
  return path.startsWith('/api/') ? path.slice(4) : path === '/api' ? '/' : path;
};

const login = async (request: Request, env: Env): Promise<Response> => {
  const input = await requestBody(request);
  const phone = stringField(input, 'phone', 20)!;
  const password = input.password;
  if (!/^0\d{9}$/.test(phone)) throw new ApiError('Số điện thoại không hợp lệ.', 400);
  if (typeof password !== 'string' || password.length < 8 || password.length > 72 || password.includes('\0')) {
    throw new ApiError('Mật khẩu không hợp lệ.', 400);
  }

  const user = await env.DB.prepare(
    'SELECT id, fullname, phone, password_hash, role FROM users WHERE phone = ?',
  ).bind(phone).first<UserRow>();

  if (!user || !(await compare(password, user.password_hash))) {
    throw new ApiError('Số điện thoại hoặc mật khẩu không đúng.', 401);
  }

  const token = randomToken();
  const csrfToken = randomToken();
  await env.DB.prepare(
    `INSERT INTO sessions (token_hash, user_id, csrf_token, expires_at)
     VALUES (?, ?, ?, datetime('now', '+30 days'))`,
  ).bind(await sha256(token), user.id, csrfToken).run();

  return success('Đăng nhập thành công.', {
    id: user.id,
    fullname: user.fullname,
    phone: user.phone,
    role: user.role,
    csrf_token: csrfToken,
    token,
  });
};

const register = async (request: Request, env: Env): Promise<Response> => {
  const input = await requestBody(request);
  const fullname = stringField(input, 'fullname', 100)!;
  const phone = stringField(input, 'phone', 20)!;
  const password = input.password;
  if (!/^0\d{9}$/.test(phone)) {
    throw new ApiError('Số điện thoại phải gồm 10 chữ số, bắt đầu bằng 0.', 400);
  }
  if (typeof password !== 'string' || password.length < 8 || password.length > 72 || password.includes('\0')) {
    throw new ApiError('Mật khẩu phải dài từ 8 đến 72 byte và không chứa ký tự NULL.', 400);
  }

  try {
    const result = await env.DB.prepare(
      'INSERT INTO users (fullname, phone, password_hash) VALUES (?, ?, ?)',
    ).bind(fullname, phone, await hash(password, 10)).run();

    return success('Đăng ký thành công.', {
      id: result.meta.last_row_id,
      fullname,
      phone,
    }, 201);
  } catch (error) {
    if (error instanceof Error && error.message.toLowerCase().includes('unique')) {
      throw new ApiError('Số điện thoại đã được đăng ký.', 409);
    }
    throw error;
  }
};

const handleRequest = async (request: Request, env: Env): Promise<Response> => {
  const url = new URL(request.url);
  const path = normalizePath(url.pathname);
  const method = request.method.toUpperCase();

  if (path === '/health' && method === 'GET') {
    return success('Worker API is healthy.', { database: 'D1' });
  }
  if (path === '/auth/login' && method === 'POST') return login(request, env);
  if (path === '/auth/register' && method === 'POST') return register(request, env);

  if (path === '/lines' && method === 'GET') {
    const rows = await env.DB.prepare('SELECT id, name, status FROM lines ORDER BY id').all();
    return success('Lấy danh sách tuyến thành công.', rows.results);
  }
  if (path === '/ticket-types' && method === 'GET') {
    const rows = await env.DB.prepare(
      'SELECT id, name, type, price, valid_days, requires_priority FROM ticket_types ORDER BY id',
    ).all();
    return success('Lấy danh sách loại vé thành công.', rows.results);
  }
  if (path === '/stations' && method === 'GET') {
    const lineId = Number(url.searchParams.get('line_id'));
    if (!Number.isSafeInteger(lineId) || lineId < 1) {
      throw new ApiError('line_id phải là số nguyên dương.', 400, {
        line_id: 'line_id phải là số nguyên dương.',
      });
    }
    const line = await env.DB.prepare('SELECT id FROM lines WHERE id = ?').bind(lineId).first();
    if (!line) throw new ApiError('Không tìm thấy tuyến tàu.', 404);
    const rows = await env.DB.prepare(
      'SELECT id, line_id, name, order_index FROM stations WHERE line_id = ? ORDER BY order_index',
    ).bind(lineId).all();
    return success('Lấy danh sách ga thành công.', rows.results);
  }

  let user: AuthenticatedUser | null = null;
  if (path === '/auth/me' && method === 'GET') {
    user = await getAuthUser(request, env);
    return success('Lấy thông tin cá nhân thành công.', {
      id: user.id,
      fullname: user.fullname,
      phone: user.phone,
      csrf_token: user.csrf_token,
    });
  }
  if (path === '/auth/me' && method === 'PUT') {
    user = await getAuthUser(request, env);
    requireCsrf(request, user);
    const input = await requestBody(request);
    const fullname = stringField(input, 'fullname', 100)!;
    const phone = stringField(input, 'phone', 20)!;
    if (!/^0\d{9}$/.test(phone)) throw new ApiError('Số điện thoại không hợp lệ.', 400);
    await env.DB.prepare('UPDATE users SET fullname = ?, phone = ? WHERE id = ?')
      .bind(fullname, phone, user.id).run();
    return success('Cập nhật thông tin thành công.', { fullname, phone });
  }

  if (path === '/auth/logout' && method === 'POST') {
    user = await getAuthUser(request, env);
    requireCsrf(request, user);
    const token = /^Bearer\s+(\S+)$/i.exec(request.headers.get('Authorization') ?? '')?.[1];
    if (token) await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(await sha256(token)).run();
    return success('Đăng xuất thành công.', null);
  }

  throw new ApiError('API chưa được chuyển đổi hoặc không tồn tại.', 501);
};

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const origin = request.headers.get('Origin');
    const allowedOrigins = (env.ALLOWED_ORIGINS ?? 'http://localhost:5173,http://127.0.0.1:5173')
      .split(',')
      .map(value => value.trim())
      .filter(Boolean);
    const corsHeaders = new Headers({
      'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With, X-CSRF-Token, X-Idempotency-Key, Idempotency-Key',
      'Vary': 'Origin',
    });
    if (origin && allowedOrigins.includes(origin)) {
      corsHeaders.set('Access-Control-Allow-Origin', origin);
    }
    if (request.method === 'OPTIONS') {
      corsHeaders.set('Access-Control-Max-Age', '86400');
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    try {
      const response = await handleRequest(request, env);
      corsHeaders.forEach((value, key) => response.headers.set(key, value));
      return response;
    } catch (error) {
      const apiError = error instanceof ApiError
        ? error
        : new ApiError('Không thể xử lý yêu cầu. Vui lòng thử lại.', 500);
      if (!(error instanceof ApiError)) console.error('Worker API error:', error);
      const response = failure(apiError.message, apiError.status, url.pathname, apiError.errors);
      corsHeaders.forEach((value, key) => response.headers.set(key, value));
      return response;
    }
  },
};
