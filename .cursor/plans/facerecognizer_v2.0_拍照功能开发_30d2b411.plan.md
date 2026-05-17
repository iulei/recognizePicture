---
name: FaceRecognizer V2.0 拍照功能开发
overview: 基于 PRDV2.0.md 开发摄像头拍照模块，仅前端范围，不含后端联调。共 4 个阶段 15 个步骤。
todos:
  - id: phase0
    content: "Phase 0: 现状评估与补充"
    status: completed
  - id: phase1
    content: "Phase 1: 摄像头组件完善"
    status: completed
  - id: phase2
    content: "Phase 2: 拍照功能与 UI 优化"
    status: completed
  - id: phase3
    content: "Phase 3: 集成到 HomeView"
    status: completed
  - id: phase4
    content: "Phase 4: 异常处理与测试"
    status: completed
isProject: false
---

## FaceRecognizer V2.0 - 拍照功能开发计划

### 范围
- 仅前端拍照模块
- 不含后端联调（人脸注册/比对的 API 对接）

### 阶段划分

| 阶段 | 名称 | 步骤数 |
|------|------|--------|
| Phase 0 | 现状评估与补充 | 3 步 |
| Phase 1 | 摄像头组件完善 | 4 步 |
| Phase 2 | 拍照功能与 UI 优化 | 3 步 |
| Phase 3 | 集成到 HomeView | 2 步 |
| Phase 4 | 异常处理与测试 | 3 步 |

**总计 15 步**

---

### Phase 0: 现状评估与补充
1. 审查现有代码，评估与 PRDV2.0 差距
2. 补充缺失的 Props/Events/Methods（接口对齐）
3. 补充 TypeScript 类型定义

### Phase 1: 摄像头组件完善
4. 设备枚举功能优化（devicechange 监听）
5. 视频约束配置（1280x720, 30fps）
6. 生命周期管理优化（资源释放）
7. 拍照反馈增强（频率限制）

### Phase 2: 拍照功能与 UI 优化
8. UI 动画效果（按钮、加载、人脸框）
9. 错误状态 UI（4 种异常情况）
10. 组件样式统一（设计规范对齐）

### Phase 3: 集成到 HomeView
11. 检测模式对接（显示检测结果）
12. 注册模式对接（缩略图预览）

### Phase 4: 异常处理与测试
13. 边界条件处理
14. 浏览器兼容性测试（Chrome/Firefox/Edge）
15. 代码审查与优化

---

### 关键节点文档回读
每个阶段执行前会回读对应文档章节：
- Phase 0 → PRDV2.0.md 第 5 节
- Phase 1 → PRDV2.0.md 第 4 节
- Phase 2 → PRDV2.0.md 第 2.2/3 节、UI设计文档 第 1.7 节
- Phase 3 → 产品需求文档 第 2.2 节、UI设计文档 第 2.4 节
- Phase 4 → PRDV2.0.md 第 6 节

### 待 V2.1 实现的功能
- 动态人脸框跟随
- 活体检测提示
- 拍照声音反馈
- 后端联调

---

**确认后开始执行？**