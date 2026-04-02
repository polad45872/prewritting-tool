import { Router, type IRouter } from "express";
import OpenAI from "openai";
import {
  GenerateNovelOpeningBody,
  type GenerateNovelOpeningBodyType,
} from "@workspace/api-zod";

const router: IRouter = Router();

const MIN_CHARS = 200;
const MAX_CHARS = 400;

const moodSemanticProfiles = {
  "warm-calm": {
    coreFeeling: ["柔和", "靠近", "放松", "含蓄"],
    openingDirection: [
      "从日常细节进入",
      "从人物关系的微小互动进入",
      "从一个安静动作或轻微异常进入",
    ],
    avoid: ["不要突然抛强冲突", "不要一开头就制造强惊悚", "不要节奏过猛"],
  },
  "cold-calm": {
    coreFeeling: ["疏离", "克制", "安静中的异样", "冷淡"],
    openingDirection: [
      "从环境、光线、空间感进入",
      "从不协调的细节进入",
      "从人物的观察进入",
    ],
    avoid: ["不要过热", "不要过多情绪外放", "不要直接爆发冲突"],
  },
  "warm-tense": {
    coreFeeling: ["贴近", "发热", "不安", "逼仄"],
    openingDirection: [
      "从关系压力进入",
      "从身体感受进入",
      "从日常中的不对劲进入",
    ],
    avoid: ["不要写得太冷旁观", "不要太松散", "不要一上来就完全失控"],
  },
  "cold-tense": {
    coreFeeling: ["冰冷", "压迫", "危险", "异质感"],
    openingDirection: [
      "从异常征兆进入",
      "从空间压迫进入",
      "从陌生感或违和感进入",
    ],
    avoid: ["不要太温吞", "不要太柔软", "不要铺太多普通日常"],
  },
} as const;

const focusSemanticProfiles = {
  relationship: {
    coreFocus: "由人与人之间的关系张力、误解、隐瞒、靠近或疏离引发开头。",
    openingDirection: [
      "优先从人物互动、距离变化、语气和动作细节进入",
      "让外部事物服务于关系状态",
    ],
    avoid: ["不要把重点放在纯环境描写", "不要让外部事件喧宾夺主"],
  },
  scene: {
    coreFocus: "由环境、空间、物件、天气、声音或外部事件引发开头。",
    openingDirection: [
      "优先从场景、空间感、外部变化或异常征兆进入",
      "人物先作为观察者或承受者出现",
    ],
    avoid: ["不要先陷入大段心理独白", "不要让人物关系喧宾夺主"],
  },
  emotion: {
    coreFocus: "由人物自身的情感、心理波动、压抑感、欲望、恐惧或执念引发开头。",
    openingDirection: [
      "优先从人物主观感受、身体反应或意识偏移进入",
      "外部世界作为情绪触发器或映照物出现",
    ],
    avoid: ["不要把重点放在纯客观场景说明", "不要一开始安排过多外部事件推进"],
  },
} as const;

const relationshipFrameworks = {
  relationship: [
    "让关键词组织成人与人之间的误解、秘密或疏离关系。",
    "让关键词像是同一段关系裂缝里不断浮现出来的线索。",
    "让至少一个关键词逼近人物试图隐瞒的关系真相。",
  ],
  scene: [
    "让关键词组织成同一场景中的空间线索与异常发现。",
    "让关键词分别落在环境、物件、声音或外部变化上，形成现场感。",
    "让关键词像一处场景里逐步被察觉的异样细节。",
  ],
  emotion: [
    "以人物当下的情绪为起点，让第一个关键词触发情绪波动，第二个关键词承接为身体反应，第三个关键词转化为外部感知异常，后续关键词继续扩散这一情绪。",
    "关键词之间必须存在可感知的递进关系，而不是各自服务于氛围描写。",
    "外部世界要呈现为人物情绪不断外溢后的结果。",
    "不要把情绪写成柔性的抒情背景，而要让它成为连接所有关键词的组织力量。",
  ],
} as const;

function normalizeText(text: string) {
  return text.replace(/\r\n/g, "\n").trim();
}

