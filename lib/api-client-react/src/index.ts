import { useMutation } from "@tanstack/react-query";
import {
  GenerateNovelOpeningBody,
  GenerateNovelOpeningResponse,
  type GenerateNovelOpeningBodyType,
  type GenerateNovelOpeningResponseType,
} from "@workspace/api-zod";

type GenerateNovelOpeningArgs = {
  data: GenerateNovelOpeningBodyType;
};

async function generateNovelOpening({
  data,
}: GenerateNovelOpeningArgs): Promise<GenerateNovelOpeningResponseType> {
  const payload = GenerateNovelOpeningBody.parse(data);
  const response = await fetch("/api/generate", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const raw = await response.text();
  const json = raw ? JSON.parse(raw) : null;

  if (!response.ok) {
    throw new Error(
      typeof json?.error === "string"
        ? json.error
        : "\u751f\u6210\u5931\u8d25\uff0c\u670d\u52a1\u7aef\u8fd4\u56de\u4e86\u65e0\u6548\u54cd\u5e94\u3002",
    );
  }

  return GenerateNovelOpeningResponse.parse(json);
}

export function useGenerateNovelOpening() {
  return useMutation({
    mutationFn: generateNovelOpening,
  });
}
