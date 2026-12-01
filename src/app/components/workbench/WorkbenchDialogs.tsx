import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { ChevronRight, Search, Star } from 'lucide-react';
import { useMenuFavorites } from '../../hooks/useMenuFavorites';
import { getMenuIcon, getMenuSource, searchWorkbenchMenus, workbenchGuides, workbenchModules } from '../../workbenchData';
import { Button } from '../ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog';

export function FavoriteManager({ open, onOpenChange }: { open: boolean; onOpenChange: (value: boolean) => void }) {
  const [query, setQuery] = useState('');
  const [moduleLabel, setModuleLabel] = useState('');
  const { favoritePaths, toggleFavorite } = useMenuFavorites();
  const menus = useMemo(() => searchWorkbenchMenus(query, moduleLabel), [query, moduleLabel]);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="wb-dialog wb-manager-dialog">
        <DialogHeader>
          <DialogTitle>管理收藏</DialogTitle>
          <DialogDescription>选择常用功能，在“查看全部收藏”中拖动排序，前 9 个会显示在工作台。</DialogDescription>
        </DialogHeader>
        <div className="wb-manager-filters">
          <label className="wb-manager-search">
            <Search size={18} aria-hidden="true" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="搜索功能名称或菜单路径"
              aria-label="搜索可收藏功能"
            />
          </label>
          <select value={moduleLabel} onChange={(event) => setModuleLabel(event.target.value)} aria-label="按模块筛选收藏功能">
            <option value="">全部模块</option>
            {workbenchModules.filter((module) => module.id !== 'favorites').map((module) => (
              <option key={module.id} value={module.label}>{module.label}</option>
            ))}
          </select>
        </div>
        <div className="wb-manager-list">
          {menus.map((item) => {
            const Icon = getMenuIcon(item);
            const saved = favoritePaths.includes(item.path);
            return (
              <button
                key={item.path}
                type="button"
                aria-pressed={saved}
                onClick={() => toggleFavorite(item.path)}
                className={saved ? 'chosen' : ''}
              >
                <span className="wb-function-icon"><Icon size={24} aria-hidden="true" /></span>
                <span className="wb-manager-copy">
                  <strong>{item.label}{item.isNew && <span className="wb-new">NEW</span>}</strong>
                  <small>{getMenuSource(item)}</small>
                </span>
                <Star size={18} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />
              </button>
            );
          })}
          {menus.length === 0 && <p className="wb-dialog-empty">没有匹配的功能，换个关键词试试。</p>}
        </div>
        <div className="wb-dialog-footer">
          <span>已收藏 {favoritePaths.length} 个功能</span>
          <div>
            <Link to="/favorites" onClick={() => onOpenChange(false)} className="wb-text-action">查看全部收藏</Link>
            <Button onClick={() => onOpenChange(false)}>完成</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function WorkbenchHelpDialog({ guideId, onClose }: { guideId: string | null; onClose: () => void }) {
  const guide = workbenchGuides.find((item) => item.id === guideId);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = guide || workbenchGuides.find((item) => item.id === selectedId);
  return (
    <Dialog open={guideId !== null} onOpenChange={(value) => { if (!value) { onClose(); setSelectedId(null); } }}>
      <DialogContent className="wb-dialog wb-help-dialog">
        <DialogHeader>
          <DialogTitle>{selected?.title || '帮助与公告'}</DialogTitle>
          <DialogDescription>查看平台导航和常用操作说明。</DialogDescription>
        </DialogHeader>
        {selected ? (
          <div className="wb-guide-content">
            {guideId === 'all' && (
              <button type="button" className="wb-text-action" onClick={() => setSelectedId(null)}>
                返回全部内容
              </button>
            )}
            {selected.paragraphs.map((text) => <p key={text}>{text}</p>)}
            <div>
              {selected.actions.map((action) => (
                <Button key={action.path} asChild>
                  <Link to={action.path} onClick={onClose}>{action.label}</Link>
                </Button>
              ))}
            </div>
          </div>
        ) : (
          <div className="wb-guide-list">
            {workbenchGuides.map((item) => (
              <button key={item.id} onClick={() => setSelectedId(item.id)}>
                {item.title}
                <ChevronRight size={16} aria-hidden="true" />
              </button>
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
