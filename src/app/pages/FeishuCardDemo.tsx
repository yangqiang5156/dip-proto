import { useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router';
import { BellRing, Box, Check, ExternalLink, ShieldCheck, Sparkles, X } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Textarea } from '../components/ui/textarea';

type CardTone = 'primary' | 'success' | 'warning' | 'destructive';
type ApprovalCardType = 'download' | 'permission';

interface NotificationCardProps {
  title: string;
  status: string;
  description: string;
  tone: CardTone;
  rows: Array<[string, string]>;
  actionLabel: string;
  onAction: () => void;
}

const cardHeaders: Record<CardTone, string> = {
  primary: 'from-primary-light to-[#e1ebfc] text-primary',
  success: 'from-success-light to-[#e7f7ef] text-success',
  warning: 'from-warning-light to-[#fff8e6] text-[#85590e]',
  destructive: 'from-destructive-light to-[#fff0f0] text-destructive',
};

function MessageCard({ title, tone = 'primary', children }: {
  title: string;
  tone?: CardTone;
  children: ReactNode;
}) {
  return (
    <article className="min-w-0 overflow-hidden rounded-lg border border-[#dce2ec] bg-white">
      <h3 className={`flex items-center gap-2 bg-linear-to-r px-4 py-3 text-base font-semibold sm:px-5 ${cardHeaders[tone]}`}>
        <Sparkles aria-hidden="true" className="size-4 shrink-0" />
        {title}
      </h3>
      <div className="px-4 pt-3 pb-5 text-sm leading-[22px] sm:px-5">
        {children}
      </div>
    </article>
  );
}

