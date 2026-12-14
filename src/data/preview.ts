// Hand-written, simplified teaching examples. These are not source extracts or verification reports.
export const previewSteps = [
  {
    label: '约束', title: '先说清，什么输入才有效。', file: 'report.py · 教学示意',
    why: '这个小工具生成记录摘要。先把读取条数限制在 1 到 1000 之间，再用它驱动读取和输出。',
    code: '# 虚构示例\ndef valid_limit(value):\n    limit = int(value)\n    if not 1 <= limit <= 1000:\n        raise ValueError("条数必须在 1 到 1000 之间")\n    return limit',
    output: '输入 3 → 接受\n输入 0 → 拒绝',
    question: '为什么要在读取源文件前校验输入？',
  },
  {
    label: '路径', title: '让运行结果，有一个确定的去处。', file: 'report.py · 教学示意',
    why: '有了合法输入，再确定结果如何命名。把默认路径和用户指定路径的优先级讲清楚，输出才可追踪。',
    code: '# 虚构示例\ndef output_path(limit, requested=None):\n    if requested is not None:\n        return requested\n    return f"summary_{limit}.txt"',
    output: '默认 → summary_3.txt\n指定 → 采用调用者提供的路径',
    question: '哪一层应当决定默认路径？',
  },
  {
    label: '闭环', title: '先跑通一条，看得见的主线。', file: 'cli.py · 临时入口示意',
    why: '把输入约束与输出路径接起来，先看到程序将如何处理这次请求。',
    code: '# 虚构示例\ndef main(args):\n    limit = valid_limit(args.limit)\n    output = output_path(limit, args.output)\n    print(f"limit={limit}")\n    print(f"output={output}")\n\n# TEMP 接入正式文件处理后移除',
    output: 'limit=3\noutput=summary_3.txt\n此时只显示计划',
    question: '这个最小闭环证明了什么？还有什么没有证明？',
  },
  {
    label: '扩展', title: '再把正式功能一步步接回来。', file: '报表工具 · 调用关系示意',
    why: '接入文件读取、摘要和写出。每一步恢复一个功能，同时核对新行为和代码来源。',
    code: '用户输入\n  → 参数与输出路径\n  → 读取记录\n  → 生成摘要\n  → 写出结果',
    output: '功能里程碑 → 检查摘要内容\n回放终点 → 核对固定目标 Git 树',
    question: '如果要加入一种新的输入条件，你会从哪里改起？',
  },
];

export const milestones = [
  { number: '01', title: '最小可运行骨架', detail: '参数约束 → 输出路径 → 临时入口', steps: '示意', question: '先得到什么可观察的结果？' },
  { number: '02', title: '实现核心功能', detail: '读取记录 → 生成摘要 → 写出报告', steps: '示意', question: '每个模块负责什么？' },
  { number: '03', title: '补齐实际使用场景', detail: '错误处理与验证', steps: '示意', question: '哪些输入还没有处理？' },
  { number: '04', title: '完整项目收敛', detail: '退出临时代码并核对最终文件树', steps: '示意', question: '如何证明整个项目已经还原？' },
];
