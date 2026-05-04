import React, { FC, useEffect, useMemo, useState } from 'react'
import { Box, Newline, render, Text, useApp, useInput } from 'ink'
import {
  Alert,
  Badge,
  ConfirmInput,
  MultiSelect,
  OrderedList,
  ProgressBar,
  Select,
  Spinner,
  StatusMessage,
  TextInput,
  UnorderedList,
} from '@inkjs/ui'

type DemoKey = 'text-input' | 'select' | 'multi-select' | 'feedback' | 'lists'

type NavOption = {
  label: string
  value: DemoKey
}

const navOptions: NavOption[] = [
  { label: 'TextInput + ConfirmInput', value: 'text-input' },
  { label: 'Select', value: 'select' },
  { label: 'MultiSelect', value: 'multi-select' },
  { label: 'Spinner + ProgressBar + Status', value: 'feedback' },
  { label: 'OrderedList + UnorderedList', value: 'lists' },
]

const featureSummaryByKey: Record<DemoKey, string[]> = {
  'text-input': ['TextInput', 'ConfirmInput'],
  select: ['Select', 'Badge'],
  'multi-select': ['MultiSelect', 'StatusMessage'],
  feedback: ['Spinner', 'ProgressBar', 'Alert', 'StatusMessage', 'Badge'],
  lists: ['OrderedList', 'UnorderedList'],
}

const App: FC = () => {
  const { exit } = useApp()
  const [activeDemoKey, setActiveDemoKey] = useState<DemoKey>('text-input')
  const [name, setName] = useState('')
  const [draftName, setDraftName] = useState('')
  const [isNameSubmitted, setIsNameSubmitted] = useState(false)
  const [selectedColor, setSelectedColor] = useState('green')
  const [enabledFeatures, setEnabledFeatures] = useState<string[]>(['select', 'alert'])
  const [deployState, setDeployState] = useState<'editing' | 'done' | 'cancelled'>('editing')
  const [progressValue, setProgressValue] = useState(18)
  const activeDemoIndex = navOptions.findIndex((item) => item.value === activeDemoKey)

  useInput((input, key) => {
    if (key.escape) {
      exit()
    }

    if (input === '[') {
      const previousIndex = (activeDemoIndex - 1 + navOptions.length) % navOptions.length
      setActiveDemoKey(navOptions[previousIndex].value)
    }

    if (input === ']') {
      const nextIndex = (activeDemoIndex + 1) % navOptions.length
      setActiveDemoKey(navOptions[nextIndex].value)
    }

    if (input === 'r' && activeDemoKey === 'text-input' && isNameSubmitted) {
      setDeployState('editing')
      setDraftName(name)
      setIsNameSubmitted(false)
    }
  })

  useEffect(() => {
    if (activeDemoKey !== 'feedback') {
      return
    }

    const timer = setInterval(() => {
      setProgressValue((currentValue) => (currentValue >= 100 ? 18 : currentValue + 6))
    }, 120)

    return () => {
      clearInterval(timer)
    }
  }, [activeDemoKey])

  const previewTitle = useMemo(() => {
    return navOptions.find((item) => item.value === activeDemoKey)?.label ?? ''
  }, [activeDemoKey])

  return (
    <Box flexDirection="column" padding={1}>
      <Text color="cyan">Ink 官方 UI 组件 demo</Text>
      <Text color="gray">按 `[` / `]` 切页，Esc 退出</Text>
      <Text color="gray">
        当前 {activeDemoIndex + 1}/{navOptions.length}，Enter/方向键交给当前组件
      </Text>
      <Newline />
      <Text>
        当前页面：
        <Text color="green">{previewTitle}</Text>
      </Text>
      <Text color="gray">
        本页覆盖：{featureSummaryByKey[activeDemoKey].join(' / ')}
      </Text>
      <Newline />
      <PreviewPanel
        activeDemoKey={activeDemoKey}
        deployState={deployState}
        draftName={draftName}
        enabledFeatures={enabledFeatures}
        isNameSubmitted={isNameSubmitted}
        name={name}
        progressValue={progressValue}
        selectedColor={selectedColor}
        setDeployState={setDeployState}
        setDraftName={setDraftName}
        setEnabledFeatures={setEnabledFeatures}
        setIsNameSubmitted={setIsNameSubmitted}
        setName={setName}
        setSelectedColor={setSelectedColor}
      />
    </Box>
  )
}

type PreviewPanelProps = {
  activeDemoKey: DemoKey
  deployState: 'editing' | 'done' | 'cancelled'
  draftName: string
  enabledFeatures: string[]
  isNameSubmitted: boolean
  name: string
  progressValue: number
  selectedColor: string
  setDeployState: React.Dispatch<React.SetStateAction<'editing' | 'done' | 'cancelled'>>
  setDraftName: React.Dispatch<React.SetStateAction<string>>
  setEnabledFeatures: React.Dispatch<React.SetStateAction<string[]>>
  setIsNameSubmitted: React.Dispatch<React.SetStateAction<boolean>>
  setName: React.Dispatch<React.SetStateAction<string>>
  setSelectedColor: React.Dispatch<React.SetStateAction<string>>
}

