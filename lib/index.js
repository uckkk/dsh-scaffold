// dsh-scaffold — 项目脚手架（DeepSeek Harness）。
// 生成 LICENSE / .gitignore / .editorconfig 等常见项目文件。纯 Node。
import { defineTool } from "@deepseek-ai/dsh-tools";
import { writeFile } from "node:fs/promises";
import { join } from "node:path";

const name = "项目脚手架";
const inject = ["tools"];

const LICENSES = {
  MIT: (year, author) => `MIT License

Copyright (c) ${year} ${author}

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.`,
  ISC: (year, author) => `ISC License

Copyright (c) ${year} ${author}

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY
AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM
LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR
OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR
PERFORMANCE OF THIS SOFTWARE.`,
  Unlicense: () => `This is free and unencumbered software released into the public domain.

Anyone is free to copy, modify, publish, use, compile, sell, or distribute this
software, either in source code form or as a compiled binary, for any purpose,
commercial or non-commercial, and by any means.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND.`,
};

const GITIGNORES = {
  node: "node_modules/\n*.log\n.env\n.env.local\n.DS_Store\ncoverage/\ndist/\nbuild/\n",
  python: "__pycache__/\n*.pyc\n.venv/\nvenv/\n*.egg-info/\ndist/\nbuild/\n.DS_Store\n.env\n",
  go: "*.exe\n*.test\n*.out\nbin/\nvendor/\n.DS_Store\n",
  react: "node_modules/\nbuild/\ndist/\n.env\n.env.local\n.DS_Store\nnpm-debug.log*\n",
  java: "target/\n*.class\n*.jar\n.idea/\n*.iml\n.DS_Store\n",
  vue: "node_modules/\ndist/\n.env\n.env.local\n.DS_Store\n",
};

const EDITORCONFIG = `root = true

[*]
charset = utf-8
end_of_line = lf
insert_final_newline = true
indent_style = space
indent_size = 2

[*.md]
trim_trailing_whitespace = false
`;

async function apply(ctx, _config) {
  ctx.tools.register(defineTool({
    name: "generate_license",
    description:
      "生成 LICENSE 文件（MIT / ISC / Unlicense）。`type` 选许可证；`author` 传版权人；`year` 默认当前年份；`outFile` 默认 ./LICENSE。用于新项目快速添加开源许可证。",
    parameters: {
      type: { type: "string", enum: ["MIT", "ISC", "Unlicense"], description: "许可证类型，默认 MIT。" },
      author: { type: "string", description: "版权人。" },
      year: { type: "integer", description: "年份，默认当前年。" },
      outFile: { type: "string", description: "输出文件，默认 ./LICENSE。" },
    },
    output: {
      schema: { type: "object", additionalProperties: false, properties: { file: { type: "string", required: true }, type: { type: "string", required: true } } },
      render: (_args, value) => [{ type: "text", text: `已生成 ${value.file}（${value.type}）` }],
    },
    execute: async (args) => {
      const type = args.type || "MIT";
      const gen = LICENSES[type];
      if (!gen) throw new Error(`不支持：${type}`);
      const year = args.year || new Date().getFullYear();
      const author = args.author || "";
      const file = args.outFile || "./LICENSE";
      await writeFile(file, gen(year, author) + "\n", "utf8");
      return { file, type };
    },
  }));

  ctx.tools.register(defineTool({
    name: "generate_gitignore",
    description:
      "生成 .gitignore 文件。`stack` 传语言/技术栈（node/python/go/react/vue/java），多个用逗号分隔。`outFile` 默认 ./.gitignore。",
    parameters: {
      stack: { type: "string", required: true, description: "技术栈，如 node 或 node,python。" },
      outFile: { type: "string", description: "输出文件，默认 ./.gitignore。" },
    },
    output: {
      schema: { type: "object", additionalProperties: false, properties: { file: { type: "string", required: true }, stacks: { type: "array", required: true, items: { type: "string" } } } },
      render: (_args, value) => [{ type: "text", text: `已生成 ${value.file}（${value.stacks.join(", ")}）` }],
    },
    execute: async (args) => {
      const stacks = String(args.stack).split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
      const content = stacks.map((s) => GITIGNORES[s] || "").filter(Boolean).join("\n");
      if (!content) throw new Error(`不支持的技术栈：${args.stack}（支持 node/python/go/react/vue/java）`);
      const file = args.outFile || "./.gitignore";
      await writeFile(file, content, "utf8");
      return { file, stacks };
    },
  }));

  ctx.tools.register(defineTool({
    name: "generate_editorconfig",
    description: "生成 .editorconfig 文件（统一缩进/换行/字符集）。`outFile` 默认 ./.editorconfig。",
    parameters: {
      outFile: { type: "string", description: "输出文件，默认 ./.editorconfig。" },
    },
    output: {
      schema: { type: "object", additionalProperties: false, properties: { file: { type: "string", required: true } } },
      render: (_args, value) => [{ type: "text", text: `已生成 ${value.file}` }],
    },
    execute: async (args) => {
      const file = args.outFile || "./.editorconfig";
      await writeFile(file, EDITORCONFIG, "utf8");
      return { file };
    },
  }));
}

export { apply, inject, name };
