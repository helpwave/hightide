import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ElementType, MouseEvent, ReactNode } from 'react'
import clsx from 'clsx'
import { ChevronRight, ExternalLink } from 'lucide-react'
import { MenuItemBody, type MenuItemColor, type MenuItemContentOrder } from './MenuItem'

export type MenuNavigationLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string,
}

const DefaultMenuNavigationLink: ElementType<MenuNavigationLinkProps> = 'a'

type MenuNavigationContentProps = {
  title?: ReactNode,
  subtitle?: ReactNode,
  content?: ReactNode,
  contentOrder?: MenuItemContentOrder,
  leading?: ReactNode,
  isExternal?: boolean,
}

export type MenuNavigationItemProps = MenuNavigationContentProps & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'title' | 'content' | 'color' | 'onClick'> & {
  color?: MenuItemColor,
  disabled?: boolean,
  href?: string,
  onClick?: (event: MouseEvent<HTMLElement>) => void,
  LinkComponent?: ElementType<MenuNavigationLinkProps>,
}

export function MenuNavigationItem({
  title,
  subtitle,
  content,
  contentOrder = 'titleFirst',
  leading,
  isExternal = false,
  color,
  disabled = false,
  className,
  href,
  LinkComponent = DefaultMenuNavigationLink,
  onClick,
  ...props
}: MenuNavigationItemProps) {
  const TrailingIcon = isExternal ? ExternalLink : ChevronRight
  const itemClassName = clsx('menu-navigation-item', className)
  const body = (
    <MenuItemBody
      title={title}
      subtitle={subtitle}
      content={content}
      contentOrder={contentOrder}
      leading={leading}
      trailing={(
        <TrailingIcon
          className="menu-navigation-item-icon"
          aria-hidden={true}
        />
      )}
    />
  )

  if (href) {
    return (
      <LinkComponent
        {...props}
        href={href}
        target={isExternal ? '_blank' : undefined}
        rel={isExternal ? 'noopener noreferrer' : undefined}
        aria-disabled={disabled || undefined}
        className={itemClassName}
        data-disabled={disabled ? '' : undefined}
        data-color={color ?? undefined}
        data-external={isExternal ? '' : undefined}
        onClick={(event) => {
          if (disabled) {
            event.preventDefault()
            return
          }
          onClick?.(event)
        }}
      >
        {body}
      </LinkComponent>
    )
  }

  return (
    <button
      {...(props as unknown as ButtonHTMLAttributes<HTMLButtonElement>)}
      type="button"
      disabled={disabled}
      className={itemClassName}
      data-disabled={disabled ? '' : undefined}
      data-color={color ?? undefined}
      onClick={(event) => onClick?.(event)}
    >
      {body}
    </button>
  )
}
