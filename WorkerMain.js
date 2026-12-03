// VYQA GitHub deployment trigger
export default {
  async fetch(request, env) {
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    if (request.method !== "POST") {
      return Response.json(
        { error: "Please send a POST request." },
        { status: 405, headers: corsHeaders }
      );
    }

    try {
      const body = await request.json();
      const message = typeof body.message === "string"
        ? body.message.trim()
        : "";

      if (!message || message.length > 4000) {
        return Response.json(
          { error: "Enter a message up to 4000 characters." },
          { status: 400, headers: corsHeaders }
        );
      }

      const result = await env.AI.run(
        "@cf/meta/llama-3.1-8b-instruct",
        {
          messages: [
            {
              role: "system",
              content: "You are VYQA AI, a helpful and privacy-conscious assistant. Never claim you can control the user's phone or access apps unless authorized integrations exist."
            },
            { role: "user", content: message }
          ],
          max_tokens: 500
        }
      );

      return Response.json(
        { answer: result.response },
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    } catch (error) {
      return Response.json(
        { error: "AI request failed. Check the Workers AI binding and model availability." },
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" }
        }
      );
    }
  }
};
