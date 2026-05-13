"use client";

import { useState, useTransition } from "react";
import { ApiError, ask, type AnswerResponse } from "@/lib/api";

const EXAMPLES = [
  "O que diz a Constituição sobre liberdade de expressão?",
  "Quais são os direitos fundamentais dos cidadãos?",
  "Como funciona o processo legislativo?",
  "O que é a igualdade perante a lei?",
];

export default function Home() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState<AnswerResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const submit = (q: string) => {
    const trimmed = q.trim();
    if (!trimmed || isPending) return;
    setError(null);
    setAnswer(null);
    setQuestion(trimmed);
    startTransition(async () => {
      try {
        const resp = await ask(trimmed);
        setAnswer(resp);
      } catch (err) {
        const msg =
          err instanceof ApiError
            ? `Erro ${err.status}: ${err.message}`
            : err instanceof Error
              ? err.message
              : "Erro desconhecido ao contactar a API.";
        setError(msg);
      }
    });
  };

  return (
    <main className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-16 flex flex-col gap-8">
      <header className="flex flex-col gap-3">
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">
          Pergunte à Constituição
        </h1>
        <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">
          Respostas em português europeu, fundamentadas em artigos da{" "}
          <span className="font-medium text-zinc-800 dark:text-zinc-200">
            Constituição da República Portuguesa
          </span>
          . Sistema RAG sobre 296 artigos.
        </p>
      </header>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit(question);
        }}
        className="flex flex-col gap-3"
      >
        <label htmlFor="question" className="sr-only">
          Pergunta
        </label>
        <textarea
          id="question"
          name="question"
          rows={3}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
              e.preventDefault();
              submit(question);
            }
          }}
          placeholder="Ex: Posso ser preso sem ordem judicial?"
          className="w-full rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-4 py-3 text-base shadow-sm focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100 resize-none"
          disabled={isPending}
        />
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <span className="text-xs text-zinc-500 dark:text-zinc-500">
            ⌘/Ctrl + Enter para enviar
          </span>
          <button
            type="submit"
            disabled={isPending || !question.trim()}
            className="rounded-full bg-zinc-900 dark:bg-zinc-100 text-zinc-100 dark:text-zinc-900 px-5 py-2.5 text-sm font-medium transition-opacity disabled:opacity-40 hover:opacity-90"
          >
            {isPending ? "A pesquisar artigos…" : "Perguntar"}
          </button>
        </div>
      </form>

      {!answer && !error && !isPending && (
        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wide">
            Exemplos
          </h2>
          <div className="grid gap-2 sm:grid-cols-2">
            {EXAMPLES.map((ex) => (
              <button
                key={ex}
                type="button"
                onClick={() => submit(ex)}
                className="text-left text-sm rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-4 py-3 hover:border-zinc-400 dark:hover:border-zinc-600 transition-colors"
              >
                {ex}
              </button>
            ))}
          </div>
        </section>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/40 text-red-900 dark:text-red-200 px-4 py-3 text-sm"
        >
          {error}
        </div>
      )}

      {answer && (
        <article className="flex flex-col gap-6">
          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6">
            <p className="text-base leading-relaxed whitespace-pre-wrap">
              {answer.answer}
            </p>
          </div>

          {answer.citations.length > 0 && (
            <section className="flex flex-col gap-3">
              <h2 className="text-sm font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wide">
                Fontes
              </h2>
              <ul className="flex flex-col gap-2">
                {answer.citations.map((c) => (
                  <li
                    key={`${c.diploma}-${c.article_number}`}
                    className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-4 py-3 text-sm flex items-baseline gap-3"
                  >
                    <span className="font-mono text-xs text-zinc-500 dark:text-zinc-500 shrink-0">
                      Art. {c.article_number}.º
                    </span>
                    <a
                      href={c.source_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:underline"
                    >
                      {c.article_title}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </article>
      )}

      <footer className="mt-auto pt-10 text-xs text-zinc-500 dark:text-zinc-500 border-t border-zinc-200 dark:border-zinc-800">
        <p>
          ⚠️ Esta ferramenta é educativa. Respostas geradas{" "}
          <strong>não constituem aconselhamento jurídico</strong>. Consulte
          sempre um advogado para questões reais. Modelo:{" "}
          <code className="font-mono">{answer?.model ?? "gemini-2.5-flash"}</code>{" "}
          ·{" "}
          <a
            href="https://github.com/RobertoCCC/legis-pt-rag"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:underline"
          >
            código no GitHub
          </a>
        </p>
      </footer>
    </main>
  );
}
