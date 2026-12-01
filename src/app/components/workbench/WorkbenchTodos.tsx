import { useState } from 'react';
import { Link } from 'react-router';
import { Activity, ArrowRight, BarChart3, CheckCheck, Code2, UserRoundSearch } from 'lucide-react';
import { approvalRecords, getPendingApprovals, type ApprovalRecord } from '../../data/approvalRecords';
import { RequestTypeBadge } from '../approval-center/RequestTypeBadge';

const DEFAULT_VISIBLE_TODOS = 6;

const platformFeatures = [
  {
    title: '数据运营报表',
    description: '查看经营目标达成进度、APP 用户活跃和交易指标，快速识别重点业务变化。',
    icon: BarChart3,
    path: '/data-operations/home',
  },
  {
    title: '全链路诊断',
    description: '从设备或用户出发，结合绑定关系、链路日志和故障统计，追溯异常发生环节。',
    icon: Activity,
    path: '/full-link-diagnosis/business/devices',
  },
  {
    title: '智能数据开发和治理',
    description: '统一开发数据任务、治理数据资产与管理数据服务，让加工后的数据高效复用。',
    icon: Code2,
    path: '/data-development/governance',
  },
  {
    title: '智能用户运营',
    description: '结合用户画像和行为特征筛选目标人群，支持新用户激活、留存与沉默召回。',
    icon: UserRoundSearch,
    path: '/user-insights/operations',
  },
];

export function WorkbenchTodos({ records = approvalRecords }: { records?: ApprovalRecord[] }) {
  const pending = getPendingApprovals(records);
  const [showAll, setShowAll] = useState(false);
  const visibleTodos = showAll ? pending : pending.slice(0, DEFAULT_VISIBLE_TODOS);

  return (
    <section
      className={`wb-todos-panel${pending.length === 0 ? ' wb-todos-panel-empty' : ''}${showAll ? ' is-expanded' : ''}`}
      aria-labelledby="wb-todos-heading"
    >
      <header className="wb-todos-header">
        <div className="wb-todos-title-group">
          <h2 id="wb-todos-heading">我的待办</h2>
          <span className="wb-todos-count" aria-label={`${pending.length} 条待办`}>
            {pending.length}
          </span>
          <span className="wb-todos-subtitle">来自审批中心 · 待我处理的申请</span>
        </div>
        <Link to="/approval-center/my-approvals" className="wb-text-action">
          全部审批
          <ArrowRight size={14} aria-hidden="true" />
        </Link>
      </header>

      {pending.length > 0 ? (
        <>
          <div className="wb-todos-list">
            {visibleTodos.map((item) => (
              <article className="wb-todo-row" key={item.id}>
                <div className="wb-todo-main">
                  <div className="wb-todo-heading">
                    <span className="wb-todo-type">
                      <RequestTypeBadge type={item.requestType} />
                    </span>
                    <h3 title={item.entryName}>{item.entryName}</h3>
                  </div>
                  <div className="wb-todo-meta">
                    <span className="wb-todo-id">{item.requestId}</span>
                    <span>
                      <em>模块</em>
                      {item.module}
                    </span>
                    <span>
                      <em>申请人</em>
                      <strong>{item.applicant}</strong>
                    </span>
                    <span>
                      <em>节点</em>
                      {item.currentNode}
                    </span>
                  </div>
                </div>
                <div className="wb-todo-actions">
                  <time
                    className="wb-todo-time"
                    dateTime={`${item.updatedAt.replace(' ', 'T')}+08:00`}
                    title={`更新时间：${item.updatedAt}`}
                  >
                    {item.updatedAt.slice(5, 16)}
                  </time>
                  <Link
                    to={`/approval-center/approval/${item.id}`}
                    className="wb-todo-cta"
                    aria-label={`去处理 ${item.entryName}`}
                  >
                    去处理
                    <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>

          <div className="wb-todos-footer">
            <span>
              {pending.length > DEFAULT_VISIBLE_TODOS
                ? showAll
                  ? `已展示全部 ${pending.length} 条待我处理`
                  : `显示最近 ${DEFAULT_VISIBLE_TODOS} 条，共 ${pending.length} 条待我处理`
                : `共 ${pending.length} 条待我处理 · 按最近更新时间排序`}
            </span>
            {pending.length > DEFAULT_VISIBLE_TODOS ? (
              <button
                type="button"
                className="wb-text-action"
                onClick={() => setShowAll((value) => !value)}
              >
                {showAll ? `收起至 ${DEFAULT_VISIBLE_TODOS} 条` : `展开全部 ${pending.length} 条`}
              </button>
            ) : (
              <Link to="/approval-center/my-approvals" className="wb-text-action">
                进入审批中心
                <ArrowRight size={13} aria-hidden="true" />
              </Link>
            )}
          </div>
        </>
      ) : (
        <div className="wb-todos-empty">
          <div className="wb-todos-empty-banner">
            <div className="wb-todos-empty-status">
              <span className="wb-todos-empty-check">
                <CheckCheck size={16} aria-hidden="true" />
              </span>
              <div>
                <strong>当前暂无待处理的审批事项</strong>
                <p>所有待办已清空，你可以随时查看申请进度或探索下方核心能力</p>
              </div>
            </div>
            <div className="wb-todos-empty-links">
              <Link to="/approval-center/my-applications">我的申请</Link>
              <span aria-hidden="true">|</span>
              <Link to="/approval-center/all-records">历史审批记录</Link>
            </div>
          </div>

          <div className="wb-features-head">
            <h3>快速进入核心业务能力</h3>
            <span>点击卡片直接前往对应模块</span>
          </div>

          <div className="wb-platform-features">
            {platformFeatures.map(({ title, description, icon: Icon, path }) => (
              <Link to={path} className="wb-platform-feature" key={title}>
                <div className="wb-platform-feature-top">
                  <span className="wb-platform-feature-icon">
                    <Icon size={20} aria-hidden="true" />
                  </span>
                  <ArrowRight className="wb-platform-feature-arrow" size={16} aria-hidden="true" />
                </div>
                <h4>{title}</h4>
                <p>{description}</p>
              </Link>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
