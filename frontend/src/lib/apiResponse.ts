export async function readApiJson(response: Response) {
  try {
    return await response.json();
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new Error(
        'The backend API is unavailable or /api requests are not routed to it. Deploy the backend and configure Vercel to route /api requests to that service.',
      );
    }
    throw error;
  }
}
