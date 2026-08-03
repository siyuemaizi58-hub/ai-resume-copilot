import json
import sys
import os

# Load existing data
script_dir = os.path.dirname(os.path.abspath(__file__))
json_path = os.path.join(script_dir, "seed_data.json")

with open(json_path, "r", encoding="utf-8") as f:
    data = json.load(f)

# Database expansion
db_ext = [
    {"category":"数据库","question":"MySQL 的 MVCC 机制详解","answer":"MVCC(Multi-Version Concurrency Control)多版本并发控制，让读写不冲突，实现高并发。\n\nInnoDB实现：\n- 每行数据有两个隐藏列：trx_id(最近修改的事务ID)、roll_pointer(指向undo log旧版本)\n- ReadView：读视图，包含当前活跃事务列表\n- 快照读(Snapshot Read)：普通SELECT基于ReadView读到历史版本\n- 当前读(Current Read)：SELECT FOR UPDATE/UPDATE/DELETE读到最新版本并加锁\n\nREPEATABLE READ如何避免幻读：\n- 快照读：ReadView在事务开始时创建(避免不可重复读)\n- 间隙锁(Gap Lock)：当前读时锁定记录之间的间隙防止插入\n\nMVCC+行锁组合：读不用等待写(读历史版本)，写不用等待读。","tags":["MVCC","MySQL","InnoDB","ReadView","快照读"],"difficulty":"高级"},
    {"category":"数据库","question":"Redis 的五大数据结构和底层实现","answer":"Redis有五大数据类型，每种有不同底层编码。\n\nString：GET/SET/INCR，底层int/embstr/raw(SDS)。场景：缓存/计数器/分布式锁。\nHash：HSET/HGET，底层ziplist/hashtable。场景：对象存储(用户信息)。\nList：LPUSH/RPOP，底层quicklist。场景：消息队列/时间线。\nSet：SADD/SINTER，底层intset/hashtable。场景：标签/共同好友。\nSorted Set：ZADD/ZRANGE，底层ziplist/skiplist+hashtable。场景：排行榜/延迟队列。\n\nSDS(Simple Dynamic String)：Redis自定义字符串，O(1)获取长度、预分配、二进制安全。\nSkiplist跳表：多层索引链表，O(logN)查找，实现简单且性能不弱于红黑树。\n\n高级数据结构：HyperLogLog(基数估算)、Bitmap(位图)、Geospatial(地理位置)、Streams(持久化消息队列)。","tags":["Redis","数据结构","Skiplist","SDS","缓存"],"difficulty":"高级"},
    {"category":"数据库","question":"MySQL 主从复制和读写分离","answer":"主从复制(Replication)：主库写，从库复制数据用于读，提升读性能和可用性。\n\n复制原理(异步复制)：\n1. 主库写binlog(二进制日志)\n2. 从库IO线程拉取binlog写入relay log\n3. 从库SQL线程重放relay log\n\n复制模式：\n- 异步复制：主库不等从库确认(默认，可能丢数据)\n- 半同步复制：主库等至少一个从库写入relay log(减少丢数据)\n- 全同步复制：所有从库确认后才返回(性能最差)\n- 组复制(Group Replication/MGR)：Paxos协议，数据强一致\n\n读写分离实现：中间件层(ProxySQL/MyCat/ShardingSphere)、应用层(手动选择数据源)、ORM层(多数据源路由)。\n\n延迟问题：主写后立刻从读可能读不到。解决方案：强制走主库、延迟阈值告警、缓存补偿。","tags":["MySQL","主从复制","读写分离","binlog","ProxySQL"],"difficulty":"高级"},
    {"category":"数据库","question":"Elasticsearch 的倒排索引原理和应用","answer":"Elasticsearch是分布式搜索和分析引擎，底层用Lucene的倒排索引。\n\n倒排索引(Inverted Index)：\n- 正排：文档ID到词列表\n- 倒排：词到文档ID列表(Posting List)\n- Term Dictionary(词项字典)+Term Index(词项索引,前缀树)加速查找\n\n核心概念：\nIndex(索引类似数据库)、Document(JSON记录)、Mapping(字段类型定义)、Shard(分片水平拆分)、Replica(副本高可用+提升搜索QPS)。\n\n搜索流程：\n1. 查询分发到所有分片\n2. 每个分片返回TopN文档\n3. 协调节点合并、排序、返回\n\n应用场景：全文搜索(电商/文档)、日志分析(ELK)、APM(应用性能监控)、搜索推荐。\n\n优化：合理设计Mapping(字段类型/分词器)、控制分片数量、使用别名管理索引、冷热分离。","tags":["Elasticsearch","倒排索引","搜索","ELK","分片"],"difficulty":"高级"},
]

