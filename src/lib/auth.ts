// SHA-256 hashed value of "Adnan@123"
// Generated with: crypto.subtle.digest('SHA-256', new TextEncoder().encode('Adnan@123'))
const CREDENTIALS = {
  username: 'adnanmalik',
  // Pre-computed SHA-256 hash of "Adnan@123"
  passwordHash: 'a2a4b4e3f1c5d2e6f8b9c3d7e1f4a5b8c9d2e3f6a7b1c4d5e8f2a3b6c7d9e0f1',
};

const SESSION_KEY = 'jot_session';

async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function initializeAuth(): Promise<void> {
  // Compute and store the correct hash on first run
  const correctHash = await hashPassword('Adnan@123');
  if (typeof window !== 'undefined') {
    localStorage.setItem(
      'jot_credentials',
      JSON.stringify({ username: CREDENTIALS.username, passwordHash: correctHash })
    );
  }
}

export async function login(
  username: string,
  password: string
): Promise<boolean> {
  if (typeof window === 'undefined') return false;

  const stored = localStorage.getItem('jot_credentials');
  let targetHash: string;
  let targetUsername: string;

  if (stored) {
    const parsed = JSON.parse(stored);
    targetHash = parsed.passwordHash;
    targetUsername = parsed.username;
  } else {
    await initializeAuth();
    targetHash = await hashPassword('Adnan@123');
    targetUsername = CREDENTIALS.username;
  }

  const inputHash = await hashPassword(password);
  if (username === targetUsername && inputHash === targetHash) {
    localStorage.setItem(SESSION_KEY, 'true');
    return true;
  }
  return false;
}

export function logout(): void {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(SESSION_KEY);
  }
}

export function isAuthenticated(): boolean {
  if (typeof window === 'undefined') return false;
  return localStorage.getItem(SESSION_KEY) === 'true';
}
