import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { ArrowRight, ChevronRight, Clock3, LockKeyhole, Plus, Search, X } from 'lucide-react';
import { useMenuFavorites } from '../hooks/useMenuFavorites';
import { formatVisitTime, useRecentVisits } from '../hooks/useRecentVisits';
import { getMenuIcon, getMenuSource, searchWorkbenchMenus, workbenchGuides } from '../workbenchData';
import { FavoriteButton } from '../components/enterprise/FavoriteButton';
import { FavoriteManager, WorkbenchHelpDialog } from '../components/workbench/WorkbenchDialogs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../components/ui/dialog';
import '../../styles/workbench.css';
import { getMenuAccess, getPermissionApplicationUrl } from '../data/menuAccess';
import { WorkbenchTodos } from '../components/workbench/WorkbenchTodos';
import { WorkbenchDate } from '../components/workbench/WorkbenchDate';
import { DATA_CLASSIFICATION_PATH } from '../navigation';

const hotSearches = ['数据资产', '数据开发', '用户行为分析', '数据服务', '用户分群'];

const recommendedFavorites = [
  { label: '数据分级降级', path: DATA_CLASSIFICATION_PATH },
  { label: '用户分群', path: '/user-insights/groups' },
  { label: '数据录入', path: '/data-assets/data-entry' },
  { label: '事件分析', path: '/intelligent-analysis/events' },
];