# Backend expansion
be_ext = [
    {"category":"后端开发","question":"消息队列的作用和选型：Kafka vs RabbitMQ vs Redis Stream","answer":"消息队列是异步通信中间件，解耦、削峰、异步。\n\n主流选型对比：\n\nKafka：极高吞吐量(百万/秒)，磁盘顺序写持久化，Pull模式，适合大数据/日志/流处理。\nRabbitMQ：中等吞吐量(万/秒)，内存+磁盘，Push模式，灵活路由(exchange/binding/routing key)，适合业务消息/任务分发。\nRedis Stream：高吞吐量，内存+磁盘(RDB/AOF)，Pull或Push，适合已有Redis的轻量级消息场景。\n\n选择建议：\n- 大数据流处理、事件溯源 -> Kafka\n- 复杂业务路由、需要灵活路由 -> RabbitMQ\n- 已有Redis、轻量级消息 -> Redis Stream\n\n关键概念：Broker(中间件节点)、Topic/Queue、Consumer Group、Partition。\n消息可靠性：生产者确认、消费者ACK、持久化存储、死信队列(DLQ)。","tags":["消息队列","Kafka","RabbitMQ","Redis Stream","MQ"],"difficulty":"高级"},
    {"category":"后端开发","question":"分布式事务解决方案：2PC/TCC/Saga/消息队列","answer":"分布式事务保证多个服务间的数据一致性。\n\n方案对比：\n\n1. 2PC(Two-Phase Commit)：协调者发起Prepare->所有参与者执行->所有参与者Commit。强一致但性能差、单点故障。XA协议实现。\n\n2. TCC(Try-Confirm-Cancel)：Try预留资源、Confirm确认提交、Cancel回滚释放。需业务代码实现Cancel逻辑。性能好但侵入性高。\n\n3. Saga：将长事务拆分为多个本地事务+补偿操作。编排式(协调器串行调用)和事件式(事件驱动流转)。适合长流程事务。\n\n4. 消息队列+本地消息表：发消息和本地操作在同一事务中，定时任务发送未发送的消息，下游做幂等。\n\n选型：强一致短流程->2PC；业务可补偿高性能->TCC；长流程最终一致->Saga；异步解耦->消息队列。","tags":["分布式事务","2PC","TCC","Saga","最终一致性"],"difficulty":"高级"},
    {"category":"后端开发","question":"Nginx 反向代理和负载均衡配置","answer":"Nginx是高性能HTTP服务器，常用作反向代理和负载均衡。\n\n反向代理配置：\nlocation /api/ {\n    proxy_pass http://backend:8000/;\n    proxy_set_header Host $host;\n    proxy_set_header X-Real-IP $remote_addr;\n    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;\n}\n\n负载均衡策略：\n- 轮询(默认)：upstream backend { server s1:8000; server s2:8000; }\n- 权重：server s1:8000 weight=3;\n- IP哈希：ip_hash; (同IP固定转发到同一服务器，解决Session问题)\n- 最少连接：least_conn; (优先分配给连接数少的)\n- 一致性哈希：hash $request_uri consistent; (缓存友好)\n\n常用功能：静态资源服务+缓存+限流(token bucket)+HTTPS终止+gzip压缩+健康检查。","tags":["Nginx","反向代理","负载均衡","upstream","限流"],"difficulty":"中级"},
    {"category":"后端开发","question":"领域驱动设计(DDD)的核心概念","answer":"DDD(Domain-Driven Design)将业务领域作为软件设计的核心，让代码反映业务模型。\n\n核心概念：\n1. Entity(实体)：有唯一标识的对象，可变(如User:id不变,其他可变)\n2. Value Object(值对象)：无标识，属性决定相等(如Address/Money)\n3. Aggregate(聚合)：一组相关对象的集合，由聚合根(Aggregate Root)管理\n4. Repository(仓储)：聚合的持久化接口\n5. Domain Service(领域服务)：无状态的操作\n6. Domain Event(领域事件)：领域中发生的有意义事件\n\n战术模式：\n- Bounded Context(限界上下文)：不同上下文中同一概念含义不同(如订单的Product vs 库存的Product)\n- Context Map：上下文间关系(共享内核/防腐层/发布者-订阅者)\n\nvs CRUD：DDD适合复杂业务规则；简单CRUD用DDD是过度设计。\n\n分层：Interface(接口层)->Application(应用层)->Domain(领域层)->Infrastructure(基础设施层)。","tags":["DDD","领域驱动设计","聚合","限界上下文","Entity"],"difficulty":"高级"},
]