function stripFormattingMarks(text: string) {
  return text
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/__(.*?)__/g, "$1")
    .replace(/`([^`]+)`/g, "$1");
}

function getParagraphCount(text: string) {
  const normalized = normalizeText(text);
  if (!normalized) {
    return 0;
  }

  return normalized
    .split(/\n+/)
    .map((part) => part.trim())
    .filter(Boolean).length;
}

function getCharCount(text: string) {
  return normalizeText(text).replace(/\s+/g, "").length;
}

function validateOpening(text: string) {
  const paragraphCount = getParagraphCount(text);
  const charCount = getCharCount(text);
  const issues: string[] = [];

  if (paragraphCount !== 1) {
    issues.push(`当前输出共有 ${paragraphCount} 段，必须压缩为单段。`);
  }

  if (charCount < MIN_CHARS || charCount > MAX_CHARS) {
    issues.push(
      `当前输出约 ${charCount} 字，必须控制在 ${MIN_CHARS}-${MAX_CHARS} 字之间。`,
    );
  }

  return {
    isValid: issues.length === 0,
    issues,
    charCount,
    paragraphCount,
  };
}

function pickRelationshipFramework(
  focusType: GenerateNovelOpeningBodyType["focusType"],
) {
  const options = relationshipFrameworks[focusType];
  const index = Math.floor(Math.random() * options.length);
  return options[index];
}

function buildKeywordSemantics(
  keywordNodes: GenerateNovelOpeningBodyType["keywordNodes"],
) {
  const ordered = [...keywordNodes].sort((a, b) => a.order - b.order);

  return {
    orderedKeywords: ordered.map((node) => node.label),
    primaryKeywords: ordered
      .filter((node) => node.weight >= 0.7)
      .map((node) => node.label),
    secondaryKeywords: ordered
      .filter((node) => node.weight >= 0.35 && node.weight < 0.7)
      .map((node) => node.label),
    backgroundKeywords: ordered
      .filter((node) => node.weight < 0.35)
      .map((node) => node.label),
  };
}

function buildUserPrompt(data: GenerateNovelOpeningBodyType) {
  const moodProfile = moodSemanticProfiles[data.moodQuadrant.quadrant];
  const focusProfile = focusSemanticProfiles[data.focusType];
  const relationshipInstruction = pickRelationshipFramework(data.focusType);
  const keywordSemantics = buildKeywordSemantics(data.keywordNodes);

  const primaryKeywords =
    keywordSemantics.primaryKeywords.join("、") || "无";
  const secondaryKeywords =
    keywordSemantics.secondaryKeywords.join("、") || "无";
  const backgroundKeywords =
    keywordSemantics.backgroundKeywords.join("、") || "无";
  const orderedKeywords = keywordSemantics.orderedKeywords.join(" → ");

  const revisionBlock = data.revisionInstruction
    ? `\n额外微调要求：\n- ${data.revisionInstruction}`
    : "";

  return `请根据以下设定创作一段小说开头：

情绪象限：
- 温度：${data.moodQuadrant.temperature}
- 张力：${data.moodQuadrant.tension}
- 主感觉：${moodProfile.coreFeeling.join("、")}
- 开头方向：${moodProfile.openingDirection.join("；")}
- 避免：${moodProfile.avoid.join("；")}

触发偏向：
- 核心方式：${focusProfile.coreFocus}
- 建议方向：${focusProfile.openingDirection.join("；")}
- 避免：${focusProfile.avoid.join("；")}

关键词节点：
- 从左到右顺序：${orderedKeywords}
- 核心关键词：${primaryKeywords}
- 次关键词：${secondaryKeywords}
- 背景关键词：${backgroundKeywords}
- 隐藏结构要求：${relationshipInstruction}

叙事要求：
1. 使用${data.pov}叙述。
2. 只输出一个自然段。
3. 总字数严格控制在 ${MIN_CHARS}-${MAX_CHARS} 字之间。
4. 这只是开头段落，只负责起势、建立氛围、引出下文，不要把情节写得过于完整。
5. 优先围绕核心关键词展开，背景关键词作为陪衬、回响或尾部提示。
6. 关键词整体进入顺序尽量参考从左到右，但不要机械点名列举。
7. 不要写出明显的“关键词串联痕迹”，不要让读者感觉你是在按清单依次填词；关键词只应作为隐含的组织骨架，自然融入叙述。
8. 直接输出小说正文，不要加标题或说明。${revisionBlock}

