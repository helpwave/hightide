import type { ReactNode } from 'react'
import { hightideTranslation } from '@helpwave/hightide-utils/i18n'
import { useMemoryKeyValueStore } from '@helpwave/hightide-utils/hooks'
import { HightideConfigProvider } from '../../src/global-contexts/hightide-config/HightideConfigContext'
import { LocalizationProvider } from '../../src/global-contexts/localization/LocalizationProvider'
import { TranslationProvider } from '../../src/global-contexts/translation/forward-exports'

export const TestHightideProvider = ({
  children,
  locale = 'en-US',
}: {
  children: ReactNode,
  locale?: string,
}) => {
  const store = useMemoryKeyValueStore()

  return (
    <HightideConfigProvider>
      <LocalizationProvider
        store={store}
        locale={locale}
      >
        <TranslationProvider translation={hightideTranslation}>
          {children}
        </TranslationProvider>
      </LocalizationProvider>
    </HightideConfigProvider>
  )
}
