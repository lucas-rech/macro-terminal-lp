import crypto from 'node:crypto';

function safeEqual(a, b) {
  const hashA = crypto.createHash('sha256').update(String(a)).digest();
  const hashB = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export function basicAuthPrecos(req, res, next) {
  const expectedUser = process.env.ADMIN_USER;
  const expectedPassword = process.env.ADMIN_PASSWORD;

  if (!expectedUser || !expectedPassword) {
    console.error(
      '[BasicAuth] ADMIN_USER e/ou ADMIN_PASSWORD não configurados nas variáveis de ambiente.'
    );
    return res.status(503).json({
      error: 'Autenticação administrativa não configurada no servidor.',
    });
  }

  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Basic ')) {
    res.set('WWW-Authenticate', 'Basic realm="MacroTerminal Admin"');
    return res.status(401).json({
      error: 'Autenticação obrigatória. Envie credenciais via Authorization Basic.',
    });
  }

  const encoded = authHeader.slice(6).trim();
  if (!encoded || encoded.length > 512) {
    res.set('WWW-Authenticate', 'Basic realm="MacroTerminal Admin"');
    return res.status(401).json({
      error: 'Cabeçalho Authorization Basic inválido.',
    });
  }

  let decoded = '';
  try {
    decoded = Buffer.from(encoded, 'base64').toString('utf8');
  } catch {
    res.set('WWW-Authenticate', 'Basic realm="MacroTerminal Admin"');
    return res.status(401).json({
      error: 'Credenciais Basic inválidas.',
    });
  }

  const separatorIndex = decoded.indexOf(':');
  if (separatorIndex === -1) {
    res.set('WWW-Authenticate', 'Basic realm="MacroTerminal Admin"');
    return res.status(401).json({
      error: 'Formato de credenciais Basic inválido.',
    });
  }

  const providedUser = decoded.slice(0, separatorIndex);
  const providedPassword = decoded.slice(separatorIndex + 1);

  const userOk = safeEqual(providedUser, expectedUser);
  const passOk = safeEqual(providedPassword, expectedPassword);

  if (!userOk || !passOk) {
    res.set('WWW-Authenticate', 'Basic realm="MacroTerminal Admin"');
    return res.status(401).json({
      error: 'Usuário ou senha inválidos.',
    });
  }

  return next();
}
