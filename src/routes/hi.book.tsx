import { createFileRoute } from "@tanstack/react-router";
import { BookPage } from "./book";
import { LangContext } from "@/i18n";
import { localeHead } from "@/lib/seo";

export const Route = createFileRoute("/hi/book")({
  head: () => localeHead("book", "hi"),
  component: () => (
    <LangContext.Provider value="hi">
      <BookPage />
    </LangContext.Provider>
  ),
});
