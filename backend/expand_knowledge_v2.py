"""
Expand knowledge base with Niuke interview content.
Run: cd backend && python expand_knowledge_v2.py
"""
import json
import os

script_dir = os.path.dirname(os.path.abspath(__file__))
json_path = os.path.join(script_dir, "seed_data.json")

with open(json_path, "r", encoding="utf-8") as f:
    data = json.load(f)

# New entries from Niuke scraping - topics not well covered in existing data
new_entries = [
    # === 浏览器原理 ===
    {
        "category": "浏览器",
        "question": "从输入 URL 到页面渲染的完整过程",
        "answer": "这是前端面试必考题，考察知识广度和深度。\n\n1. URL 解析：判断是搜索还是网址，补全协议\n2. DNS 查询（逐级缓存）：浏览器 DNS 缓存 → OS 缓存 → 路由器缓存 → ISP DNS 服务器\n3. TCP 三次握手：SYN → SYN-ACK → ACK；HTTPS 额外 TLS 握手\n4. 发送 HTTP 请求：请求行 + 请求头 + 请求体\n5. 服务器处理并返回响应\n6. 浏览器解析渲染：\n   - 解析 HTML → DOM 树\n   - 解析 CSS → CSSOM 树（CSS 阻塞渲染）\n   - 遇到 script 标签：阻塞 DOM 解析（除非 async/defer）\n   - DOM + CSSOM → Render Tree\n   - Layout（布局/重排）：计算每个元素的位置和大小\n   - Paint（绘制）：绘制像素\n   - Composite（合成）：分层合并显示\n7. 四次挥手关闭 TCP 连接\n\n关键优化点：DNS 预解析、CSS 放 head、JS 放底部、async vs defer、关键渲染路径最小化。",
        "tags": ["URL渲染", "DNS", "TCP", "渲染流程", "关键渲染路径", "CRP"],
        "difficulty": "高级"
    },
    {
        "category": "浏览器",
        "question": "浏览器的多进程架构和渲染进程中的多线程",
        "answer": "现代浏览器（Chrome/Edge）采用多进程架构。\n\n主要进程：\n1. 浏览器主进程：唯一，负责 UI、管理进程创建销毁、网络请求、存储管理\n2. GPU 进程：处理 GPU 任务（CSS 3D、WebGL、视频解码）\n3. 网络进程：负责网络请求\n4. 渲染进程：每个标签页一个（站点隔离），负责页面渲染、脚本执行、事件处理，沙箱隔离\n5. 插件进程：每个插件一个进程\n\n渲染进程中的多线程：\n- GUI 渲染线程：解析 HTML/CSS，构建 Render Tree，Layout，Paint\n- JS 引擎线程：执行 JavaScript（与 GUI 线程互斥 → JS 阻塞渲染）\n- 事件触发线程：管理事件循环的宏任务队列\n- 定时器线程：管理 setTimeout/setInterval\n- 异步 HTTP 请求线程：处理 XHR/fetch\n\n为什么 JS 是单线程：JS 最初设计用于操作 DOM，多线程操作 DOM 会导致复杂的同步问题。虽然单线程但通过事件循环实现异步。\n\n为什么 GUI 和 JS 互斥：JS 可以操作 DOM，如果在渲染过程中修改会导致不一致。因此 JS 执行时 GUI 暂停，这也是为什么 CSS 放 head、JS 放底部的原因。",
        "tags": ["浏览器", "多进程", "渲染进程", "GUI线程", "JS引擎", "沙箱"],
        "difficulty": "中级"
    },
    {
        "category": "浏览器",
        "question": "重排（Reflow）和重绘（Repaint）的区别及优化策略",
        "answer": "浏览器渲染流水线：DOM + CSSOM → Render Tree → Layout → Paint → Composite\n\n重排（Reflow）：\n- 元素的几何属性（位置、尺寸）变化，浏览器重新计算布局\n- 一定会触发重绘，成本高\n- 触发操作：增删 DOM、改变尺寸、改变窗口大小、读取 offsetTop/scrollTop 等属性、修改字体\n\n重绘（Repaint）：\n- 元素的视觉属性（颜色、背景、阴影）变化，不改变布局，成本相对低\n- 触发操作：color、background-color、box-shadow、visibility、outline\n\n优化策略：\n1. 批量修改 DOM：使用 documentFragment、先 display:none 再修改、使用 cloneNode\n2. 避免强制同步布局：不要混合读写样式属性，先批量读再批量写，requestAnimationFrame 中统一更新\n3. CSS 优化：使用 transform/opacity 实现动画（只触发 Composite，不触发 Layout/Paint），使用 will-change 提示浏览器创建独立图层，动画元素脱离文档流\n4. 减少重排范围：使用 contain 属性限制重排范围\n5. 使用 CSS Triggers 网站查询各属性的触发成本",
        "tags": ["重排", "重绘", "回流", "Layout", "Paint", "Composite", "性能优化"],
        "difficulty": "中级"
    },
    {
        "category": "浏览器",
        "question": "浏览器存储方案对比：cookie、localStorage、sessionStorage、IndexedDB",
        "answer": "Cookie：~4KB，可设置过期时间，每次请求自动携带（增加请求体积），主要用于身份认证。属性：httpOnly（防 XSS）、Secure（仅 HTTPS）、SameSite（防 CSRF）。\n\nlocalStorage：~5MB，永久存储（不手动清除不会过期），同步 API（大操作阻塞主线程），同源共享，适合用户偏好设置/主题。\n\nsessionStorage：~5MB，标签页关闭即清除，不同标签页（即使是同源）不共享，适合临时状态（如表单草稿、多步骤向导）。API 与 localStorage 相同。\n\nIndexedDB：无上限（需用户授权），NoSQL 数据库，支持事务/索引/游标，异步 API，适合大量结构化数据（离线应用、缓存文件）。常用封装库：idb、Dexie.js。\n\n选择建议：认证用 httpOnly Cookie，简单配置用 localStorage，临时状态用 sessionStorage，大量数据用 IndexedDB。\n\n新趋势：CHIPS（分区 Cookie）、Storage Buckets。",
        "tags": ["Cookie", "localStorage", "sessionStorage", "IndexedDB", "浏览器存储"],
        "difficulty": "初级"
    },
    # === 性能优化 ===
    {
        "category": "性能优化",
        "question": "前端性能指标：FP、FCP、LCP、TTI、CLS 详解",
        "answer": "Google Web Vitals 定义了核心性能指标：\n\nFP（First Paint）：首次绘制任何像素的时间点。\n\nFCP（First Contentful Paint）：首次绘制任何内容（文字/图片/Canvas）的时间，衡量用户看到第一个内容的速度。\n\nLCP（Largest Contentful Paint）：最大内容绘制时间，Core Web Vital 之一。测量视口内最大的图片/文本块/视频的渲染时间。Google 建议 LCP < 2.5 秒。优化：预加载关键图片、使用 CDN、压缩资源、SSR。\n\nFID（First Input Delay）：首次输入延迟，测量用户首次交互到浏览器响应的时间。Google 建议 FID < 100ms。优化：代码分割、减少 JS 执行时间、Web Worker。\n\nINP（Interaction to Next Paint）：FID 的替代指标（2024 年 3 月起成为 Core Web Vital），衡量整个页面生命周期内的交互延迟。INP < 200ms。\n\nTTI（Time to Interactive）：页面完全可交互的时间，要求 FCP 已完成、无长任务（>50ms）。\n\nTBT（Total Blocking Time）：FCP 到 TTI 之间，主线程被长任务阻塞的总时间。\n\nCLS（Cumulative Layout Shift）：累积布局偏移，Core Web Vital 之一。测量页面生命周期内所有意外布局偏移的总和。Google 建议 CLS < 0.1。优化：设置图片/视频/广告位的宽高、避免在现有内容上方插入内容、使用 transform 动画而不是修改 top/left。\n\n测量工具：Lighthouse、PageSpeed Insights、Web Vitals 库、Chrome DevTools Performance 面板、CrUX（Chrome User Experience Report）。",
        "tags": ["性能指标", "LCP", "FID", "INP", "CLS", "Core Web Vitals", "Web Vitals"],
        "difficulty": "高级"
    },
    {
        "category": "性能优化",
        "question": "虚拟列表（Virtual List）的实现原理和性能分析",
        "answer": "虚拟列表用于渲染大量数据时保持高性能，只渲染可视区域内的元素。\n\n核心原理：\n1. 计算可视区域可容纳的元素数量（visibleCount = containerHeight / itemHeight）\n2. 只渲染可视区域内及前后少量缓冲的元素\n3. 通过 transform: translateY(offset) 将元素定位到正确位置\n4. 通过占位容器撑开总高度（totalHeight = totalCount * itemHeight）\n\n实现步骤：\n1. 监听滚动事件（或 IntersectionObserver）\n2. 计算 startIndex = Math.floor(scrollTop / itemHeight)\n3. 计算 endIndex = startIndex + visibleCount + bufferCount\n4. 渲染 [startIndex, endIndex] 范围的元素\n5. 偏移量 = startIndex * itemHeight\n\n性能关键：滚动事件节流（requestAnimationFrame）；使用 transform 而非 top 实现偏移（避免重排）；每个列表项固定高度最简单；动态高度需要维护每项的高度缓存，通过二分查找确定 startIndex。\n\nReact 方案：react-window（轻量）、react-virtualized（功能全）、@tanstack/react-virtual（Headless 方案，更灵活）。\n\n常见问题：快速滚动时的白屏 → 增大缓冲区；动态高度不准确 → 用 ResizeObserver 测量实际高度并更新缓存。",
        "tags": ["虚拟列表", "性能优化", "滚动", "大列表", "Virtual List", "react-window"],
        "difficulty": "高级"
    },
    {
        "category": "性能优化",
        "question": "图片懒加载的实现：IntersectionObserver vs loading=lazy",
        "answer": "图片懒加载可以显著减少首屏加载时间和带宽消耗。\n\nIntersectionObserver 方案（推荐）：\nconst observer = new IntersectionObserver((entries) => {\n  entries.forEach(entry => {\n    if (entry.isIntersecting) {\n      const img = entry.target;\n      img.src = img.dataset.src;\n      observer.unobserve(img);\n    }\n  });\n}, { rootMargin: '100px' }); // 提前 100px 开始加载\n\n优势：浏览器原生 API，性能好；不随滚动频率触发；自动处理元素可见性计算；rootMargin 可预加载。\n\nscroll 监听方案（传统）：需要手动节流，即使不可见也会执行，getBoundingClientRect 可能触发强制重排。\n\n现代替代方案：\n1. 浏览器原生 loading=\"lazy\"：<img src=\"image.jpg\" loading=\"lazy\" />。兼容性好（Chrome 77+、Safari 15.4+），最简单无需 JS，无法控制提前加载距离。\n2. content-visibility: auto（CSS）：浏览器自动跳过不可见元素的渲染，配合 contain-intrinsic-size 防止滚动条跳动。\n3. decoding=\"async\"：异步解码图片，不阻塞主线程。\n\n最佳实践：loading=\"lazy\" + decoding=\"async\" 覆盖大部分场景，需要提前加载控制的用 IntersectionObserver，复杂列表用虚拟滚动。",
        "tags": ["懒加载", "IntersectionObserver", "loading=lazy", "content-visibility", "性能优化"],
        "difficulty": "中级"
    },
    # === AI/Agent ===
    {
        "category": "AI应用开发",
        "question": "SSE（Server-Sent Events）vs WebSocket：为什么 AI 应用多用 SSE？",
        "answer": "SSE 和 WebSocket 都用于服务端推送，但设计理念不同。\n\nSSE 特点：单向通信（服务器→客户端）；基于 HTTP 协议，天然支持 HTTP/2 多路复用；自动重连（浏览器内置 reconnect 机制 + Last-Event-ID）；文本格式（data: ...）；EventSource API 简单易用；支持自定义事件类型。\n\nWebSocket 特点：全双工通信；独立协议（ws:// / wss://），需要 HTTP 升级握手；二进制帧支持；需要自己处理重连逻辑；连接状态需要心跳维持。\n\nChatGPT 等 AI 应用选择 SSE 的原因：\n1. AI 对话主要是服务端单向流式输出，不需要客户端频繁推数据\n2. SSE 部署简单——复用 HTTP 基础设施（Nginx/CDN/负载均衡器），无需特殊配置\n3. HTTP/2 多路复用使单连接多流式传输效率高\n4. 自动重连 + Last-Event-ID 天然支持断线续传\n5. 防火墙友好——有些企业网络会封锁 WebSocket\n\n实现要点：fetch + ReadableStream 读取流式数据；AbortController 控制取消；处理重连和错误恢复。",
        "tags": ["SSE", "WebSocket", "ChatGPT", "流式输出", "EventSource", "ReadableStream"],
        "difficulty": "高级"
    },
    {
        "category": "AI应用开发",
        "question": "RAG（检索增强生成）的完整流程和优化策略",
        "answer": "RAG 让 LLM 基于外部知识库回答问题，减少幻觉。\n\n核心流程：\n1. 文档加载（Document Loader）：加载 PDF/网页/数据库等文档\n2. 文本切分（Text Splitter）：按字符/句子/段落拆分，Chunk Size 和 Chunk Overlap 是关键参数（典型 512-1024 token chunk + 10-20% 重叠），语义切分 > 固定长度切分\n3. 向量化（Embedding）：用 Embedding 模型将文本转为语义向量\n4. 存入向量数据库（Vector Store）：Pinecone、Milvus、Chroma、Qdrant、FAISS\n5. 检索（Retrieval）：用户问题向量化 → 向量数据库相似度搜索 → 返回 Top-K 文档片断\n6. 增强生成：将检索到的文档片断拼入 Prompt 作为上下文，LLM 基于上下文回答问题\n\n高级优化技巧：\n- HyDE（Hypothetical Document Embeddings）：先生成假设答案再用它检索\n- Rerank：用更精准的模型对检索结果重新排序\n- Self-Query：LLM 将自然语言转为结构化查询\n- Multi-hop QA：多步推理检索\n- Graph RAG：用知识图谱取代向量相似度搜索\n- Small-to-Big：先检索小 chunk 定位，再返回更大的上下文\n\n评估指标：命中率（Hit Rate）、MRR（Mean Reciprocal Rank）、忠实度。",
        "tags": ["RAG", "Embedding", "向量数据库", "LLM", "检索增强生成", "Chunk"],
        "difficulty": "高级"
    },
    {
        "category": "AI Agent开发",
        "question": "MCP（Model Context Protocol）协议原理和应用",
        "answer": "MCP（Model Context Protocol）是 Anthropic 推出的 AI Agent 与工具/数据源之间的标准协议，类似\"AI 的 USB-C 接口\"。\n\n核心架构：\n- MCP Host：AI 应用（Claude Desktop、IDE、自定义 App）\n- MCP Client：运行在 Host 中，与 Server 通信\n- MCP Server：暴露工具/数据源的服务\n\n三种传输方式：\n1. stdio：Server 作为子进程运行，通过标准输入输出通信（本地开发最常用）\n2. HTTP + SSE：远程 Server，HTTP POST 发送请求，SSE 接收响应\n3. WebSocket：全双工实时通信\n\nServer 提供的三种能力：\n1. Tools（工具）：Agent 可调用的函数，类似 Function Calling。每个工具定义 name/description/inputSchema\n2. Resources（资源）：Agent 可读取的数据（文件、数据库记录、API 响应），通过 URI 标识\n3. Prompts（提示模板）：预定义的提示词模板\n\n为什么重要：\n- 标准化：不同 AI 应用使用相同的接口连接工具\n- 解耦：工具开发者只需实现 MCP Server，所有支持 MCP 的 AI 应用都能使用\n- 安全：工具在独立进程中运行，权限可控\n- 生态：类似 npm 的工具市场\n\n开发 MCP Server：使用 @anthropic-ai/mcp SDK（Node.js）或 mcp Python SDK，定义 tools/resources/prompts，运行服务即可。",
        "tags": ["MCP", "Model Context Protocol", "Agent", "工具调用", "Anthropic"],
        "difficulty": "高级"
    },
    {
        "category": "AI Agent开发",
        "question": "AI Agent 的安全问题和防护策略",
        "answer": "AI Agent 自主执行操作（调用 API、执行代码、访问数据库）带来了新的安全挑战。\n\n主要威胁：\n\n1. Prompt Injection（提示注入）：\n   - 攻击者通过输入恶意指令覆盖 Agent 的系统提示\n   - 间接注入：恶意内容存在于 Agent 访问的网页/文件中\n   - 防御：用户输入与系统提示分离、特殊分隔符标记、输入验证\n\n2. 工具滥用：\n   - Agent 被诱导执行危险操作（删除文件、发送敏感数据）\n   - 防御：权限最小化（只给必需的 API 权限）、操作确认（重要操作需人类审批）、操作审计日志\n\n3. 数据泄露：\n   - Agent 将敏感信息通过工具调用发送到外部\n   - 防御：数据脱敏、输出过滤、不将敏感数据放入 Agent 上下文\n\n4. 代码执行安全：\n   - Agent 生成并执行代码可能包含恶意逻辑\n   - 防御：沙箱执行（Docker 容器）、代码审查、资源限制（CPU/内存/网络/时间）\n\n5. 幻觉导致误操作：\n   - Agent 基于错误理解执行操作\n   - 防御：关键操作二次确认、操作结果验证、Human-in-the-Loop\n\n6. 无限循环和资源耗尽：\n   - Agent 陷入思考-行动循环无法退出\n   - 防御：设置最大步数限制、Token 预算、超时机制",
        "tags": ["AI Agent", "安全", "Prompt Injection", "沙箱", "Human-in-the-Loop"],
        "difficulty": "高级"
    },
    # === 手写代码 ===
    {
        "category": "JavaScript",
        "question": "手写 Promise.all、Promise.race、Promise.allSettled、Promise.any",
        "answer": "Promise 静态方法是手写高频题。\n\nPromise.all：全部成功才成功，一个失败就失败。\nfunction promiseAll(promises) {\n  return new Promise((resolve, reject) => {\n    if (!promises.length) return resolve([]);\n    const results = [];\n    let count = 0;\n    promises.forEach((p, i) => {\n      Promise.resolve(p).then(val => {\n        results[i] = val;\n        count++;\n        if (count === promises.length) resolve(results);\n      }, reject);\n    });\n  });\n}\n\nPromise.race：第一个完成的决定结果。\nfunction promiseRace(promises) {\n  return new Promise((resolve, reject) => {\n    promises.forEach(p => Promise.resolve(p).then(resolve, reject));\n  });\n}\n\nPromise.allSettled：等全部完成，不论成功失败。\nfunction promiseAllSettled(promises) {\n  return new Promise((resolve) => {\n    const results = [];\n    let count = 0;\n    promises.forEach((p, i) => {\n      Promise.resolve(p).then(\n        value => { results[i] = { status: 'fulfilled', value }; },\n        reason => { results[i] = { status: 'rejected', reason }; }\n      ).finally(() => {\n        count++;\n        if (count === promises.length) resolve(results);\n      });\n    });\n  });\n}\n\nPromise.any：第一个成功就成功，全部失败才失败（AggregateError）。\nfunction promiseAny(promises) {\n  return new Promise((resolve, reject) => {\n    const errors = [];\n    let count = 0;\n    promises.forEach((p, i) => {\n      Promise.resolve(p).then(resolve, err => {\n        errors[i] = err;\n        count++;\n        if (count === promises.length) reject(new AggregateError(errors, 'All promises were rejected'));\n      });\n    });\n  });\n}\n\n关键点：注意数组空判断；用 Promise.resolve 包装输入（兼容非 Promise 值）；结果保持顺序（用索引赋值而非 push）。",
        "tags": ["Promise.all", "Promise.race", "Promise.allSettled", "Promise.any", "手写代码"],
        "difficulty": "高级"
    },
    {
        "category": "JavaScript",
        "question": "手写 new 操作符的实现",
        "answer": "new 操作符的执行过程：\n\nfunction myNew(constructor, ...args) {\n  // 1. 创建一个新对象，原型指向构造函数的 prototype\n  const obj = Object.create(constructor.prototype);\n  \n  // 2. 执行构造函数，绑定 this\n  const result = constructor.apply(obj, args);\n  \n  // 3. 如果构造函数返回了对象，则返回该对象；否则返回新创建的对象\n  return result instanceof Object ? result : obj;\n}\n\n使用示例：\nfunction Person(name, age) {\n  this.name = name;\n  this.age = age;\n}\nconst p = myNew(Person, 'Alice', 25);\n// p.name === 'Alice', p instanceof Person === true\n\nnew 做了什么：\n1. 创建一个空对象\n2. 将该对象的 __proto__ 指向构造函数的 prototype\n3. 将构造函数的 this 绑定到该对象\n4. 执行构造函数中的代码\n5. 如果构造函数返回引用类型，则返回该引用类型；否则返回新创建的对象\n\n注意事项：\n- 箭头函数不能作为构造函数（没有 prototype）\n- 构造函数显式返回基本类型会被忽略\n- Object.create vs {} + Object.setPrototypeOf：前者一次完成，性能更好",
        "tags": ["new", "构造函数", "手写代码", "Object.create", "prototype"],
        "difficulty": "中级"
    },
    {
        "category": "JavaScript",
        "question": "实现一个 EventEmitter（发布订阅模式）",
        "answer": "发布订阅模式是 JS 中重要的设计模式，Node.js EventEmitter 的核心。\n\nclass EventEmitter {\n  constructor() {\n    this.events = {};\n  }\n  \n  on(event, listener) {\n    if (!this.events[event]) this.events[event] = [];\n    this.events[event].push(listener);\n    return this; // 支持链式调用\n  }\n  \n  off(event, listener) {\n    if (!this.events[event]) return this;\n    this.events[event] = this.events[event].filter(fn => fn !== listener);\n    return this;\n  }\n  \n  once(event, listener) {\n    const wrapper = (...args) => {\n      listener.apply(this, args);\n      this.off(event, wrapper);\n    };\n    return this.on(event, wrapper);\n  }\n  \n  emit(event, ...args) {\n    if (!this.events[event]) return false;\n    this.events[event].forEach(fn => fn.apply(this, args));\n    return true;\n  }\n  \n  listeners(event) {\n    return this.events[event] || [];\n  }\n  \n  removeAllListeners(event) {\n    delete this.events[event];\n    return this;\n  }\n}\n\n应用场景：\n- DOM 事件系统\n- Vue 的 EventBus（Vue2 中用 new Vue() 作为事件总线）\n- Node.js EventEmitter\n- React 组件通信（不推荐，用状态管理更好）\n- 微前端应用间通信\n\nvs Observer 模式：发布订阅有事件中心（解耦），观察者模式是 Subject 直接通知 Observer（耦合较高）。",
        "tags": ["EventEmitter", "发布订阅", "设计模式", "手写代码", "事件"],
        "difficulty": "中级"
    },
    {
        "category": "算法与数据结构",
        "question": "大数相加（字符串加法）",
        "answer": "JS 的 Number 类型最大安全整数为 2^53-1（约 9007199254740991），超过此范围的整数计算会丢失精度。大数相加用字符串模拟。\n\nfunction addStrings(num1, num2) {\n  let i = num1.length - 1;\n  let j = num2.length - 1;\n  let carry = 0;\n  const result = [];\n  \n  while (i >= 0 || j >= 0 || carry > 0) {\n    const n1 = i >= 0 ? +num1[i] : 0;\n    const n2 = j >= 0 ? +num2[j] : 0;\n    const sum = n1 + n2 + carry;\n    result.push(sum % 10);\n    carry = Math.floor(sum / 10);\n    i--;\n    j--;\n  }\n  \n  return result.reverse().join('');\n}\n\nBigInt（ES2020）：\nconst result = BigInt('9007199254740992') + BigInt('1');\n// 9007199254740993n\n// 注意：BigInt 不能与 Number 直接运算，不能用 Math 方法\n\n延伸：大数相乘、大数相减 也是类似思路（模拟竖式计算）。\n\n面试手写要点：从末位开始逐位相加；用 carry 记录进位；处理最后仍有进位的情况；字符串转数字用 +char 或 charCodeAt。",
        "tags": ["大数相加", "BigInt", "字符串", "精度", "算法"],
        "difficulty": "中级"
    },
    # === 后端开发 ===
    {
        "category": "后端开发",
        "question": "Spring Bean 的生命周期和循环依赖解决（三级缓存）",
        "answer": "Spring Bean 生命周期（简化版）：\n1. 实例化（Instantiation）：通过反射创建 Bean 实例\n2. 属性赋值（Populate）：依赖注入（@Autowired、setter）\n3. 初始化（Initialization）：@PostConstruct、InitializingBean.afterPropertiesSet、init-method\n4. 使用（In Use）：Bean 就绪可使用\n5. 销毁（Destruction）：@PreDestroy、DisposableBean.destroy、destroy-method\n\n循环依赖解决——三级缓存：\n- 一级缓存（singletonObjects）：完全初始化好的单例 Bean\n- 二级缓存（earlySingletonObjects）：早期引用（已实例化但未完成属性注入）\n- 三级缓存（singletonFactories）：ObjectFactory，可生成 Bean 的早期引用\n\n解决流程（A ↔ B 循环依赖）：\n1. 创建 A → 实例化 → 将 A 的 ObjectFactory 放入三级缓存\n2. A 依赖注入 B → 发现 B 不存在 → 创建 B\n3. B 实例化 → B 依赖注入 A → 从三级缓存获取 A 的早期引用 → 放入二级缓存\n4. B 初始化完成 → 放入一级缓存\n5. A 使用 B 完成初始化 → 放入一级缓存\n\n为什么需要三级缓存：\n- AOP 代理对象与原始对象不同，需要 ObjectFactory 在获取早期引用时决定返回代理还是原始对象\n- 只用两级缓存无法处理 AOP 场景\n\n构造器注入无法解决循环依赖：实例化阶段就需要依赖，此时还没有早期引用。解决方案：改用 @Lazy 或 setter 注入。",
        "tags": ["Spring", "Bean生命周期", "循环依赖", "三级缓存", "AOP"],
        "difficulty": "高级"
    },
    {
        "category": "后端开发",
        "question": "JVM 垃圾回收器：CMS 和 G1 的原理对比",
        "answer": "CMS（Concurrent Mark Sweep）旨在低延迟，G1（Garbage First）旨在可预测的暂停时间。\n\nCMS 流程：\n1. 初始标记（STW）：标记 GC Roots 直接关联的对象（快）\n2. 并发标记：与用户线程并发，遍历对象图（主要耗时阶段）\n3. 重新标记（STW）：修正并发标记期间变化的引用\n4. 并发清除：并发清理垃圾\n\nCMS 缺点：\n- 标记-清除算法产生内存碎片（可能触发 Full GC 改为 Serial 收集器）\n- 无法处理浮动垃圾（并发标记期间产生的垃圾）\n- 对 CPU 资源敏感\n\nG1 流程：\n- 将堆划分为大小相等的 Region（1-32MB）\n- 通过 Remembered Set 记录跨 Region 引用\n\n回收周期：\n1. 初始标记（STW，与 Young GC 一起）\n2. 根区域扫描（并发）\n3. 并发标记\n4. 重新标记（STW）\n5. 清理（STW，仅回收空 Region）\n6. 混合回收（Mixed GC）：回收 Young + 部分 Old Region（G1 核心优势）\n\nG1 优势：\n- 可预测的暂停时间（-XX:MaxGCPauseMillis 参数）\n- 避免全堆扫描\n- 内存整理（标记-整理 + 复制算法）\n\n选型：\n- JDK 9+ 默认 G1\n- 大堆（>4G）+ 低延迟 → G1\n- 小堆 + 低延迟 → CMS（但已废弃）\n- 超低延迟（<10ms）→ ZGC / Shenandoah（JDK 11+）",
        "tags": ["JVM", "GC", "CMS", "G1", "垃圾回收", "STW"],
        "difficulty": "高级"
    },
    # === 网络 ===
    {
        "category": "网络",
        "question": "TCP 流量控制和拥塞控制的区别",
        "answer": "流量控制（Flow Control）和拥塞控制（Congestion Control）是 TCP 的两个重要机制，目标不同。\n\n流量控制：防止发送方发送太快导致接收方缓冲区溢出。\n- 实现：滑动窗口，接收方在 ACK 中告知 rwnd（接收窗口大小）\n- 发送方发送的数据量不超过 rwnd\n- 如果 rwnd = 0，发送方停止发送，定期发送窗口探测报文\n- 是端到端的控制\n\n拥塞控制：防止过多数据注入网络造成网络拥塞。\n- 是全局性的控制（涉及所有主机和路由器）\n- 四种算法：\n  1. 慢启动（Slow Start）：cwnd 从 1 开始指数增长（每 RTT 翻倍），直到达到 ssthresh\n  2. 拥塞避免（Congestion Avoidance）：超过 ssthresh 后 cwnd 线性增长（每 RTT +1）\n  3. 快重传（Fast Retransmit）：收到 3 个重复 ACK 立即重传，不等待超时\n  4. 快恢复（Fast Recovery）：快重传后不降到 1，而是降到 ssthresh 的一半，直接进入拥塞避免\n\n区别：\n| | 流量控制 | 拥塞控制 |\n|---|---------|----------|\n| 目标 | 保护接收方 | 保护网络 |\n| 控制变量 | rwnd（接收方决定） | cwnd（发送方推断） |\n| 范围 | 端到端 | 全局 |\n| 发送窗口 | min(rwnd, cwnd) = 实际发送窗口 | |\n\n面试重点：两个机制共同决定了 TCP 的发送速率（取两者的较小值）。",
        "tags": ["TCP", "流量控制", "拥塞控制", "滑动窗口", "慢启动", "快重传"],
        "difficulty": "高级"
    },
    {
        "category": "网络",
        "question": "DNS 解析的完整过程",
        "answer": "DNS（Domain Name System）将域名解析为 IP 地址。\n\n解析顺序（逐级缓存）：\n1. 浏览器 DNS 缓存（chrome://net-internals/#dns）\n2. 操作系统 DNS 缓存（hosts 文件，Windows: C:\\Windows\\System32\\drivers\\etc\\hosts）\n3. 路由器 DNS 缓存\n4. ISP 的 DNS 服务器（递归查询）\n\nDNS 查询过程（ISP DNS 从根开始迭代查询）：\n1. 询问根域名服务器（.）：\"www.example.com 在哪？\"→ 返回 .com 顶级域名服务器地址\n2. 询问 .com 顶级域名服务器：\"example.com 在哪？\"→ 返回 example.com 权威 DNS 服务器地址\n3. 询问 example.com 权威 DNS：\"www.example.com 的 IP 是什么？\"→ 返回 IP\n\nDNS 记录类型：\n- A：域名 → IPv4\n- AAAA：域名 → IPv6\n- CNAME：域名 → 另一个域名（别名，如 www → 主域名）\n- MX：邮件服务器\n- NS：该域名的权威 DNS 服务器\n- TXT：文本记录（常用于域名验证、SPF 防垃圾邮件）\n\nDNS 优化：\n- DNS 预解析：<link rel=\"dns-prefetch\" href=\"//api.example.com\">\n- DNS 预连接：<link rel=\"preconnect\" href=\"https://api.example.com\">\n- 减少域名数量（HTTP/2 多路复用不再需要域名分片）\n- 使用 CDN（就近解析）\n- DNS over HTTPS（DoH）/ DNS over TLS（DoT）提高安全性和隐私",
        "tags": ["DNS", "域名解析", "A记录", "CNAME", "DNS预解析", "CDN"],
        "difficulty": "中级"
    }
]

data.extend(new_entries)

# Print summary
cats = {}
for d in data:
    cats[d["category"]] = cats.get(d["category"], 0) + 1
print(f"Final total: {len(data)} entries across {len(cats)} categories")
for c, n in sorted(cats.items()):
    print(f"  {c}: {n}")

with open(json_path, "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, indent=2)
print("Saved expanded seed_data.json")
