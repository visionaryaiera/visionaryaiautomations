import { createFileRoute } from "@tanstack/react-router";
import { BookPage } from "./book";
import { LangContext } from "@/i18n";
import { localeHead } from "@/lib/seo";

export const Route = createFileRoute("/te/book")({
  head: () => localeHead("book", "te"),
  component: () => (
    <LangContext.Provider value="te">
      <BookPage />
    </LangContext.Provider>
  ),
});
