import type { ButtonHTMLAttributes, MouseEvent, ReactNode } from 'react'
import clsx from 'clsx'
import { useMenuContext } from './MenuContext'

export type MenuItemColor = 'primary' | 'secondary' | 'positive' | 'warning' | 'negative' | 'neutral'

export type MenuItemContentOrder = 'titleFirst' | 'subtitleFirst'

export type MenuItemContentProps = {
  title?: ReactNode,
  subtitle?: ReactNode,
  content?: ReactNode,
  contentOrder?: MenuItemContentOrder,
  leading?: ReactNode,
  trailing?: ReactNode,
}

export function MenuItemBody({
  title,
  subtitle,
  content,
  contentOrder = 'titleFirst',
  leading,
  trailing,
}: MenuItemContentProps) {
  const titleNode = title != null
    ? <span className="menu-item-title">{title}</span>
    : null
  const subtitleNode = subtitle != null
    ? <span className="menu-item-subtitle">{subtitle}</span>
    : null
  const text = content != null
    ? content
    : contentOrder === 'subtitleFirst'
      ? <>{subtitleNode}{titleNode}</>
      : <>{titleNode}{subtitleNode}</>

  return (
    <>
      {leading != null && (
        <span className="menu-item-leading">{leading}</span>
      )}
      <span className="menu-item-content">
        {text}
      </span>
      {trailing != null && (
        <span className="menu-item-trailing">{trailing}</span>
      )}
    </>
  )
}

export type MenuItemProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'title' | 'content' | 'color'> & Omit<MenuItemContentProps, 'contentOrder'> & {
  contentOrder?: MenuItemContentOrder,
  color?: MenuItemColor,
  isClosingOnClick?: boolean,
}

export function MenuItem({
  isClosingOnClick = true,
  onClick,
  disabled,
  className,
  title,
  subtitle,
  content,
  contentOrder = 'titleFirst',
  leading,
  trailing,
  color,
  type,
  ...props
}: MenuItemProps) {
  const { dispatch, disabled: menuDisabled } = useMenuContext()
  const isDisabled = disabled || menuDisabled

  return (
    <button
      {...props}
      type={type ?? 'button'}
      className={clsx('menu-item', className)}
      disabled={isDisabled}
      data-disabled={isDisabled ? '' : undefined}
      data-color={color ?? undefined}
      onClick={(event: MouseEvent<HTMLButtonElement>) => {
        onClick?.(event)
        if (isClosingOnClick && !event.defaultPrevented) {
          dispatch({ type: 'close' })
        }
      }}
    >
      <MenuItemBody
        title={title}
        subtitle={subtitle}
        content={content}
        contentOrder={contentOrder}
        leading={leading}
        trailing={trailing}
      />
    </button>
  )
}
