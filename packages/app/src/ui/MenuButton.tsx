/**
 * A button that opens a short list of actions.
 *
 * For the import and export groups, which had grown to six buttons and pushed
 * the header off the side of a laptop screen. Closes on a choice, on a click
 * anywhere else, and on Escape.
 *
 * A row can hold rows of its own instead of an action. Those replace the list
 * rather than opening beside it, which is a drill-down rather than a true
 * submenu: the caller with nested rows is the phone's single header menu,
 * where there is no room beside anything and no hover to open it with.
 */

import { useEffect, useState, type JSX, type ReactNode } from 'react';

import { usePopover } from './usePopover.js';

/** A row that does something and shuts the menu. */
export interface MenuAction {
  label: string;
  title?: string;
  /** Shown ticked, for a menu that picks one of several. */
  checked?: boolean;
  onSelect: () => void;
}

/** A row that opens rows of its own. One level deep; that is all anything needs. */
export interface MenuGroup {
  label: string;
  title?: string;
  items: MenuAction[];
}

export type MenuItem = MenuAction | MenuGroup;

const isGroup = (item: MenuItem): item is MenuGroup => 'items' in item;

export interface MenuButtonProps {
  /** Text, or an icon for a button that has no room for words. */
  label: ReactNode;
  items: MenuItem[];
  /** Spoken name and tooltip, needed when the label is an icon. */
  title?: string;
  className?: string;
}

export const MenuButton = ({ label, items, title, className }: MenuButtonProps): JSX.Element => {
  const { open, setOpen, toggle, ref } = usePopover();
  /*
   * Which group is showing, by label rather than by index: the labels are
   * already the React keys of these rows, so they are unique by construction,
   * and a list rebuilt between renders cannot shift what is open under it.
   */
  const [openGroup, setOpenGroup] = useState<string | null>(null);

  // Back to the top whenever the menu shuts, so pressing the button never
  // reopens it halfway down a branch that was left open last time.
  useEffect(() => {
    if (!open) setOpenGroup(null);
  }, [open]);

  const group = items.find(
    (item): item is MenuGroup => isGroup(item) && item.label === openGroup,
  );
  const rows: MenuItem[] = group ? group.items : items;

  return (
    <div className="menu-button" ref={ref}>
      <button
        className={[className, open ? 'on' : ''].filter(Boolean).join(' ')}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={title}
        title={title}
        onClick={toggle}
      >
        {label}
        {/* Only beside words: a button holding an icon says what it is. */}
        {typeof label === 'string' ? <span className="chev" aria-hidden="true" /> : null}
      </button>
      {open && (
        <div className="menu-list" role="menu">
          {group && (
            <button className="menu-back" role="menuitem" onClick={() => setOpenGroup(null)}>
              <span className="tick">‹</span>
              {group.label}
            </button>
          )}
          {rows.map((item) =>
            isGroup(item) ? (
              <button
                key={item.label}
                role="menuitem"
                aria-haspopup="menu"
                title={item.title}
                onClick={() => setOpenGroup(item.label)}
              >
                <span className="tick" />
                {item.label}
                <span className="into" aria-hidden="true">
                  ›
                </span>
              </button>
            ) : (
              <button
                key={item.label}
                role="menuitemradio"
                aria-checked={item.checked}
                title={item.title}
                onClick={() => {
                  setOpen(false);
                  item.onSelect();
                }}
              >
                <span className="tick">{item.checked ? '✓' : ''}</span>
                {item.label}
              </button>
            ),
          )}
        </div>
      )}
    </div>
  );
};
