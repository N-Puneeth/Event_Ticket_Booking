// The server answers 503 with a JSON body when only the database is down,
// so treat that as data rather than a failed request.
export async function getHealth() {
  const response = await fetch('/api/health');

  if (!response.ok && response.status !== 503) {
    throw new Error(`API responded with ${response.status}`);
  }

  return response.json();
}
