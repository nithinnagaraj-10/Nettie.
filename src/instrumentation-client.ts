import { initBotId } from "botid/client/core";

// Invisible bot protection for the AI endpoints only (they cost money per call).
initBotId({
  protect: [
    { path: "/api/understand", method: "POST" },
    { path: "/api/translate", method: "POST" },
    { path: "/api/ocr", method: "POST" },
    { path: "/api/model-probe", method: "POST" },
  ],
});
