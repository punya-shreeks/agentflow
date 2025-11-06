const GITHUB_TOKEN = process.env.GITHUB_TOKEN || ""

function headers() {
  if (!GITHUB_TOKEN) throw new Error("GITHUB_TOKEN not configured")
  return {
    Authorization: `token ${GITHUB_TOKEN}`,
    Accept: "application/vnd.github+json",
    "Content-Type": "application/json",
  }
}

export function parseRepoUrl(url: string): { owner: string; repo: string } | null {
  try {
    const u = new URL(url)
    const parts = u.pathname.replace(/^\//, "").split("/")
    if (parts.length >= 2) return { owner: parts[0], repo: parts[1].replace(/\.git$/, "") }
    return null
  } catch {
    return null
  }
}

export async function getDefaultBranch(owner: string, repo: string): Promise<string> {
  const r = await fetch(`https://api.github.com/repos/${owner}/${repo}`, { headers: headers() })
  if (!r.ok) throw new Error("Failed to fetch repo")
  const j = await r.json()
  return j.default_branch as string
}

export async function getRefSha(owner: string, repo: string, ref: string): Promise<string> {
  const r = await fetch(`https://api.github.com/repos/${owner}/${repo}/git/ref/heads/${ref}`, { headers: headers() })
  if (!r.ok) throw new Error("Failed to fetch ref")
  const j = await r.json()
  return j.object.sha as string
}

export async function createBranch(owner: string, repo: string, newBranch: string, fromSha: string): Promise<void> {
  const r = await fetch(`https://api.github.com/repos/${owner}/${repo}/git/refs`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({ ref: `refs/heads/${newBranch}`, sha: fromSha }),
  })
  if (r.status !== 201) throw new Error("Failed to create branch")
}

export async function getFile(owner: string, repo: string, path: string, ref: string): Promise<{ sha: string; content: string }> {
  const r = await fetch(`https://api.github.com/repos/${owner}/${repo}/contents/${encodeURIComponent(path)}?ref=${encodeURIComponent(ref)}`, { headers: headers() })
  if (!r.ok) throw new Error("Failed to get file")
  const j = await r.json()
  const b64 = j.content as string
  const content = Buffer.from(b64, "base64").toString("utf-8")
  return { sha: j.sha as string, content }
}

export async function putFile(owner: string, repo: string, path: string, branch: string, message: string, content: string, sha?: string): Promise<void> {
  const r = await fetch(`https://api.github.com/repos/${owner}/${repo}/contents/${encodeURIComponent(path)}`, {
    method: "PUT",
    headers: headers(),
    body: JSON.stringify({ message, content: Buffer.from(content, "utf-8").toString("base64"), branch, sha }),
  })
  if (r.status !== 201 && r.status !== 200) throw new Error("Failed to put file")
}

export async function createPR(owner: string, repo: string, head: string, base: string, title: string, body: string): Promise<string> {
  const r = await fetch(`https://api.github.com/repos/${owner}/${repo}/pulls`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({ title, head, base, body }),
  })
  if (!r.ok) throw new Error("Failed to create PR")
  const j = await r.json()
  return j.html_url as string
}