const PreviewPanel: FC<PreviewPanelProps> = ({
  activeDemoKey,
  deployState,
  draftName,
  enabledFeatures,
  isNameSubmitted,
  name,
  progressValue,
  selectedColor,
  setDeployState,
  setDraftName,
  setEnabledFeatures,
  setIsNameSubmitted,
  setName,
  setSelectedColor,
}) => {
  if (activeDemoKey === 'text-input') {
    return (
      <Box flexDirection="column">
        {isNameSubmitted ? (
          <>
            <StatusMessage variant="success">已提交项目名，进入确认阶段。</StatusMessage>
            <Newline />
            <Text>
              当前项目名：
              <Text color="green">{name || '未命名项目'}</Text>
            </Text>
            <Newline />
            <Text>是否发布当前项目？</Text>
            <ConfirmInput
              onConfirm={() => {
                setDeployState('done')
              }}
              onCancel={() => {
                setDeployState('cancelled')
              }}
            />
            <Newline />
            <StatusMessage variant={deployState === 'done' ? 'success' : deployState === 'cancelled' ? 'warning' : 'info'}>
              {deployState === 'done'
                ? `已确认发布 ${name || '未命名项目'}`
                : deployState === 'cancelled'
                  ? '已取消发布'
                  : '等待确认'}
            </StatusMessage>
            <Newline />
            <Alert variant="info">按 r 可回到输入阶段。</Alert>
          </>
        ) : (
          <>
            <StatusMessage variant="info">先输入项目名并回车，再进入 `ConfirmInput`。</StatusMessage>
            <Newline />
            <TextInput
              placeholder="输入项目名，如 ink-ui-demo"
              defaultValue={draftName}
              onChange={setDraftName}
              onSubmit={(value) => {
                const nextName = value.trim()
                setDeployState('editing')
                setName(nextName)
                setDraftName(nextName)
                setIsNameSubmitted(true)
              }}
            />
            <Newline />
            <Text color="gray">当前草稿：{draftName || '未输入'}</Text>
          </>
        )}
      </Box>
    )
  }

  if (activeDemoKey === 'select') {
    return (
      <Box flexDirection="column">
        <Alert variant="info">`Select` 适合单选场景，方向键移动，回车确认当前高亮项。</Alert>
        <Newline />
        <Select
          options={[
            { label: 'Green / 稳定', value: 'green' },
            { label: 'Blue / 信息', value: 'blue' },
            { label: 'Yellow / 预警', value: 'yellow' },
            { label: 'Red / 阻塞', value: 'red' },
          ]}
          onChange={setSelectedColor}
        />
        <Newline />
        <Text>
          当前结果：
          <Badge color={selectedColor as 'green' | 'blue' | 'yellow' | 'red'}>
            {selectedColor.toUpperCase()}
          </Badge>
        </Text>
      </Box>
    )
  }

  if (activeDemoKey === 'multi-select') {
    return (
      <Box flexDirection="column">
        <Alert variant="info">`MultiSelect` 适合能力勾选；空格切换，回车提交。</Alert>
        <Newline />
        <MultiSelect
          defaultValue={enabledFeatures}
          options={[
            { label: 'select', value: 'select' },
            { label: 'multi-select', value: 'multi-select' },
            { label: 'spinner', value: 'spinner' },
            { label: 'alert', value: 'alert' },
            { label: 'lists', value: 'lists' },
          ]}
          onChange={setEnabledFeatures}
        />
        <Newline />
        <StatusMessage variant="success">
          已启用：{enabledFeatures.length > 0 ? enabledFeatures.join(', ') : '无'}
        </StatusMessage>
      </Box>
    )
  }

  if (activeDemoKey === 'feedback') {
    const isFinished = progressValue >= 100

    return (
      <Box flexDirection="column">
        <Alert variant={isFinished ? 'success' : 'warning'}>
          {isFinished ? '发布完成' : '正在发布 CLI 包'}
        </Alert>
        <Newline />
        <Spinner label={isFinished ? '同步成功' : '上传产物中'} />
        <Newline />
        <ProgressBar value={progressValue} />
        <Newline />
        <Text>
          当前进度：
          <Badge color={isFinished ? 'green' : 'yellow'}>{progressValue}%</Badge>
        </Text>
        <Newline />
        <StatusMessage variant={isFinished ? 'success' : 'info'}>
          {isFinished ? '产物已推到 registry，可切回其他页继续体验。' : '此页用定时器模拟异步进度。'}
        </StatusMessage>
      </Box>
    )
  }

  return (
    <Box flexDirection="column">
      <Alert variant="info">列表组件适合展示步骤、要点、嵌套结构。</Alert>
      <Newline />
      <Text bold>OrderedList</Text>
      <OrderedList>
        <OrderedList.Item>
          <Text>安装依赖：pnpm install</Text>
        </OrderedList.Item>
        <OrderedList.Item>
          <Text>启动 demo：pnpm start</Text>
        </OrderedList.Item>
        <OrderedList.Item>
          <Text>按 q 退出</Text>
        </OrderedList.Item>
      </OrderedList>
      <Newline />
      <Text bold>UnorderedList</Text>
      <UnorderedList>
        <UnorderedList.Item>
          <Text>输入类：TextInput、ConfirmInput</Text>
        </UnorderedList.Item>
        <UnorderedList.Item>
          <Text>选择类：Select、MultiSelect</Text>
        </UnorderedList.Item>
        <UnorderedList.Item>
          <Text>反馈类：Spinner、ProgressBar、Alert、StatusMessage、Badge</Text>
        </UnorderedList.Item>
      </UnorderedList>
    </Box>
  )
}

render(<App />)