export default function Workbench() {
  const navigate = useNavigate();
  const location = useLocation();
  const { favorites, toggleFavorite } = useMenuFavorites();
  const recentVisits = useRecentVisits();
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeResult, setActiveResult] = useState(0);
  const [managerOpen, setManagerOpen] = useState(false);
  const [recentOpen, setRecentOpen] = useState(false);
  const [guideId, setGuideId] = useState<string | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const searchWrapRef = useRef<HTMLDivElement>(null);
  const resultListId = useId();
  const matches = useMemo(() => (query.trim() ? searchWorkbenchMenus(query) : []), [query]);
  const results = [...matches]
    .sort((a, b) => Number(getMenuAccess(a.path) === 'requestable') - Number(getMenuAccess(b.path) === 'requestable'))
    .slice(0, 8);
  const showResults = searchOpen && Boolean(query.trim());

  useEffect(() => {
    if (location.state?.focusSearch) searchRef.current?.focus();
  }, [location.key, location.state]);

  useEffect(() => {
    const close = (event: PointerEvent) => {
      if (event.target instanceof Node && !searchWrapRef.current?.contains(event.target)) setSearchOpen(false);
    };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, []);

  const updateSearch = (value: string) => {
    setQuery(value);
    setActiveResult(0);
    setSearchOpen(Boolean(value.trim()));
  };

  const openResult = (path: string) => {
    setSearchOpen(false);
    setQuery('');
    navigate(getMenuAccess(path) === 'requestable' ? getPermissionApplicationUrl(path) : path);
  };

  return (
    <div className="wb-workbench">
      <section className="wb-hero-band" aria-label="工作台欢迎与搜索">
        <div className="wb-shell wb-hero">
          <div className="wb-welcome">
            <div className="wb-welcome-row">
              <h1>欢迎回来，杨强</h1>
              <WorkbenchDate />
            </div>
            <p>快速启动常用工具，集中处理审批待办，探索平台数据能力。</p>
          </div>

          <div ref={searchWrapRef} className="wb-search-area">
            <div className="wb-search-wrap">
              <div className="wb-search-field">
                <Search size={18} aria-hidden="true" />
                <input
                  ref={searchRef}
                  value={query}
                  onChange={(event) => updateSearch(event.target.value)}
                  onFocus={() => setSearchOpen(Boolean(query.trim()))}
                  onKeyDown={(event) => {
                    if (event.key === 'Escape') {
                      setSearchOpen(false);
                      setQuery('');
                    }
                    if (results.length && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
                      event.preventDefault();
                      setSearchOpen(true);
                      setActiveResult((value) => (value + (event.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length);
                    }
                    if (event.key === 'Enter' && results[activeResult]) {
                      event.preventDefault();
                      openResult(results[activeResult].path);
                    }
                  }}
                  placeholder="搜索功能、模块、菜单"
                  aria-label="搜索平台功能"
                  role="combobox"
                  aria-autocomplete="list"
                  aria-expanded={showResults}
                  aria-controls={resultListId}
                  aria-activedescendant={showResults && results.length ? `${resultListId}-${activeResult}` : undefined}
                />
                {query && (
                  <button
                    type="button"
                    className="wb-clear-search"
                    aria-label="清空搜索"
                    onClick={() => {
                      searchRef.current?.focus();
                      updateSearch('');
                    }}
                  >
                    <X size={15} />
                  </button>
                )}
                <kbd className="wb-keyhint">⌘ K</kbd>
              </div>
              {showResults && (
                <div className="wb-search-results">
                  <div className="wb-result-caption">
                    功能页面
                    {matches.length > 0 && (
                      <span>
                        找到 {matches.length} 项{matches.length > 8 ? '，显示前 8 项' : ''}
                      </span>
                    )}
                  </div>
                  <ul role="listbox" id={resultListId} aria-label="功能搜索结果">
                    {results.map((item, index) => {
                      const Icon = getMenuIcon(item);
                      const needsAccess = getMenuAccess(item.path) === 'requestable';
                      return (
                        <li key={item.path} id={`${resultListId}-${index}`} role="option" aria-selected={index === activeResult}>
                          <button
                            type="button"
                            tabIndex={-1}
                            aria-label={needsAccess ? `申请权限 ${item.label}` : `打开 ${item.label}`}
                            className={`${index === activeResult ? 'wb-selected' : ''} ${needsAccess ? 'wb-result-locked' : ''}`}
                            onMouseEnter={() => setActiveResult(index)}
                            onClick={() => openResult(item.path)}
                          >
                            <span className="wb-result-icon"><Icon size={18} aria-hidden="true" /></span>
                            <span>
                              <strong className="wb-result-title">
                                {item.label}
                                {needsAccess && (
                                  <span className="wb-access-label">
                                    <LockKeyhole size={11} aria-hidden="true" />
                                    需申请
                                  </span>
                                )}
                              </strong>
                              <small>{getMenuSource(item)}</small>
                            </span>
                            {needsAccess ? (
                              <span className="wb-request-access">
                                申请权限
                                <ArrowRight size={13} aria-hidden="true" />
                              </span>
                            ) : (
                              <ChevronRight size={16} aria-hidden="true" />
                            )}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                  {results.length === 0 && (
                    <div className="wb-no-result">没有找到“{query.trim()}”相关功能，试试模块或菜单名称。</div>
                  )}
                </div>
              )}
            </div>

            <div className="wb-hot-search">
              <span className="wb-hot-label">热门：</span>
              {hotSearches.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => {
                    searchRef.current?.focus();
                    updateSearch(term);
                  }}
                >
                  {term}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="wb-shell wb-dashboard">
        <section className="wb-favorites-section" aria-labelledby="wb-favorites-heading">
          <div className="wb-favorites-head">
            <div className="wb-favorites-title-group">
              <h2 id="wb-favorites-heading">收藏的功能</h2>
              <span className="wb-favorites-count" aria-label={`已收藏 ${Math.min(favorites.length, 9)} 项，最多展示 9 项`}>
                {Math.min(favorites.length, 9)} / 9
              </span>
            </div>
            <button type="button" className="wb-text-action" onClick={() => setManagerOpen(true)}>
              管理收藏
            </button>
          </div>

          {favorites.length > 0 ? (
            <div className="wb-favorite-grid">
              {favorites.slice(0, 9).map((item) => {
                const Icon = getMenuIcon(item);
                return (
                  <article key={item.path} className="wb-favorite-card wb-favorite-tile">
                    <Link to={item.path} className="wb-favorite-card-link" title={`${item.label} · ${getMenuSource(item)}`}>
                      <span className="wb-favorite-icon"><Icon size={17} aria-hidden="true" /></span>
                      <span className="wb-favorite-copy">
                        <span className="wb-favorite-title">{item.label}</span>
                        <span className="wb-favorite-desc">{item.moduleLabel}</span>
                      </span>
                    </Link>
                    <span className="wb-star-control">
                      <FavoriteButton path={item.path} label={item.label} />
                    </span>
                  </article>
                );
              })}
              <button type="button" className="wb-favorite-card wb-add-card" onClick={() => setManagerOpen(true)}>
                <Plus size={16} aria-hidden="true" />
                <span>添加收藏</span>
              </button>
            </div>
          ) : (
            <div className="wb-favorites-empty-bar">
              <div className="wb-favorites-empty-left">
                <button type="button" className="wb-empty-add-btn" onClick={() => setManagerOpen(true)}>
                  <Plus size={15} aria-hidden="true" />
                  <span>添加收藏</span>
                </button>
                <p>
                  <strong>还没有收藏功能</strong> · 可点击右侧推荐快速固定，或在九宫格菜单中点亮星标
                </p>
              </div>
              <div className="wb-favorites-rec">
                <span className="wb-favorites-rec-label">常用推荐：</span>
                {recommendedFavorites.map((item) => (
                  <button
                    key={item.path}
                    type="button"
                    className="wb-rec-chip"
                    onClick={() => toggleFavorite(item.path)}
                    aria-label={`收藏 ${item.label}`}
                  >
                    <span>{item.label}</span>
                    <Plus size={13} aria-hidden="true" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>

        <div className="wb-content-grid">
          <WorkbenchTodos />

          <aside className="wb-right-column" aria-label="快捷入口与帮助">
            <section className="wb-side-panel" aria-labelledby="wb-recent-heading">
              <div className="wb-side-head">
                <h2 id="wb-recent-heading">最近使用</h2>
                <button type="button" className="wb-text-action" onClick={() => setRecentOpen(true)}>
                  更多
                  <ArrowRight size={13} aria-hidden="true" />
                </button>
              </div>
              {recentVisits.length > 0 ? (
                <div className="wb-side-list">
                  {recentVisits.slice(0, 5).map((item) => {
                    const Icon = getMenuIcon(item);
                    return (
                      <Link
                        key={item.path}
                        to={item.path}
                        className="wb-recent-row"
                        title={`${item.label} · ${getMenuSource(item)}`}
                      >
                        <span className="wb-recent-icon"><Icon size={15} aria-hidden="true" /></span>
                        <span className="wb-recent-copy">
                          <strong>{item.label}</strong>
                          <small>{item.moduleLabel}</small>
                        </span>
                        <time dateTime={new Date(item.visitedAt).toISOString()}>
                          {formatVisitTime(item.visitedAt)}
                        </time>
                      </Link>
                    );
                  })}
                </div>
              ) : (
                <div className="wb-side-empty">
                  <Clock3 size={24} aria-hidden="true" />
                  <span>还没有使用记录</span>
                  <p>打开平台功能后，会在这里留下快捷入口。</p>
                  <button type="button" className="wb-text-action" onClick={() => searchRef.current?.focus()}>
                    搜索平台功能
                    <ArrowRight size={13} aria-hidden="true" />
                  </button>
                </div>
              )}
            </section>

            <section className="wb-side-panel" aria-labelledby="wb-help-heading">
              <div className="wb-side-head">
                <h2 id="wb-help-heading">帮助与公告</h2>
                <button type="button" className="wb-text-action" onClick={() => setGuideId('all')}>
                  更多
                  <ArrowRight size={13} aria-hidden="true" />
                </button>
              </div>
              <div className="wb-side-list">
                {workbenchGuides.slice(0, 5).map((guide) => (
                  <button
                    key={guide.id}
                    type="button"
                    className="wb-help-row"
                    onClick={() => setGuideId(guide.id)}
                  >
                    <span className={`wb-help-tag${guide.tag === '指南' ? ' is-guide' : ''}`}>{guide.tag}</span>
                    <span className="wb-help-title">{guide.title}</span>
                  </button>
                ))}
              </div>
            </section>
          </aside>
        </div>
      </div>

      <FavoriteManager open={managerOpen} onOpenChange={setManagerOpen} />
      {guideId !== null && <WorkbenchHelpDialog guideId={guideId} onClose={() => setGuideId(null)} />}
      <Dialog open={recentOpen} onOpenChange={setRecentOpen}>
        <DialogContent className="wb-dialog wb-recent-dialog">
          <DialogHeader>
            <DialogTitle>最近使用</DialogTitle>
            <DialogDescription>最近打开的功能，最多保留 20 条记录。</DialogDescription>
          </DialogHeader>
          <div className="wb-recent-list">
            {recentVisits.length > 0 ? (
              recentVisits.map((item) => {
                const Icon = getMenuIcon(item);
                return (
                  <Link key={item.path} to={item.path} onClick={() => setRecentOpen(false)}>
                    <Icon size={20} aria-hidden="true" />
                    <span>
                      <strong>{item.label}</strong>
                      <small>{getMenuSource(item)}</small>
                    </span>
                    <time dateTime={new Date(item.visitedAt).toISOString()}>{formatVisitTime(item.visitedAt)}</time>
                    <ChevronRight size={16} aria-hidden="true" />
                  </Link>
                );
              })
            ) : (
              <p className="wb-dialog-empty">暂无使用记录。搜索或打开一个平台功能后，再回来看看。</p>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