请直接输出小说开头：`;
}

const systemPrompt = `你是一名擅长创作中文小说开篇的专业作者。
你必须把用户提供的结构化交互信息，解释成真正可执行的写作策略，而不是机械复述字段。

写作时严格遵守以下原则：
1. 只输出一个自然段，不允许分段，不允许使用空行。
2. 总字数严格控制在 ${MIN_CHARS}-${MAX_CHARS} 字之间。
3. 这只是“开头段落”，作用是起势、建立氛围、引出下文，不要把情节展开得过于完整。
4. 前 3 句内必须出现足以让读者继续读下去的信息点，但不要直接把事件讲透。
5. 多用场景、动作、感官细节和人物当下状态承载信息，少做抽象说明。
6. 不要空泛抒情，不要先讲大道理，不要写成简介、大纲、设定说明。
7. 关键词必须形成主次关系与进入顺序，不要平均使用。
8. 直接输出正文，不加标题，不加引号，不加解释。
9. 禁止使用 Markdown 或任何强调符号，尤其不要出现 **关键词**、__关键词__、反引号包裹词语、项目符号标题或标签式提示。
10. 禁止写出明显的关键词拼接感、罗列感、填词感，不能让句子看起来像按顺序把关键词硬塞进去。
11. 生成结果中不得出现具体人名、明确身份称谓、具体地点名，避免使用任何可直接指向特定人物或场所的专有名词。
12. 同样避免出现可识别的年龄、职业、学校、城市、国家、组织名称，除非用户明确要求；优先用模糊、匿名、非指认性的表达。`;

router.post("/generate", async (req, res): Promise<void> => {
  try {
    if (!process.env.DEEPSEEK_API_KEY) {
      req.log.error("DEEPSEEK_API_KEY is not set");
      res.status(500).json({
        error: "服务器配置错误：未设置 DEEPSEEK_API_KEY，请联系管理员。",
      });
      return;
    }

    const parsed = GenerateNovelOpeningBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: "请求参数有误：" + parsed.error.message,
      });
      return;
    }

    const client = new OpenAI({
      apiKey: process.env.DEEPSEEK_API_KEY,
      baseURL: "https://api.deepseek.com",
    });

    const userPrompt = buildUserPrompt(parsed.data);

    const firstResponse = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    });

    let text = stripFormattingMarks(
      firstResponse.choices[0]?.message?.content?.trim() ?? "",
    );

    if (!text) {
      req.log.error({ response: firstResponse }, "DeepSeek returned empty content");
      res.status(502).json({
        error: "生成失败，模型未返回有效内容。",
      });
      return;
    }

    const firstValidation = validateOpening(text);

    if (!firstValidation.isValid) {
      req.log.warn(
        {
          charCount: firstValidation.charCount,
          paragraphCount: firstValidation.paragraphCount,
          issues: firstValidation.issues,
        },
        "Generated opening failed validation; retrying once",
      );

      const retryResponse = await client.chat.completions.create({
        model: "deepseek-chat",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
          { role: "assistant", content: text },
          {
            role: "user",
            content:
              `上一次输出不符合要求：${firstValidation.issues.join(" ")}` +
              ` 请重写为单段、${MIN_CHARS}-${MAX_CHARS}字的开头段落，保持用户选定的情绪象限、触发偏向与关键词主次关系。`,
          },
        ],
      });

      const retryText = stripFormattingMarks(
        retryResponse.choices[0]?.message?.content?.trim() ?? "",
      );
      if (retryText) {
        text = retryText;
      }
    }

    res.json({ text });
  } catch (error) {
    req.log.error({ err: error }, "Failed to generate novel opening");
    res.status(500).json({
      error: "生成失败，模型调用异常，请稍后再试。",
    });
  }
});

export default router;
