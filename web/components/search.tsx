'use client';
import {
  SearchDialog,
  SearchDialogClose,
  SearchDialogContent,
  SearchDialogHeader,
  SearchDialogIcon,
  SearchDialogInput,
  SearchDialogList,
  SearchDialogOverlay,
  type SharedProps,
} from 'fumadocs-ui/components/dialog/search';
import { useStaticSearch } from 'fumadocs-core/search/client';
import { useI18n } from 'fumadocs-ui/contexts/i18n';

export default function DefaultSearchDialog(props: SharedProps) {
  const { locale } = useI18n();
  const search = useStaticSearch({
    from: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}/api/search`,
    locale,
  });

  return (
    <SearchDialog {...search} {...props}>
      <SearchDialogOverlay className="search-dialog__overlay" />
      <SearchDialogContent className="search-dialog__content">
        <SearchDialogHeader className="search-dialog__header">
          <SearchDialogIcon />
          <SearchDialogInput className="search-dialog__input" />
          <SearchDialogClose className="search-dialog__close" />
        </SearchDialogHeader>
        <SearchDialogList className="search-dialog__list" />
      </SearchDialogContent>
    </SearchDialog>
  );
}