function MessageFields({ rows }: { rows: Array<[string, string]> }) {
  return (
    <dl className="grid grid-cols-2 gap-x-4 gap-y-3 sm:gap-x-6">
      {rows.map(([label, value]) => (
        <div key={label} className="min-w-0">
          <dt className="text-text-secondary">{label}</dt>
          <dd className="break-words text-text-primary">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function NotificationCard({
  title,
  status,
  description,
  tone,
  rows,
  actionLabel,
  onAction,
}: NotificationCardProps) {
  return (
    <MessageCard title={title} tone={tone}>
      <p className="mb-3 text-text-secondary">{description}</p>
      <MessageFields rows={[['当前状态', status], ...rows]} />
      <Button variant="outline" size="sm" className="mt-4 border-primary/40 bg-white text-primary" onClick={onAction}>
        {actionLabel}
        <ExternalLink className="size-3.5" />
      </Button>
    </MessageCard>
  );
}

interface NotificationCardDefinition extends Omit<NotificationCardProps, 'onAction'> {
  route: string;
}

const notificationCards: NotificationCardDefinition[] = [
  {
    title: '下载申请已提交',
    status: '已提交',
    description: '您的下载申请已进入审批流程，可在飞书卡片或网页审批中心查看最新进度。',
    tone: 'primary',
    rows: [['申请单号', 'DL202607270018'], ['申请名称', '用户行为数据导出'], ['最高字段密级', 'S3 秘密'], ['当前节点', 'L3数据管家']],
    actionLabel: '查看申请',
    route: '/approval-center/request/1',
  },
  {
    title: '您有一条待审批申请',
    status: '待审批',
    description: '李明发起的数据下载申请已到达您的审批节点，请核对用途、范围与密级后处理。',
    tone: 'warning',
    rows: [['申请单号', 'DL202604290015'], ['申请人', '李明 / 产品部'], ['申请类型', '数据下载'], ['当前节点', 'L3数据管家']],
    actionLabel: '立即审批',
    route: '/approval-center/approval/1',
  },
  {
    title: '申请审批通过',
    status: '已通过',
    description: '全部审批节点已处理完成，系统即将创建文件生成任务。',
    tone: 'success',
    rows: [['申请单号', 'DL202604280075'], ['申请名称', '订单明细'], ['最终审批人', '李晨'], ['完成时间', '2026-07-27 10:18:32']],
    actionLabel: '查看流程',
    route: '/approval-center/request/4',
  },
  {
    title: '申请已被驳回',
    status: '已驳回',
    description: '申请范围超过当前业务需要，请根据审批意见调整后重新发起。',
    tone: 'destructive',
    rows: [['申请单号', 'TB202604270089'], ['申请类型', '数据表权限'], ['驳回节点', '数据 Owner'], ['审批意见', '请限定负责区域并缩短有效期']],
    actionLabel: '查看详情',
    route: '/approval-center/request/table-approval-3',
  },
  {
    title: '导出文件生成中',
    status: '生成中',
    description: '审批已通过，系统正在生成导出文件，预计需要 3–5 分钟。',
    tone: 'primary',
    rows: [['申请单号', 'DL20260429002'], ['文件名称', '用户行为分析_Q1.xlsx'], ['任务状态', '队列处理中'], ['预计完成', '3–5 分钟']],
    actionLabel: '查看状态',
    route: '/downloadable-files?requestId=DL20260429002',
  },
  {
    title: '文件已生成，可下载',
    status: '待下载',
    description: '导出文件已生成，请在 7 天有效期内下载；有效期内不限制下载次数。',
    tone: 'success',
    rows: [['申请单号', 'DL20260428003'], ['文件名称', '订单明细_202604.xlsx'], ['文件大小', '1.8 MB'], ['有效期至', '2026-08-03 10:22:18']],
    actionLabel: '去下载',
    route: '/downloadable-files?requestId=DL20260428003',
  },
  {
    title: '文件生成失败',
    status: '生成失败',
    description: '文件生成任务未完成，可前往下载中心查看原因并重新生成。',
    tone: 'destructive',
    rows: [['申请单号', 'DL20260425007'], ['文件名称', '物流数据导出_202604.xlsx'], ['失败原因', '数据源连接超时'], ['发生时间', '2026-07-27 10:25:08']],
    actionLabel: '重新生成',
    route: '/downloadable-files?requestId=DL20260425007',
  },
  {
    title: '数据表权限已生效',
    status: '已生效',
    description: '数据表权限审批已通过，授权结果已同步至数据开发平台。',
    tone: 'success',
    rows: [['申请单号', 'TB202604270143'], ['数据表', 'ads_order_summary'], ['权限类型', '查询'], ['有效期', '180 天']],
    actionLabel: '查看授权',
    route: '/approval-center/request/table-approval-2',
  },
];

const approvalExamples: Record<ApprovalCardType, {
  title: string;
  fields: Array<[string, string]>;
  time: string;
  reason: string;
  detail: Array<[string, string]>;
  route: string;
}> = {
  permission: {
    title: '您有一个权限申请待审批',
    time: '14:22',
    fields: [
      ['来源系统', '权限管理'], ['任务类型', '权限审批'],
      ['申请人', '杨强（DEMO0001）'], ['创建日期', '2026-07-10 14:22:17'],
      ['数据对象类型', '计算源表'], ['数据环境', '生产环境'],
      ['所属项目', 'hdw_dwb'], ['数据板块', '智慧家庭'],
      ['生产账号', '数据仓库生产账号'], ['有效期至', '长期'],
    ],
    reason: '测试审批流程',
    detail: [
      ['数据对象', 'PROD-t05_ai_nlp_wakeup_log（语音唤醒日志）'],
      ['权限包括', '查询（7 个字段）'],
    ],
    route: '/approval-center/approval/table-approval-1',
  },
  download: {
    title: '您有一个下载申请待审批',
    time: '14:35',
    fields: [
      ['来源系统', '下载中心'], ['任务类型', '数据下载审批'],
      ['申请人', '李明（产品部）'], ['创建日期', '2026-04-29 09:15:30'],
      ['申请单号', 'DL202604290015'], ['当前节点', 'L3数据管家'],
      ['最高字段密级', 'S3 秘密'], ['个人信息/跨境', '涉及'],
      ['预计数据量', '约 45,000 条'],
    ],
    reason: '用于业务分析和阶段性经营复盘。',
    detail: [['申请名称', '用户行为分析']],
    route: '/approval-center/approval/1',
  },
};

const demoEmployees = [
  { id: '00000001', name: '李晨', role: '数据 Owner' },
  { id: '00000002', name: '王芳', role: '部门负责人' },
  { id: '00000003', name: '王玮', role: '信息安全' },
];

const outlineAction = 'border-primary/60 bg-white text-primary hover:bg-primary-light hover:text-primary';

function FeishuApprovalCard({ type }: { type: ApprovalCardType }) {
  const navigate = useNavigate();
  const [employeeId, setEmployeeId] = useState('');
  const [recipient, setRecipient] = useState<(typeof demoEmployees)[number]>();
  const [opinion, setOpinion] = useState('');
  const [result, setResult] = useState('');
  const [employeeError, setEmployeeError] = useState('');
  const [opinionError, setOpinionError] = useState('');
  const example = approvalExamples[type];

  const lookupEmployee = () => {
    const id = employeeId.trim();
    const employee = demoEmployees.find((entry) => entry.id === id);
    setRecipient(employee);
    setEmployeeError(employee ? '' : id ? '未找到该工号，请试用下方演示工号。' : '请输入海尔工号。');
  };

  const submit = (action: '通过' | '驳回' | '转交' | '加签') => {
    if (result) return;
    const needsRecipient = action === '转交' || action === '加签';
    if (needsRecipient && !recipient) {
      setEmployeeError('请先查询并核对处理人工号。');
      return;
    }
    if (!opinion.trim()) {
      setOpinionError('请输入备注信息。');
      return;
    }
    setEmployeeError('');
    setOpinionError('');
    setResult(needsRecipient ? `已${action}给${recipient?.name}` : `审批已${action}`);
  };

  return (
    <div className="max-w-[644px] rounded-lg border bg-[#f8faff] px-3 py-4 sm:px-5">
      <div className="mb-3 flex items-center gap-3 text-xs text-primary">
        <span className="h-px flex-1 bg-primary/25" />
        新消息
        <span className="h-px flex-1 bg-primary/25" />
      </div>
      <div className="flex items-center gap-2 pb-2 text-xs text-text-secondary">
        <span aria-hidden="true" className="grid size-7 shrink-0 place-items-center rounded-lg bg-primary-light text-primary">
          <Box className="size-4" />
        </span>
        <span>数智平台审批</span>
        <time className="ml-1 tabular-nums">{example.time}</time>
      </div>
      <MessageCard title={result ? example.title.replace('待审批', '已处理') : example.title}>
        <MessageFields rows={example.fields} />

        <dl className="mt-4 text-text-primary">
          <div>
            <dt className="text-text-secondary">申请原因</dt>
            <dd className="break-words">{example.reason}</dd>
          </div>
          <div className="mt-4 space-y-0.5">
            {example.detail.map(([label, value]) => (
              <div key={label} className="break-words">
                <dt className="mr-2 inline text-text-secondary">{label}</dt>
                <dd className="inline">{value}</dd>
              </div>
            ))}
          </div>
        </dl>

        {result ? (
          <div role="status" className="mt-4 rounded-md bg-primary-light px-3 py-2 text-primary">
            <p className="font-medium">{result}</p>
            <p className="whitespace-pre-wrap break-words text-text-secondary">备注　{opinion.trim()}</p>
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            <div>
              <form className="flex flex-wrap items-center gap-2" onSubmit={(event) => {
                event.preventDefault();
                lookupEmployee();
              }}>
                <Input
                  aria-label="海尔工号"
                  aria-invalid={Boolean(employeeError)}
                  aria-describedby={employeeError || recipient ? `employee-feedback-${type}` : undefined}
                  autoComplete="off"
                  className="h-8 w-70 max-w-full basis-40 bg-white sm:basis-70"
                  placeholder="请输入海尔工号"
                  value={employeeId}
                  onChange={(event) => {
                    setEmployeeId(event.target.value);
                    setRecipient(undefined);
                    setEmployeeError('');
                  }}
                />
                <Button type="submit" variant="outline" size="sm" className={outlineAction}>查询</Button>
                <Button type="button" variant="outline" size="sm" className={outlineAction} onClick={() => submit('转交')}>转交</Button>
              </form>
              <div id={`employee-feedback-${type}`} aria-live="polite">
                {employeeError && <p className="mt-1 text-xs text-destructive">{employeeError}</p>}
                {recipient && <p className="mt-1 text-xs text-text-secondary">{recipient.name}（{recipient.role}，{recipient.id}）</p>}
              </div>
            </div>

            <div>
              <div className="relative w-70 max-w-full">
                <Textarea
                  aria-label="备注信息"
                  aria-required="true"
                  aria-invalid={Boolean(opinionError)}
                  aria-describedby={opinionError ? `opinion-error-${type}` : undefined}
                  className="min-h-8 bg-white py-1 pr-16 text-sm leading-[22px]"
                  rows={1}
                  maxLength={200}
                  placeholder="备注信息"
                  value={opinion}
                  onChange={(event) => {
                    setOpinion(event.target.value);
                    setOpinionError('');
                  }}
                />
                <span className="pointer-events-none absolute top-1.5 right-2 rounded bg-muted px-1.5 text-xs leading-5 text-text-secondary tabular-nums">
                  {opinion.length}/200
                </span>
              </div>
              {opinionError && <p id={`opinion-error-${type}`} role="alert" className="mt-1 text-xs text-destructive">{opinionError}</p>}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button type="button" size="sm" onClick={() => submit('通过')}>
                <Check className="size-3.5" />
                通过
              </Button>
              <Button type="button" variant="outline" size="sm" className="border-input-border bg-white" onClick={() => submit('驳回')}>
                <X className="size-3.5" />
                驳回
              </Button>
              <Button type="button" variant="ghost" size="sm" className="text-text-secondary" onClick={() => submit('加签')}>加签</Button>
            </div>
          </div>
        )}
      </MessageCard>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-x-4 text-xs text-text-secondary">
        {result ? (
          <Button variant="link" size="sm" className="px-0" onClick={() => {
            setEmployeeId('');
            setRecipient(undefined);
            setOpinion('');
            setResult('');
          }}>
            重新演示
          </Button>
        ) : <p>演示工号 {demoEmployees.map(({ id }) => id).join('、')}</p>}
        <Button variant="link" size="sm" className="px-0" onClick={() => navigate(example.route)}>
          网页查看详情
          <ExternalLink className="size-3.5" />
        </Button>
      </div>
    </div>
  );
}

export default function FeishuCardDemo() {
  const navigate = useNavigate();
  const [approvalType, setApprovalType] = useState<ApprovalCardType>('permission');

  return (
    <div className="flex h-full flex-col">
      <div className="min-w-0 flex-1 overflow-auto p-4 xl:p-6">
        <div className="mb-5">
          <h1 className="text-xl font-semibold text-text-primary">飞书卡片Demo</h1>
          <p className="mt-1 text-sm text-text-secondary">预览下载和权限申请的通知与审批卡片，体验卡片内处理流程。</p>
        </div>

        <Tabs defaultValue="approval" className="gap-5">
          <TabsList className="h-10 max-w-full">
            <TabsTrigger value="approval" className="px-2 sm:px-4">
              <ShieldCheck className="size-4" />
              审批操作卡片
            </TabsTrigger>
            <TabsTrigger value="notifications" className="px-2 sm:px-4">
              <BellRing className="size-4" />
              流程通知卡片
            </TabsTrigger>
          </TabsList>

          <TabsContent value="notifications">
            <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
              {notificationCards.map((card) => (
                <NotificationCard
                  key={card.title}
                  {...card}
                  onAction={() => navigate(card.route)}
                />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="approval">
            <div className="mb-4 flex flex-wrap items-center gap-2" role="group" aria-label="申请类型">
              {([
                ['permission', '数据表权限'],
                ['download', '数据下载'],
              ] as const).map(([type, label]) => (
                <Button
                  key={type}
                  type="button"
                  variant={approvalType === type ? 'default' : 'outline'}
                  size="sm"
                  aria-pressed={approvalType === type}
                  onClick={() => setApprovalType(type)}
                >
                  {label}
                </Button>
              ))}
            </div>
            <FeishuApprovalCard key={approvalType} type={approvalType} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
