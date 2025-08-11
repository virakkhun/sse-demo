Deno.serve(async (req) => {
  const { pathname } = new URL(req.url);

  if (pathname === "/events") {
    const body = new ReadableStream({
      start(controller) {
        const interval = setInterval(() => {
          const data = `data: ${new Date().toLocaleTimeString()}\n\n`;
          controller.enqueue(data);
        }, 1000);

        req.signal.addEventListener("abort", () => {
          clearInterval(interval);
          controller.close();
          console.info("user abourt sse");
        });
      },
    });
    return new Response(body.pipeThrough(new TextEncoderStream()), {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  }

  if (pathname === "/") {
    const html = await Deno.readTextFile("./index.html");
    return new Response(html, {
      headers: { "Content-Type": "text/html" },
    });
  }

  return new Response("Not found", { status: 404 });
});