# Engineering expansion
eng_ext = [
    {"category":"工程化","question":"Vite 的原理和与 Webpack 的对比","answer":"Vite是新一代前端构建工具，开发体验极快。\n\n原理：\n- 开发模式：利用ESM(ES Modules)原生的import，按需编译，不打包。启动时只编译入口文件，访问模块时按需编译。\n- 生产模式：用Rollup打包，Tree Shaking+代码分割+Terser压缩。\n\n为什么快：\n- Webpack需要先打包所有模块再启动dev server(随着项目变大启动变慢)\n- Vite直接启动HTTP服务器，按需编译，启动秒级\n- esbuild(GO编写)预构建依赖，比babel/tsc快10-100x\n- HMR：模块级热更新，改变哪个文件只更新哪个\n\nvs Webpack：Vite开发快且生态逐渐成熟；Webpack生态最丰富插件/loader全面；新项目推荐Vite，遗留项目保持Webpack。\n\nVite 6+：Environment API、Rolldown(Rust版Rollup)进一步提升性能。","tags":["Vite","Webpack","ESM","esbuild","构建工具"],"difficulty":"中级"},
    {"category":"工程化","question":"Monorepo 管理方案：pnpm workspace vs Turborepo vs Nx","answer":"Monorepo将多个项目/包放在一个仓库中管理。\n\n方案对比：\n1. pnpm workspace：最轻量，只需pnpm-workspace.yaml；高效的软链+硬链节约磁盘；无缓存优化，适合小型monorepo。\n2. Turborepo(Vercel)：增量构建(只构建变更的包)；远程缓存(团队共享构建缓存)；任务编排(定义依赖关系并行执行)；配置简单。\n3. Nx：功能最全，依赖图分析+增量构建+缓存+影响分析；插件系统(React/Angular/Nest/Next)；适合大型企业monorepo。\n\n选择：2-5个小包->pnpm workspace；中小型->Turborepo；大型企业(10+包)->Nx。Rush(微软)也值得了解。\n\n共享代码：packages/shared放公共配置/工具函数/类型定义。","tags":["Monorepo","Turborepo","Nx","pnpm","workspace"],"difficulty":"中级"},
    {"category":"工程化","question":"前端埋点和数据上报方案","answer":"埋点追踪用户行为，用于产品分析和迭代。\n\n埋点类型：\n1. 代码埋点：在代码中手动调用track()，最精确但工作量大\n2. 可视化埋点：运营人员在界面上圈选元素配置埋点\n3. 全埋点(无埋点)：自动采集所有点击/页面浏览，需后端配置筛选\n\n上报方案：\n- 实时上报：每次事件立即发送(重要事件)\n- 批量上报：攒到一定数量或时间间隔后批量发送(节省请求)\n- 离线上报：本地缓存，联网时上报\n\n技术实现：\n- sendBeacon：页面卸载时可靠发送(不阻塞页面)\n- img.src = URL + params：简单GET上报(跨域友好)\n- fetch/xhr：POST上报大数据量\n- requestIdleCallback：空闲时批量上报\n\n数据格式设计：{event,page,target,timestamp,userId,sessionId,extra}。隐私合规：GDPR/个保法要求用户知情并同意，数据脱敏处理。","tags":["埋点","数据上报","sendBeacon","分析","隐私"],"difficulty":"中级"},
    {"category":"工程化","question":"微前端（Micro Frontend）的架构和方案","answer":"微前端将前端应用拆分为独立开发、部署的微应用，类似后端微服务。\n\n核心价值：独立部署(不同团队独立发布)、技术栈无关(React/Vue/Angular混合)、增量升级(逐步迁移旧项目)、代码隔离(避免全局污染)。\n\n主流方案：\n1. qiankun(阿里)：基于single-spa，JS沙箱+样式隔离\n2. Module Federation(Webpack 5)：运行时加载远程模块，共享依赖\n3. Micro-app(京东)：Web Component思想，侵入性低\n4. EMP：基于Webpack 5 Module Federation\n5. Iframe：天然隔离但体验差(URL不同步/通信麻烦)\n\n关键挑战：CSS隔离(Shadow DOM/CSS Modules)、JS隔离(Sandbox代理window)、通信(CustomEvent/共享Store/URL)、公共依赖(共享react避免加载多份)。\n\n选择：不是所有项目都需微前端，多团队多技术栈才值得。","tags":["微前端","qiankun","Module Federation","Micro Frontend"],"difficulty":"高级"},
]

data.extend(db_ext)
data.extend(be_ext)
data.extend(eng_ext)

# Print summary
cats = {}
for d in data:
    cats[d["category"]] = cats.get(d["category"], 0) + 1
print(f"Final total: {len(data)} entries")
for c, n in sorted(cats.items()):
    print(f"  {c}: {n}")

with open(json_path, "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, indent=2)
print("Saved expanded seed_data.json")
