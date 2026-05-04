# Ink 官方 UI 组件 Demo

## 简介

这个 Demo 用 `Ink` + `@inkjs/ui` 做一个可交互终端界面，只演示官方 UI 组件。

覆盖组件：

- `TextInput`
- `ConfirmInput`
- `Select`
- `MultiSelect`
- `Spinner`
- `ProgressBar`
- `Badge`
- `StatusMessage`
- `Alert`
- `OrderedList`
- `UnorderedList`

## 快速开始

### 环境要求

- Node.js 20+
- pnpm 9+

### 安装

```bash
pnpm install
```

### 运行

```bash
pnpm start
```

启动后：

- `[` 上一页
- `]` 下一页
- `Esc` 退出

### 类型检查

```bash
pnpm typecheck
```

## 概念讲解

### 第一部分：全局切页

```tsx
useInput((input) => {
  if (input === ']') {
    setActiveDemoKey('select')
  }
})
```

这里不用交互组件做导航，直接用 `[` / `]` 切页。

好处：

- 不会跟页内 `Select` / `MultiSelect` 抢键盘
- 结构简单
- 每页都能独占自己的交互

### 第二部分：输入与确认

```tsx
{isNameSubmitted ? (
  <ConfirmInput
    onConfirm={() => {
      setDeployState('done')
    }}
    onCancel={() => {
      setDeployState('cancelled')
    }}
  />
) : (
  <TextInput
    placeholder="输入项目名，如 ink-ui-demo"
    defaultValue={draftName}
    onChange={setDraftName}
    onSubmit={(value) => {
      const nextName = value.trim()
      setName(nextName)
      setDraftName(nextName)
      setIsNameSubmitted(true)
    }}
  />
)}
```

这里故意分成两步：

- 第一步只显示 `TextInput`
- 第二步只显示 `ConfirmInput`

这样做是因为 CLI 组件都吃键盘事件，同时挂着时容易互相干扰。

这类串行流程很适合 CLI 表单：

- 先录入
- 再确认
- 最后给状态反馈

### 第三部分：多选与反馈

```tsx
<MultiSelect
  defaultValue={enabledFeatures}
  options={[
    { label: 'select', value: 'select' },
    { label: 'multi-select', value: 'multi-select' },
    { label: 'spinner', value: 'spinner' },
  ]}
  onChange={setEnabledFeatures}
/>

<ProgressBar value={progressValue} />
<Spinner label={isFinished ? '同步成功' : '上传产物中'} />
```

`MultiSelect` 适合 feature 开关。

`ProgressBar` + `Spinner` 适合异步任务：

- 有精确进度 → `ProgressBar`
- 只有“还在跑” → `Spinner`
- 要补结果语义 → `Alert` / `StatusMessage`

## 完整示例

```tsx
const [activeDemoKey, setActiveDemoKey] = useState<DemoKey>('text-input')

useInput((input) => {
  if (input === '1') {
    setActiveDemoKey('text-input')
  }
})

<PreviewPanel activeDemoKey={activeDemoKey} />
```

核心思路不是把全部组件堆一屏，而是：

1. 用全局快捷键切页
2. 每次只渲染一个场景
3. 每个场景只展示一组相关组件

这样更接近真实 CLI：

- 输入页
- 单选页
- 多选页
- 任务状态页
- 说明列表页

## 注意事项

- `InkUI` 是终端 UI，不是浏览器 UI
- 多个可交互输入组件同时上屏时，焦点体验会乱，最好按场景拆页
- 终端宽度太小时，左右布局会挤，建议用正常桌面终端窗口运行

## 完整讲解

这个 Demo 的目标，不是做一个复杂应用，而是给你一份“最小但够真”的 `InkUI` 参考。

整个 demo 用 `[` / `]` 直接切页，不再用组件本身做导航。原因很简单：CLI 交互组件都会抢键盘事件，如果再套一层额外交互导航，页内输入很容易打架。

- 输入页：演示 `TextInput` + `ConfirmInput`
- 单选页：演示 `Select` + `Badge`
- 多选页：演示 `MultiSelect` + `StatusMessage`
- 状态页：演示 `Spinner` + `ProgressBar` + `Alert`
- 列表页：演示 `OrderedList` + `UnorderedList`

这样拆的原因很实际。CLI 组件跟网页不一样，很多组件都抢键盘输入。如果把 `TextInput`、`Select`、`MultiSelect` 全堆同一屏，体验通常会打架。所以更推荐“快捷键切页 + 单页单交互”的模式。

你后续真要扩展成业务 CLI，也可以直接沿这个骨架走：

- 全局快捷键做页面路由
- 每页做一个任务流程
- 异步任务统一用 `Spinner` / `ProgressBar`
- 结果统一用 `Alert` / `StatusMessage`

如果你只想复制最核心模式，先看 `index.tsx` 里这 3 块：

1. `useInput` 切页逻辑
2. `activeDemoKey` 状态
3. `PreviewPanel` 条件渲染

这 3 块就是整个 demo 的主骨架。
